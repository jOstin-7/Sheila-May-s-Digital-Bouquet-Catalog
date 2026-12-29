import { Router } from 'express'
import { requireAdmin } from './auth.js'
import { query } from './db.js'
import { TYPES } from './routes-archive.js'
import { intId } from './util.js'

// The activity log: who did what, and when. Admins can read it. Nothing in the app can change it.
// Lines older than one month are removed automatically.
const KEEP = "interval '1 month'"

/** Removes lines older than one month. Runs at start-up and then once a day. */
export async function purgeActivity() {
  try {
    const { rowCount } = await query(`DELETE FROM Activity_Log WHERE Logged_At < now() - ${KEEP}`)
    if (rowCount) console.log(`Removed ${rowCount} old activity log lines.`)
  } catch (err) {
    console.error('Could not clean the activity log:', err.message)
  }
}

export function startActivityCleanup() {
  purgeActivity()
  setInterval(purgeActivity, 24 * 60 * 60_000).unref()
}

/** Writes one line to the log. A failure here must never break the action that was logged. */
export async function logActivity({ userId = null, email, action, details = '' }) {
  try {
    await query(
      'INSERT INTO Activity_Log (User_ID, User_Email, Action, Details) VALUES ($1, $2, $3, $4)',
      [userId, String(email ?? '').slice(0, 150), action.slice(0, 80), String(details).slice(0, 300)],
    )
  } catch (err) {
    console.error('Could not write the activity log:', err.message)
  }
}

// What each admin route means, in words. The type names are the ones used by the Archive.
const OPTION_TYPES = { categories: 'category', occasions: 'occasion', 'flower-types': 'flower-type', colors: 'color' }

function describe(method, path) {
  const [a, b, c, d] = path.split('/').filter(Boolean)
  const id = /^\d+$/.test(b ?? '') ? Number(b) : null
  const word = (type) => TYPES[type].label.toLowerCase()
  const plain = { POST: 'Added', PUT: 'Edited', DELETE: 'Archived' }[method]
  if (!plain) return null
  const simple = (type, verb = plain) => ({ action: `${verb} ${word(type)}`, type, id })

  if (a === 'products' && !c) return simple('arrangement')
  if (a === 'products' && c === 'pictures' && method === 'POST') return { action: 'Added photos to arrangement', type: 'arrangement', id }
  if (a === 'pictures' && c === 'primary') return { action: 'Chose main photo', type: 'arrangement-photo', id }
  if (a === 'pictures') return simple('arrangement-photo')
  if (a === 'flower-types' && c === 'pictures') return { action: 'Added photos to flower type', type: 'flower-type', id }
  if (a === 'flower-pictures') return simple('flower-photo')
  if (a === 'stem-counts') return simple('flower-count')
  if (a === 'seasonal') return simple('seasonal')
  if (a === 'options' && Object.hasOwn(OPTION_TYPES, b)) {
    const type = OPTION_TYPES[b]
    return { action: `${plain} ${word(type)}`, type, id: /^\d+$/.test(c ?? '') ? Number(c) : null }
  }
  if (a === 'accounts') return simple('account', method === 'DELETE' ? 'Archived' : plain)
  if (a === 'announcement') return { action: 'Edited announcement' }
  if (a === 'shop') return { action: 'Edited shop info' }
  if (a === 'archive' && Object.hasOwn(TYPES, b) && /^\d+$/.test(c ?? '')) {
    const type = b
    if (method === 'POST' && d === 'restore') return { action: `Restored ${word(type)}`, type, id: Number(c) }
    if (method === 'DELETE') return { action: `Deleted ${word(type)} for good`, type, id: Number(c) }
  }
  return null
}

/** The name of an item as it is now, so the log can say "Edited arrangement: Pink Roses". */
async function nameOf(type, id) {
  if (!type || !id) return ''
  const t = TYPES[type]
  try {
    const { rows } = await query(`SELECT ${t.name} AS name FROM ${t.table} t WHERE t.${t.id} = $1`, [id])
    return rows[0]?.name ?? ''
  } catch {
    return ''
  }
}

/** Use after requireStaff. Logs every change a staff member makes, once it has succeeded. */
export function recordActivity(req, res, next) {
  const what = req.method === 'GET' ? null : describe(req.method, req.path)
  if (!what) return next()
  // Look the name up first: after an archive or a permanent delete the record may be gone.
  nameOf(what.type, what.id).then((before) => {
    res.on('finish', () => {
      if (res.statusCode >= 400) return
      const typed = req.body?.name ?? req.body?.email
      const name = typeof typed === 'string' && typed.trim() ? typed.trim() : before
      logActivity({ userId: req.user.id, email: req.user.email, action: what.action, details: name })
    })
    next()
  }, next)
}

export const activityRoutes = Router()
activityRoutes.use(requireAdmin)

const PAGE = 40

activityRoutes.get('/', async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const search = String(req.query.search ?? '').trim().slice(0, 100)
  const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`
  // Old lines are hidden even if the daily clean-up has not run yet.
  const where = `WHERE Logged_At >= now() - ${KEEP} AND ($1 = '' OR User_Email ILIKE $2 OR Action ILIKE $2 OR Details ILIKE $2)`
  const [{ rows: count }, { rows }] = await Promise.all([
    query(`SELECT count(*)::int AS n FROM Activity_Log ${where}`, [search, like]),
    query(
      `SELECT Log_ID AS id, Logged_At AS "at", User_Email AS email, Action AS action, Details AS details
       FROM Activity_Log ${where} ORDER BY Logged_At DESC, Log_ID DESC LIMIT ${PAGE} OFFSET $3`,
      [search, like, (page - 1) * PAGE],
    ),
  ])
  res.json({ total: count[0].n, page, pageSize: PAGE, rows })
})
