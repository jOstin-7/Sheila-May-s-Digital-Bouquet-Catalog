import { Router } from 'express'
import { query } from './db.js'
import { currentUser } from './auth.js'
import { SALE_COLUMN, AVAILABILITY_COLUMNS, CARD_COLUMNS, catalogFilters, OPTION_QUERIES, PRICE_RANGES, STEM_COUNT_QUERY } from './queries.js'
import { currentSeason } from './routes-seasonal.js'
import { currentAnnouncement } from './routes-announcement.js'
import { HttpError, intId, rateLimit } from './util.js'

export const publicRoutes = Router()

// Today's picks: a weighted random order that favours arrangements with few views. An arrangement's
// weight is 1 / sqrt(1 + views in the last 30 days), so one with no views is about 4 times as likely
// to come up as one with 15, and every arrangement still has a chance. Today's own visits are not
// counted, so the picks stay the same all day. "-ln(random) / weight", smallest first, is the usual
// way to draw by weight; the random number comes from the id and the date.
const TODAY_START = `(date_trunc('day', now() AT TIME ZONE 'Asia/Manila') AT TIME ZONE 'Asia/Manila')`
const TODAYS_PICKS = `ORDER BY
  -ln((('x' || substr(md5(a.Arrangement_ID::text || ':' || ${TODAY_START}::text), 1, 8))::bit(32)::bigint + 1) / 4294967298.0)
  * sqrt(1 + (SELECT count(*) FROM Analytics n WHERE n.Arrangement_ID = a.Arrangement_ID AND n.Event_type = 'view'
              AND n.Time_stamp >= ${TODAY_START} - interval '30 days' AND n.Time_stamp < ${TODAY_START}))`

// Popular: the most viewed in the last 30 days. Arrangements nobody has viewed are never "popular".
const RECENT_VIEWS = `(SELECT count(*) FROM Analytics n WHERE n.Arrangement_ID = a.Arrangement_ID AND n.Event_type = 'view'
  AND n.Time_stamp >= now() - interval '30 days')`

publicRoutes.get('/options', async (_req, res) => {
  const [categories, occasions, flowerTypes, colors, stemCounts] = await Promise.all([
    query(OPTION_QUERIES.categories),
    query(OPTION_QUERIES.occasions),
    query(OPTION_QUERIES.flowerTypes),
    query(OPTION_QUERIES.colors),
    query(STEM_COUNT_QUERY),
  ])
  res.json({
    categories: categories.rows,
    occasions: occasions.rows,
    flowerTypes: flowerTypes.rows,
    colors: colors.rows,
    flowerCounts: stemCounts.rows,
    priceRanges: PRICE_RANGES.map(({ id, label }) => ({ id, label })),
  })
})

// There is no shop-details table, so the site gets blank details and its built-in wording.
publicRoutes.get('/shop', (_req, res) => {
  res.json({ description: '', phone: '', messenger: '', address: '', hours: '' })
})

publicRoutes.get('/seasonal', currentSeason)
publicRoutes.get('/announcement', currentAnnouncement)

publicRoutes.get('/products', async (req, res) => {
  const { where, params } = catalogFilters(req.query)
  // ?pick=today gives a different, steady set each day for the home page.
  const popular = req.query.sort === 'popular'
  let order = req.query.pick === 'today' ? TODAYS_PICKS : 'ORDER BY a.Arrangement_ID DESC'
  if (popular) order = `ORDER BY ${RECENT_VIEWS} DESC, a.Arrangement_ID DESC`
  const filter = popular ? `${where ? `${where} AND` : 'WHERE'} ${RECENT_VIEWS} > 0` : where
  const limit = Math.min(Math.max(Number(req.query.limit) || 500, 1), 500)
  const { rows } = await query(`SELECT ${CARD_COLUMNS} FROM Flower_Arrangement a ${filter} ${order} LIMIT ${limit}`, params)
  res.json(rows)
})

