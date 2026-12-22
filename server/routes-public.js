import { Router } from 'express'
import { query } from './db.js'
import { currentUser } from './auth.js'
import { CARD_COLUMNS, OPTION_QUERIES, PRICE_RANGES } from './queries.js'
import { HttpError, intId, list, rateLimit } from './util.js'

export const publicRoutes = Router()

publicRoutes.get('/options', async (_req, res) => {
  const [categories, occasions, flowerTypes, colors, groups] = await Promise.all([
    query(OPTION_QUERIES.categories),
    query(OPTION_QUERIES.occasions),
    query(OPTION_QUERIES.flowerTypes),
    query(OPTION_QUERIES.colors),
    query(`SELECT Group_ID AS id, Group_Name AS name, slugify(Group_Name) AS slug, Min_Stems AS min, Max_Stems AS max
           FROM Flower_Count_Group ORDER BY Min_Stems`),
  ])
  res.json({
    categories: categories.rows,
    occasions: occasions.rows,
    flowerTypes: flowerTypes.rows,
    colors: colors.rows,
    flowerCounts: groups.rows,
    priceRanges: PRICE_RANGES.map(({ slug, label }) => ({ slug, label })),
  })
})

publicRoutes.get('/shop', async (_req, res) => {
  const { rows } = await query(
    `SELECT Description AS description, Phone AS phone, Messenger AS messenger, Address AS address, Store_Hours AS hours
     FROM Shop_Info WHERE Shop_ID = 1`,
  )
  res.json(rows[0] ?? { description: '', phone: '', messenger: '', address: '', hours: '' })
})

/** Builds "WHERE ..." for the catalog filters. Within one filter any match counts; different filters must all match. */
function catalogFilters(q) {
  const where = []
  const params = []
  const add = (value) => params.push(value) && `$${params.length}`

  const search = String(q.q ?? '').trim().slice(0, 100)
  if (search) {
    const p = add(`%${search.replace(/[\\%_]/g, '\\$&')}%`)
    where.push(`(a.Arrangement_Name ILIKE ${p} OR a.Description ILIKE ${p})`)
  }
  const exists = (param, link, joinTable, joinKey, slugExpr) => {
    const slugs = list(q[param])
    if (!slugs.length) return
    const p = add(slugs)
    where.push(`EXISTS (SELECT 1 FROM ${link} l JOIN ${joinTable} t ON t.${joinKey} = l.${joinKey}
      WHERE l.Arrangement_ID = a.Arrangement_ID AND ${slugExpr} = ANY(${p}::text[]))`)
  }
  exists('category', 'Product_Category', 'Category', 'Category_ID', 'slugify(t.Category_Name)')
  exists('occasion', 'Product_Occasion', 'Occasion', 'Occasion_ID', 't.Slug')
  exists('flower', 'Arrangement_flowers', 'Flower_type', 'Flower_ID', 'slugify(t.Flower_Name)')
  exists('color', 'Arrangement_Color', 'Color', 'Color_ID', 'slugify(t.Color_Name)')

  const counts = list(q.count)
  if (counts.length) {
    const p = add(counts)
    where.push(`EXISTS (SELECT 1 FROM Flower_Count_Group g WHERE slugify(g.Group_Name) = ANY(${p}::text[])
      AND a.Stem_Count >= g.Min_Stems AND (g.Max_Stems IS NULL OR a.Stem_Count <= g.Max_Stems))`)
  }
  const ranges = PRICE_RANGES.filter((r) => list(q.price).includes(r.slug))
  if (ranges.length) where.push(`(${ranges.map((r) => `(${r.sql})`).join(' OR ')})`) // text comes from PRICE_RANGES, never from the request

  return { where: where.length ? `WHERE ${where.join(' AND ')}` : '', params }
}

