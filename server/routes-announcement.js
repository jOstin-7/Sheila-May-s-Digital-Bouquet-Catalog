import { Router } from 'express'
import { requireAdmin } from './auth.js'
import { query } from './db.js'
import { HttpError } from './util.js'

// The scrolling announcement above the navbar. There is only ever one; an empty message hides it.
async function read() {
  try {
    const { rows } = await query('SELECT Message AS message FROM Announcement WHERE Announcement_ID = 1')
    return { message: rows[0]?.message ?? '' }
  } catch (err) {
    // 42P01: the table is not there yet. Hide the bar rather than fail every public page.
    if (err.code !== '42P01') throw err
    console.warn('The Announcement table is missing. Run: npm run db:init')
    return { message: '' }
  }
}

/** What visitors get. */
export async function currentAnnouncement(_req, res) {
  res.json(await read())
}

export const announcementRoutes = Router()
announcementRoutes.use(requireAdmin)

announcementRoutes.get('/', currentAnnouncement)

announcementRoutes.put('/', async (req, res) => {
  // Line breaks and repeated spaces become one space, because the bar is a single line.
  const message = String(req.body?.message ?? '').replace(/\s+/g, ' ').trim()
  if (message.length > 200) throw new HttpError(400, 'The announcement can be at most 200 characters.')
  await query(
    `INSERT INTO Announcement (Announcement_ID, Message) VALUES (1, $1)
     ON CONFLICT (Announcement_ID) DO UPDATE SET Message = EXCLUDED.Message, Updated_At = now()`,
    [message],
  )
  res.status(204).end()
})
