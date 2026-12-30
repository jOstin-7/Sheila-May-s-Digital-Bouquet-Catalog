import { Router } from 'express'
import { requireAdmin } from './auth.js'
import { query } from './db.js'
import { CARD_COLUMNS, IN_STOCK } from './queries.js'
import { HttpError, intId } from './util.js'

// The themed section on the home page. It shows from its first day to its last day, in the shop's time.
const TODAY = "(now() AT TIME ZONE 'Asia/Manila')::date"
const THEMES = ['valentines', 'mothers-day', 'graduation', 'undas', 'christmas', 'classic']

// Dates are sent as plain "2027-02-14" text, so no time zone can shift them by a day.
const COLUMNS = `s.Section_ID AS id, s.Title AS name, s.Message AS message, s.Theme AS theme,
  s.Occasion_ID AS "occasionId", o.Occasion_Name AS occasion,
  to_char(s.Starts_On, 'YYYY-MM-DD') AS "startsOn", to_char(s.Ends_On, 'YYYY-MM-DD') AS "endsOn"`

/** What visitors get: the running section with its arrangements, or null. */
export async function currentSeason(_req, res) {
  // If two overlap, the one that started last wins.
  const { rows } = await query(
    `SELECT ${COLUMNS} FROM Seasonal_Section s JOIN Occasion o ON o.Occasion_ID = s.Occasion_ID
     WHERE s.Archived_At IS NULL AND o.Archived_At IS NULL AND ${TODAY} BETWEEN s.Starts_On AND s.Ends_On
     ORDER BY s.Starts_On DESC, s.Section_ID DESC LIMIT 1`,
  )
  if (!rows[0]) return res.json(null)
  const products = await query(
    `SELECT ${CARD_COLUMNS} FROM Flower_Arrangement a
     WHERE a.Archived_At IS NULL AND ${IN_STOCK}
       AND EXISTS (SELECT 1 FROM Product_Occasion x WHERE x.Arrangement_ID = a.Arrangement_ID AND x.Occasion_ID = $1)
     ORDER BY a.Arrangement_ID DESC LIMIT 5`,
    [rows[0].occasionId],
  )
  res.json({ ...rows[0], products: products.rows })
}

// Admins only: they decide what shows and for how long.
export const seasonalRoutes = Router()
seasonalRoutes.use(requireAdmin)

function isDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false
  const d = new Date(`${text}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(text) // rejects dates like Feb 30
}

function parse(body) {
  const name = String(body?.name ?? '').trim()
  const message = String(body?.message ?? '').trim()
  const theme = String(body?.theme ?? '')
  const startsOn = String(body?.startsOn ?? '')
  const endsOn = String(body?.endsOn ?? '')
  if (!name || name.length > 80) throw new HttpError(400, 'Enter a title of up to 80 characters.')
  if (message.length > 200) throw new HttpError(400, 'The message can be at most 200 characters.')
  if (!THEMES.includes(theme)) throw new HttpError(400, 'Choose a theme.')
  if (!isDate(startsOn) || !isDate(endsOn)) throw new HttpError(400, 'Give a start date and an end date.')
  if (endsOn < startsOn) throw new HttpError(400, 'The end date cannot be before the start date.')
  return [name, message, theme, intId(body?.occasionId, 'occasion'), startsOn, endsOn]
}

seasonalRoutes.get('/', async (_req, res) => {
  const { rows } = await query(
    `SELECT ${COLUMNS},
       CASE WHEN ${TODAY} < s.Starts_On THEN 'Scheduled' WHEN ${TODAY} > s.Ends_On THEN 'Ended' ELSE 'Running' END AS status
     FROM Seasonal_Section s JOIN Occasion o ON o.Occasion_ID = s.Occasion_ID
     WHERE s.Archived_At IS NULL ORDER BY s.Starts_On DESC, s.Section_ID DESC`,
  )
  res.json(rows)
})

seasonalRoutes.post('/', async (req, res) => {
  const { rows } = await query(
    `INSERT INTO Seasonal_Section (Title, Message, Theme, Occasion_ID, Starts_On, Ends_On)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING Section_ID AS id`,
    parse(req.body),
  )
  res.status(201).json(rows[0])
})

seasonalRoutes.put('/:id', async (req, res) => {
  const { rowCount } = await query(
    `UPDATE Seasonal_Section SET Title = $2, Message = $3, Theme = $4, Occasion_ID = $5, Starts_On = $6, Ends_On = $7
     WHERE Section_ID = $1 AND Archived_At IS NULL`,
    [intId(req.params.id), ...parse(req.body)],
  )
  if (!rowCount) throw new HttpError(404, 'Not found.')
  res.status(204).end()
})

// Archives, like every other "delete" in the staff pages.
seasonalRoutes.delete('/:id', async (req, res) => {
  const { rowCount } = await query('UPDATE Seasonal_Section SET Archived_At = now() WHERE Section_ID = $1 AND Archived_At IS NULL', [intId(req.params.id)])
  if (!rowCount) throw new HttpError(404, 'Not found.')
  res.status(204).end()
})