publicRoutes.get('/products', async (req, res) => {
  const { where, params } = catalogFilters(req.query)
  // ?pick=today gives a different, steady set each day for the home page.
  const order = req.query.pick === 'today'
    ? "ORDER BY md5(a.Arrangement_ID::text || current_date::text)"
    : 'ORDER BY a.Arrangement_ID DESC'
  const limit = Math.min(Math.max(Number(req.query.limit) || 500, 1), 500)
  const { rows } = await query(`SELECT ${CARD_COLUMNS} FROM Flower_Arrangement a ${where} ${order} LIMIT ${limit}`, params)
  res.json(rows)
})

publicRoutes.get('/products/:id', async (req, res) => {
  const id = intId(req.params.id)
  const { rows } = await query(
    `SELECT a.Arrangement_ID AS id, a.Arrangement_Name AS name, a.Description AS description, a.Price AS price,
            a.Stem_Count AS flowers, a.Size AS size,
       COALESCE((SELECT json_agg(json_build_object('id', p.Picture_ID, 'src', p.Image_source, 'isPrimary', p.Is_Primary)
                 ORDER BY p.Is_Primary DESC, p.Picture_ID)
                 FROM Arrangement_Picture p WHERE p.Arrangement_ID = a.Arrangement_ID), '[]') AS pictures,
       ARRAY(SELECT c.Category_Name FROM Product_Category x JOIN Category c ON c.Category_ID = x.Category_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID ORDER BY c.Category_ID) AS categories,
       ARRAY(SELECT o.Occasion_Name FROM Product_Occasion x JOIN Occasion o ON o.Occasion_ID = x.Occasion_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID ORDER BY o.Occasion_ID) AS occasions,
       ARRAY(SELECT f.Flower_Name FROM Arrangement_flowers x JOIN Flower_type f ON f.Flower_ID = x.Flower_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID ORDER BY f.Flower_ID) AS "flowerTypes",
       ARRAY(SELECT k.Color_Name FROM Arrangement_Color x JOIN Color k ON k.Color_ID = x.Color_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID ORDER BY k.Color_ID) AS colors
     FROM Flower_Arrangement a WHERE a.Arrangement_ID = $1`,
    [id],
  )
  if (!rows[0]) throw new HttpError(404, 'Arrangement not found.')
  // "You may also like": most shared categories and occasions first, then the newest.
  const related = await query(
    `SELECT ${CARD_COLUMNS} FROM Flower_Arrangement a WHERE a.Arrangement_ID <> $1
     ORDER BY (SELECT count(*) FROM Product_Category x WHERE x.Arrangement_ID = a.Arrangement_ID
                 AND x.Category_ID IN (SELECT Category_ID FROM Product_Category WHERE Arrangement_ID = $1))
            + (SELECT count(*) FROM Product_Occasion x WHERE x.Arrangement_ID = a.Arrangement_ID
                 AND x.Occasion_ID IN (SELECT Occasion_ID FROM Product_Occasion WHERE Arrangement_ID = $1)) DESC,
              a.Arrangement_ID DESC
     LIMIT 4`,
    [id],
  )
  res.json({ ...rows[0], related: related.rows })
})

// Page views and clicks. Staff browsing the public site are not counted.
publicRoutes.post(
  '/analytics',
  rateLimit({ windowMs: 60_000, max: 120 }),
  async (req, res) => {
    const type = req.body?.type
    if (!['view', 'card_click', 'contact_click'].includes(type)) throw new HttpError(400, 'Unknown event type.')
    const id = intId(req.body?.arrangementId, 'arrangement')
    if (!currentUser(req)) {
      const { rowCount } = await query(
        `INSERT INTO Analytics (Arrangement_ID, Event_type) SELECT Arrangement_ID, $2 FROM Flower_Arrangement WHERE Arrangement_ID = $1`,
        [id, type],
      )
      if (!rowCount) throw new HttpError(404, 'Arrangement not found.')
    }
    res.status(204).end()
  },
)