publicRoutes.get('/products/:id', async (req, res) => {
  const id = intId(req.params.id)
  const { rows } = await query(
    `SELECT a.Arrangement_ID AS id, ${AVAILABILITY_COLUMNS}, a.Arrangement_Name AS name, a.Description AS description, a.Price AS price, ${SALE_COLUMN},
            a.Stem_Count AS flowers,
       COALESCE((SELECT json_agg(json_build_object('id', p.Picture_ID, 'src', p.Image_source, 'isPrimary', p.Is_Primary)
                 ORDER BY p.Is_Primary DESC, p.Picture_ID)
                 FROM Arrangement_Picture p WHERE p.Arrangement_ID = a.Arrangement_ID AND p.Archived_At IS NULL), '[]') AS pictures,
       ARRAY(SELECT c.Category_Name FROM Product_Category x JOIN Category c ON c.Category_ID = x.Category_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND c.Archived_At IS NULL ORDER BY c.Category_ID) AS categories,
       ARRAY(SELECT o.Occasion_Name FROM Product_Occasion x JOIN Occasion o ON o.Occasion_ID = x.Occasion_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND o.Archived_At IS NULL ORDER BY o.Occasion_ID) AS occasions,
       ARRAY(SELECT f.Flower_Name FROM Arrangement_flowers x JOIN Flower_type f ON f.Flower_ID = x.Flower_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND f.Archived_At IS NULL ORDER BY f.Flower_ID) AS "flowerTypes",
       ARRAY(SELECT k.Color_Name FROM Arrangement_Color x JOIN Color k ON k.Color_ID = x.Color_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND k.Archived_At IS NULL ORDER BY k.Color_ID) AS colors
     FROM Flower_Arrangement a WHERE a.Arrangement_ID = $1 AND a.Archived_At IS NULL`,
    [id],
  )
  if (!rows[0]) throw new HttpError(404, 'Arrangement not found.')
  // "You may also like": most shared categories and occasions first, then the newest.
  const related = await query(
    `SELECT ${CARD_COLUMNS} FROM Flower_Arrangement a WHERE a.Arrangement_ID <> $1 AND a.Archived_At IS NULL
     ORDER BY (SELECT count(*) FROM Product_Category x WHERE x.Arrangement_ID = a.Arrangement_ID
                 AND x.Category_ID IN (SELECT Category_ID FROM Category WHERE Archived_At IS NULL)
                 AND x.Category_ID IN (SELECT Category_ID FROM Product_Category WHERE Arrangement_ID = $1))
            + (SELECT count(*) FROM Product_Occasion x WHERE x.Arrangement_ID = a.Arrangement_ID
                 AND x.Occasion_ID IN (SELECT Occasion_ID FROM Occasion WHERE Archived_At IS NULL)
                 AND x.Occasion_ID IN (SELECT Occasion_ID FROM Product_Occasion WHERE Arrangement_ID = $1)) DESC,
              a.Arrangement_ID DESC
     LIMIT 4`,
    [id],
  )
  res.json({ ...rows[0], related: related.rows })
})

// Page views and clicks. Staff browsing the public site are not counted, unless ANALYTICS_COUNT_STAFF=true
// (handy for testing, because staff are usually logged in while they try the site).
const COUNT_STAFF = process.env.ANALYTICS_COUNT_STAFF === 'true'
publicRoutes.post(
  '/analytics',
  rateLimit({ windowMs: 60_000, max: 120 }),
  async (req, res) => {
    const type = req.body?.type
    if (!['view', 'card_click', 'contact_click'].includes(type)) throw new HttpError(400, 'Unknown event type.')
    const id = intId(req.body?.arrangementId, 'arrangement')
    if (COUNT_STAFF || !currentUser(req)) {
      const { rowCount } = await query(
        `INSERT INTO Analytics (Arrangement_ID, Event_type) SELECT Arrangement_ID, $2 FROM Flower_Arrangement WHERE Arrangement_ID = $1 AND Archived_At IS NULL`,
        [id, type],
      )
      if (!rowCount) throw new HttpError(404, 'Arrangement not found.')
    }
    res.status(204).end()
  },
)
