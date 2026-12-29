import { Router } from 'express'
import { query, withTransaction } from './db.js'
import { requireStaff, requireAdmin } from './auth.js'
import { activityRoutes, recordActivity } from './activity.js'
import { archiveRoutes } from './routes-archive.js'
import { accountRoutes } from './routes-accounts.js'
import { seasonalRoutes } from './routes-seasonal.js'
import { announcementRoutes } from './routes-announcement.js'
import { CARD_COLUMNS, catalogFilters, OPTION_TABLES } from './queries.js'
import { looksLikeImage, removeUploadedFile, savePhoto, upload } from './uploads.js'
import { HttpError, intId, parseProductBody } from './util.js'

export const adminRoutes = Router()
adminRoutes.use(requireStaff)
adminRoutes.use(recordActivity)
adminRoutes.use('/activity', activityRoutes)
adminRoutes.use('/accounts', accountRoutes)
adminRoutes.use('/archive', archiveRoutes)
adminRoutes.use('/seasonal', seasonalRoutes)
adminRoutes.use('/announcement', announcementRoutes)

// Arrangements that are not archived, for queries that reach them through a link table.
const LIVE_IDS = '(SELECT Arrangement_ID FROM Flower_Arrangement WHERE Archived_At IS NULL)'

// ---------- Products ----------

adminRoutes.get('/products', async (req, res) => {
  // The staff table shows every filter a product has, and filters them in the browser.
  const { where, params } = catalogFilters(req.query, { nameOnly: true })
  const { rows } = await query(`SELECT ${CARD_COLUMNS},
    ARRAY(SELECT o.Occasion_Name FROM Product_Occasion x JOIN Occasion o ON o.Occasion_ID = x.Occasion_ID
          WHERE x.Arrangement_ID = a.Arrangement_ID AND o.Archived_At IS NULL ORDER BY o.Occasion_ID) AS occasions,
    ARRAY(SELECT f.Flower_Name FROM Arrangement_flowers x JOIN Flower_type f ON f.Flower_ID = x.Flower_ID
          WHERE x.Arrangement_ID = a.Arrangement_ID AND f.Archived_At IS NULL ORDER BY f.Flower_ID) AS "flowerTypes",
    ARRAY(SELECT k.Color_Name FROM Arrangement_Color x JOIN Color k ON k.Color_ID = x.Color_ID
          WHERE x.Arrangement_ID = a.Arrangement_ID AND k.Archived_At IS NULL ORDER BY k.Color_ID) AS colors
    FROM Flower_Arrangement a ${where} ORDER BY a.Arrangement_ID DESC`, params)
  res.json(rows)
})

adminRoutes.get('/products/:id', async (req, res) => {
  const id = intId(req.params.id)
  const { rows } = await query(
    `SELECT a.Arrangement_ID AS id, a.Arrangement_Name AS name, COALESCE(a.Description, '') AS description,
            a.Price AS price, a.Stem_Count AS flowers,
       COALESCE(regexp_replace(a.Discount_Price::text, '\\.00$', ''), '') AS "discountPrice",
       ARRAY(SELECT x.Category_ID FROM Product_Category x JOIN Category t ON t.Category_ID = x.Category_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND t.Archived_At IS NULL) AS "categoryIds",
       ARRAY(SELECT x.Occasion_ID FROM Product_Occasion x JOIN Occasion t ON t.Occasion_ID = x.Occasion_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND t.Archived_At IS NULL) AS "occasionIds",
       ARRAY(SELECT x.Flower_ID FROM Arrangement_flowers x JOIN Flower_type t ON t.Flower_ID = x.Flower_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND t.Archived_At IS NULL) AS "flowerIds",
       ARRAY(SELECT x.Color_ID FROM Arrangement_Color x JOIN Color t ON t.Color_ID = x.Color_ID
             WHERE x.Arrangement_ID = a.Arrangement_ID AND t.Archived_At IS NULL) AS "colorIds",
       COALESCE((SELECT json_agg(json_build_object('id', p.Picture_ID, 'src', p.Image_source, 'isPrimary', p.Is_Primary)
                 ORDER BY p.Is_Primary DESC, p.Picture_ID)
                 FROM Arrangement_Picture p WHERE p.Arrangement_ID = a.Arrangement_ID AND p.Archived_At IS NULL), '[]') AS pictures
     FROM Flower_Arrangement a WHERE a.Arrangement_ID = $1 AND a.Archived_At IS NULL`,
    [id],
  )
  if (!rows[0]) throw new HttpError(404, 'Arrangement not found.')
  res.json(rows[0])
})

async function saveLinks(client, id, p) {
  const links = [
    ['Product_Category', 'Category_ID', p.categoryIds, 'Category'],
    ['Product_Occasion', 'Occasion_ID', p.occasionIds, 'Occasion'],
    ['Arrangement_flowers', 'Flower_ID', p.flowerIds, 'Flower_type'],
    ['Arrangement_Color', 'Color_ID', p.colorIds, 'Color'],
  ]
  for (const [table, column, ids, lookup] of links) {
    await client.query(`DELETE FROM ${table} WHERE Arrangement_ID = $1
      AND ${column} IN (SELECT ${column} FROM ${lookup} WHERE Archived_At IS NULL)`, [id])
    if (ids.length) await client.query(`INSERT INTO ${table} (Arrangement_ID, ${column}) SELECT $1, unnest($2::int[]) ON CONFLICT DO NOTHING`, [id, ids])
  }
}

adminRoutes.post('/products', async (req, res) => {
  const p = parseProductBody(req.body)
  const id = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO Flower_Arrangement (Arrangement_Name, Description, Price, Stem_Count, Discount_Price)
       VALUES ($1, $2, $3, $4, $5) RETURNING Arrangement_ID AS id`,
      [p.name, p.description, p.price, p.flowers, p.discountPrice],
    )
    await saveLinks(client, rows[0].id, p)
    return rows[0].id
  })
  res.status(201).json({ id })
})

adminRoutes.put('/products/:id', async (req, res) => {
  const id = intId(req.params.id)
  const p = parseProductBody(req.body)
  await withTransaction(async (client) => {
    const { rowCount } = await client.query(
      `UPDATE Flower_Arrangement SET Arrangement_Name = $2, Description = $3, Price = $4, Stem_Count = $5, Discount_Price = $6
       WHERE Arrangement_ID = $1 AND Archived_At IS NULL`,
      [id, p.name, p.description, p.price, p.flowers, p.discountPrice],
    )
    if (!rowCount) throw new HttpError(404, 'Arrangement not found.')
    await saveLinks(client, id, p)
  })
  res.json({ id })
})

adminRoutes.delete('/products/:id', async (req, res) => {
  const { rowCount } = await query('UPDATE Flower_Arrangement SET Archived_At = now() WHERE Arrangement_ID = $1 AND Archived_At IS NULL', [intId(req.params.id)])
  if (!rowCount) throw new HttpError(404, 'Arrangement not found.')
  res.status(204).end()
})

// ---------- Availability
const availability = (table, col) => async (req, res) => {
  const { available } = req.body ?? {}
  if (typeof available !== 'boolean') throw new HttpError(400, 'Say whether it is available.')
  const { rowCount } = await query(`UPDATE ${table} SET Is_Available = $2 WHERE ${col} = $1 AND Archived_At IS NULL`, [intId(req.params.id), available])
  if (!rowCount) throw new HttpError(404, 'Not found.')
  res.status(204).end()
}
adminRoutes.put('/products/:id/availability', availability('Flower_Arrangement', 'Arrangement_ID'))
adminRoutes.put('/flower-types/:id/availability', availability('Flower_type', 'Flower_ID'))

// ---------- Photos ----------

const PICTURE_COLUMNS = 'Picture_ID AS id, Image_source AS src, Is_Primary AS "isPrimary"'

adminRoutes.post('/products/:id/pictures', upload.array('photos', 10), async (req, res) => {
  const files = req.files ?? []
  const saved = []
  const discard = () => Promise.all([...saved, ...files.map((f) => f.filename && `/uploads/${f.filename}`)].map(removeUploadedFile))
  try {
    const id = intId(req.params.id)
    if (!files.length) throw new HttpError(400, 'Choose at least one photo.')
    if (!files.every(looksLikeImage)) throw new HttpError(400, 'One of the files is not a real image.')
    for (const f of files) saved.push(await savePhoto(f))
    const pictures = await withTransaction(async (client) => {
      const exists = await client.query('SELECT 1 FROM Flower_Arrangement WHERE Arrangement_ID = $1 AND Archived_At IS NULL FOR UPDATE', [id])
      if (!exists.rowCount) throw new HttpError(404, 'Arrangement not found.')
      const has = await client.query('SELECT 1 FROM Arrangement_Picture WHERE Arrangement_ID = $1 AND Is_Primary', [id])
      let needsPrimary = !has.rowCount
      for (const src of saved) {
        await client.query('INSERT INTO Arrangement_Picture (Arrangement_ID, Image_source, Is_Primary) VALUES ($1, $2, $3)', [
          id,
          src,
          needsPrimary,
        ])
        needsPrimary = false
      }
      return (await client.query(`SELECT ${PICTURE_COLUMNS} FROM Arrangement_Picture WHERE Arrangement_ID = $1 AND Archived_At IS NULL ORDER BY Is_Primary DESC, Picture_ID`, [id])).rows
    })
    res.status(201).json(pictures)
  } catch (err) {
    await discard()
    throw err
  }
})

adminRoutes.put('/pictures/:id/primary', async (req, res) => {
  const id = intId(req.params.id)
  await withTransaction(async (client) => {
    const { rows } = await client.query('SELECT Arrangement_ID AS "arrangementId" FROM Arrangement_Picture WHERE Picture_ID = $1 AND Archived_At IS NULL', [id])
    if (!rows[0]) throw new HttpError(404, 'Photo not found.')
    await client.query('UPDATE Arrangement_Picture SET Is_Primary = FALSE WHERE Arrangement_ID = $1 AND Is_Primary', [rows[0].arrangementId])
    await client.query('UPDATE Arrangement_Picture SET Is_Primary = TRUE WHERE Picture_ID = $1', [id])
  })
  res.status(204).end()
})

adminRoutes.delete('/pictures/:id', async (req, res) => {
  const id = intId(req.params.id)
  await withTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT Arrangement_ID AS "arrangementId", Is_Primary AS "wasPrimary" FROM Arrangement_Picture WHERE Picture_ID = $1 AND Archived_At IS NULL FOR UPDATE',
      [id],
    )
    if (!rows[0]) throw new HttpError(404, 'Photo not found.')
    // An archived photo can never be the main one (chk_pic_archived_not_primary).
    await client.query('UPDATE Arrangement_Picture SET Is_Primary = FALSE, Archived_At = now() WHERE Picture_ID = $1', [id])
    if (rows[0].wasPrimary) {
      await client.query(
        `UPDATE Arrangement_Picture SET Is_Primary = TRUE WHERE Picture_ID =
           (SELECT Picture_ID FROM Arrangement_Picture WHERE Arrangement_ID = $1 AND Archived_At IS NULL ORDER BY Picture_ID LIMIT 1)`,
        [rows[0].arrangementId],
      )
    }
  })
  res.status(204).end()
})

// ---------- Flower type photos ----------

adminRoutes.get('/flower-pictures', async (_req, res) => {
  const { rows } = await query('SELECT Picture_ID AS id, Flower_ID AS "flowerId", Image_source AS src FROM Flower_Picture WHERE Archived_At IS NULL ORDER BY Picture_ID')
  res.json(rows)
})

adminRoutes.post('/flower-types/:id/pictures', upload.array('photos', 10), async (req, res) => {
  const files = req.files ?? []
  const saved = []
  const discard = () => Promise.all([...saved, ...files.map((f) => f.filename && `/uploads/${f.filename}`)].map(removeUploadedFile))
  try {
    const id = intId(req.params.id)
    if (!files.length) throw new HttpError(400, 'Choose at least one photo.')
    if (!files.every(looksLikeImage)) throw new HttpError(400, 'One of the files is not a real image.')
    for (const f of files) saved.push(await savePhoto(f))
    await withTransaction(async (client) => {
      const exists = await client.query('SELECT 1 FROM Flower_type WHERE Flower_ID = $1 AND Archived_At IS NULL FOR UPDATE', [id])
      if (!exists.rowCount) throw new HttpError(404, 'Flower type not found.')
      for (const src of saved) {
        await client.query('INSERT INTO Flower_Picture (Flower_ID, Image_source) VALUES ($1, $2)', [id, src])
      }
    })
    res.status(201).end()
  } catch (err) {
    await discard()
    throw err
  }
})

adminRoutes.delete('/flower-pictures/:id', async (req, res) => {
  const { rowCount } = await query('UPDATE Flower_Picture SET Archived_At = now() WHERE Picture_ID = $1 AND Archived_At IS NULL', [intId(req.params.id)])
  if (!rowCount) throw new HttpError(404, 'Photo not found.')
  res.status(204).end()
})

// ---------- Flower count groups ----------

function stemCount(body) {
  const name = String(body?.name ?? '').trim()
  if (!name || name.length > 60) throw new HttpError(400, 'Enter a group name of up to 60 characters.')
  const whole = (n) => Number.isInteger(n) && n >= 1 && n <= 100000
  const min = body.min
  const max = body.max ?? null
  if (!whole(min) || (max !== null && !whole(max))) throw new HttpError(400, 'Flower numbers must be whole numbers from 1 to 100000.')
  if (max !== null && max < min) throw new HttpError(400, '"To" cannot be smaller than "From".')
  return [name, min, max]
}

/** Runs an insert or update, turning a repeated name into a clear message. */
async function saveStemCount(sql, params) {
  try {
    return await query(sql, params)
  } catch (err) {
    if (err.code === '23505') throw new HttpError(409, 'That flower count name already exists. It may be in the Archive.')
    throw err
  }
}

adminRoutes.post('/stem-counts', async (req, res) => {
  const { rows } = await saveStemCount('INSERT INTO Stem_Count (Stem_Count_Name, Min_Stems, Max_Stems) VALUES ($1, $2, $3) RETURNING Stem_Count_ID AS id', stemCount(req.body))
  res.status(201).json(rows[0])
})

adminRoutes.put('/stem-counts/:id', async (req, res) => {
  const { rowCount } = await saveStemCount('UPDATE Stem_Count SET Stem_Count_Name = $2, Min_Stems = $3, Max_Stems = $4 WHERE Stem_Count_ID = $1 AND Archived_At IS NULL', [intId(req.params.id), ...stemCount(req.body)])
  if (!rowCount) throw new HttpError(404, 'Not found.')
  res.status(204).end()
})

adminRoutes.delete('/stem-counts/:id', async (req, res) => {
  const { rowCount } = await query('UPDATE Stem_Count SET Archived_At = now() WHERE Stem_Count_ID = $1 AND Archived_At IS NULL', [intId(req.params.id)])
  if (!rowCount) throw new HttpError(404, 'Not found.')
  res.status(204).end()
})

// ---------- Filter options (categories, occasions, flower types, colors) ----------

function optionTable(kind) {
  const t = OPTION_TABLES[kind]
  if (!t) throw new HttpError(404, 'Unknown option list.')
  return t
}
function optionName(body, label) {
  const name = String(body?.name ?? '').trim()
  if (!name || name.length > 60) throw new HttpError(400, `Enter a ${label} name (up to 60 characters).`)
  return name
}
const duplicate = (err, label) => {
  if (err.code === '23505') throw new HttpError(409, `That ${label} already exists. It may be in the Archive.`)
  throw err
}

adminRoutes.post('/options/:kind', async (req, res) => {
  const t = optionTable(req.params.kind)
  const name = optionName(req.body, t.label)
  try {
    const { rows } = await query(`INSERT INTO ${t.table} (${t.name}) VALUES ($1) RETURNING ${t.id} AS id`, [name])
    res.status(201).json({ id: rows[0].id })
  } catch (err) {
    duplicate(err, t.label)
  }
})

adminRoutes.put('/options/:kind/:id', async (req, res) => {
  const t = optionTable(req.params.kind)
  const name = optionName(req.body, t.label)
  try {
    const { rowCount } = await query(`UPDATE ${t.table} SET ${t.name} = $2 WHERE ${t.id} = $1 AND Archived_At IS NULL`, [intId(req.params.id), name])
    if (!rowCount) throw new HttpError(404, 'Not found.')
    res.status(204).end()
  } catch (err) {
    duplicate(err, t.label)
  }
})

adminRoutes.delete('/options/:kind/:id', async (req, res) => {
  const t = optionTable(req.params.kind)
  const { rowCount } = await query(`UPDATE ${t.table} SET Archived_At = now() WHERE ${t.id} = $1 AND Archived_At IS NULL`, [intId(req.params.id)])
  if (!rowCount) throw new HttpError(404, 'Not found.')
  res.status(204).end()
})

// ---------- Shop info ----------

adminRoutes.put('/shop', async (req, res) => {
  const text = (key, max) => {
    const v = String(req.body?.[key] ?? '').trim()
    if (v.length > max) throw new HttpError(400, `${key} is too long.`)
    return v
  }
  text('description', 5000)
  throw new HttpError(501, 'Shop details are not stored in the database yet.')
})

// ---------- Dashboard and analytics ----------

adminRoutes.get('/dashboard', async (_req, res) => {
  const [totals, top] = await Promise.all([
    query(`SELECT
        (SELECT count(*)::int FROM Flower_Arrangement WHERE Archived_At IS NULL) AS arrangements,
        (SELECT count(*)::int FROM Analytics WHERE Event_type = 'view' AND Time_stamp >= now() - interval '7 days') AS "viewsThisWeek",
        (SELECT count(*)::int FROM Analytics WHERE Event_type = 'contact_click' AND Time_stamp >= now() - interval '7 days') AS "contactClicksThisWeek"`),
    query(`SELECT a.Arrangement_ID AS id, a.Arrangement_Name AS name, count(*)::int AS views
           FROM Analytics n JOIN Flower_Arrangement a ON a.Arrangement_ID = n.Arrangement_ID
           WHERE a.Archived_At IS NULL AND n.Event_type = 'view' AND n.Time_stamp >= now() - interval '7 days'
           GROUP BY a.Arrangement_ID, a.Arrangement_Name ORDER BY views DESC, a.Arrangement_ID LIMIT 3`),
  ])
  res.json({ ...totals.rows[0], mostViewed: top.rows })
})

adminRoutes.get('/analytics', async (_req, res) => {
  const perProduct = (type) =>
    query(
      `SELECT a.Arrangement_ID AS id, a.Arrangement_Name AS name,
              count(n.Analytics_ID) FILTER (WHERE n.Event_type = $1 AND n.Time_stamp >= now() - interval '30 days')::int AS count
       FROM Flower_Arrangement a LEFT JOIN Analytics n ON n.Arrangement_ID = a.Arrangement_ID
       WHERE a.Archived_At IS NULL
       GROUP BY a.Arrangement_ID, a.Arrangement_Name ORDER BY count DESC, a.Arrangement_ID`,
      [type],
    )
  const [views, cardClicks, clicks, months] = await Promise.all([
    perProduct('view'),
    perProduct('card_click'),
    perProduct('contact_click'),
    query(`SELECT to_char(m.month, 'Mon YYYY') AS label, count(n.Analytics_ID)::int AS views
           FROM generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month') AS m(month)
           LEFT JOIN Analytics n ON n.Event_type = 'view' AND date_trunc('month', n.Time_stamp) = m.month
           GROUP BY m.month ORDER BY m.month`),
  ])
  res.json({
    views: views.rows,
    cardClicks: cardClicks.rows,
    contactClicks: clicks.rows,
    byMonth: months.rows,
    needsPromotion: [...views.rows].reverse().slice(0, 3),
  })
})

// The Analytics page: one call returns everything it draws for the chosen period.
adminRoutes.get('/analytics/overview', async (req, res) => {
  res.json(await overview(periodOf(req)))
})

// The figures for the downloadable report. Only an admin may generate one.
adminRoutes.get('/report', requireAdmin, async (req, res) => {
  const [data, user] = await Promise.all([
    overview(periodOf(req)),
    query('SELECT Email AS email FROM Users_table WHERE User_ID = $1', [req.user.id]),
  ])
  res.json({ ...data, preparedBy: user.rows[0]?.email ?? '' })
})

async function overview(range) {
  const days = PERIODS[range] // a number from PERIODS, never from the request
  const since = `${DAY} > ${TODAY} - ${days}`
  const hourOf = `extract(hour from (n.Time_stamp ${SHOP_TIME}))::int`
  const [daily, weekday, hour, arrangements, months, ...tags] = await Promise.all([
    // Twice the period, so the page can compare with the one before.
    query(
      `SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
              count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'view')::int AS views,
              count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'contact_click')::int AS contacts
       FROM generate_series(${TODAY} - ${days * 2 - 1}, ${TODAY}, interval '1 day') AS d(day)
       LEFT JOIN Analytics n ON ${DAY} = d.day::date
       GROUP BY d.day ORDER BY d.day`,
    ),
    query(
      `SELECT w.dow::int AS key, count(n.Analytics_ID)::int AS views
       FROM generate_series(1, 7) AS w(dow)
       LEFT JOIN Analytics n ON n.Event_type = 'view' AND ${since} AND extract(isodow from ${DAY}) = w.dow
       GROUP BY w.dow ORDER BY w.dow`,
    ),
    query(
      `SELECT h.hr::int AS key, count(n.Analytics_ID)::int AS views
       FROM generate_series(0, 23) AS h(hr)
       LEFT JOIN Analytics n ON n.Event_type = 'view' AND ${since} AND ${hourOf} = h.hr
       GROUP BY h.hr ORDER BY h.hr`,
    ),
    query(
      `SELECT a.Arrangement_ID AS id, a.Arrangement_Name AS name,
              count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'view')::int AS views,
              count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'contact_click')::int AS contacts
       FROM Flower_Arrangement a
       LEFT JOIN Analytics n ON n.Arrangement_ID = a.Arrangement_ID AND ${since}
       WHERE a.Archived_At IS NULL
       GROUP BY a.Arrangement_ID, a.Arrangement_Name ORDER BY views DESC, a.Arrangement_ID`,
    ),
    query(
      `SELECT to_char(m.month, 'Mon YYYY') AS label, count(n.Analytics_ID)::int AS views
       FROM generate_series(date_trunc('month', ${TODAY}) - interval '11 months', date_trunc('month', ${TODAY}), interval '1 month') AS m(month)
       LEFT JOIN Analytics n ON n.Event_type = 'view' AND date_trunc('month', ${DAY}) = m.month
       GROUP BY m.month ORDER BY m.month`,
    ),
    ...TAGS.map((t) =>
      query(
        `SELECT t.${t.id} AS id, t.${t.name} AS name, count(n.Analytics_ID)::int AS views
         FROM ${t.table} t
         LEFT JOIN ${t.link} l ON l.${t.id} = t.${t.id} AND l.Arrangement_ID IN ${LIVE_IDS}
         LEFT JOIN Analytics n ON n.Arrangement_ID = l.Arrangement_ID AND n.Event_type = 'view' AND ${since}
         WHERE t.Archived_At IS NULL
         GROUP BY t.${t.id}, t.${t.name} ORDER BY views DESC, t.${t.id}`,
      ),
    ),
  ])
  return {
    range,
    daily: daily.rows,
    weekday: weekday.rows,
    hour: hour.rows,
    arrangements: arrangements.rows,
    byMonth: months.rows,
    tags: Object.fromEntries(TAGS.map((t, i) => [t.key, tags[i].rows])),
  }
}

// ---------- Dashboard insights ----------

// Days and months are counted in the shop's time zone, whatever the database server is set to.
const SHOP_TIME = "AT TIME ZONE 'Asia/Manila'"
const TODAY = `(now() ${SHOP_TIME})::date`
const DAY = `(n.Time_stamp ${SHOP_TIME})::date`

const TAGS = [
  { key: 'categories', table: 'Category', id: 'Category_ID', name: 'Category_Name', link: 'Product_Category' },
  { key: 'occasions', table: 'Occasion', id: 'Occasion_ID', name: 'Occasion_Name', link: 'Product_Occasion' },
  { key: 'flowerTypes', table: 'Flower_type', id: 'Flower_ID', name: 'Flower_Name', link: 'Arrangement_flowers' },
]

// The dashboard's periods, in days. Today is included.
const PERIODS = { week: 7, month: 30, year: 365 }
const periodOf = (req) => (Object.hasOwn(PERIODS, req.query.range) ? req.query.range : 'week')

// Top performers are at or above the average number of views, least performers below it, so none is in both.
adminRoutes.get('/performance', async (req, res) => {
  const range = periodOf(req)
  const { rows } = await query(
    `SELECT a.Arrangement_ID AS id, a.Arrangement_Name AS name,
       (SELECT p.Image_source FROM Arrangement_Picture p WHERE p.Arrangement_ID = a.Arrangement_ID AND p.Archived_At IS NULL
         ORDER BY p.Is_Primary DESC, p.Picture_ID LIMIT 1) AS image,
       count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'view')::int AS views,
       count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'contact_click')::int AS contacts
     FROM Flower_Arrangement a
     LEFT JOIN Analytics n ON n.Arrangement_ID = a.Arrangement_ID AND ${DAY} > ${TODAY} - $1::int
     WHERE a.Archived_At IS NULL
     GROUP BY a.Arrangement_ID, a.Arrangement_Name ORDER BY a.Arrangement_ID`,
    [PERIODS[range]],
  )
  const views = rows.reduce((sum, r) => sum + r.views, 0)
  const contacts = rows.reduce((sum, r) => sum + r.contacts, 0)
  const average = views / (rows.length || 1)
  const top = rows.filter((r) => r.views > 0 && r.views >= average)
    .sort((a, b) => b.views - a.views || b.contacts - a.contacts).slice(0, 10)
  const least = rows.filter((r) => r.views < average)
    .sort((a, b) => a.views - b.views || a.contacts - b.contacts).slice(0, 10)
  res.json({ range, views, contacts, arrangements: rows.length, top, least })
})

adminRoutes.get('/insights', async (req, res) => {
  const range = periodOf(req)
  const days = PERIODS[range] // a number from PERIODS, never from the request
  const since = `${DAY} > ${TODAY} - ${days}`
  // Twice the period, so it can be compared with the one before.
  const daily = query(
    `SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
            count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'view')::int AS views,
            count(n.Analytics_ID) FILTER (WHERE n.Event_type = 'contact_click')::int AS contacts
     FROM generate_series(${TODAY} - ${days * 2 - 1}, ${TODAY}, interval '1 day') AS d(day)
     LEFT JOIN Analytics n ON ${DAY} = d.day::date
     GROUP BY d.day ORDER BY d.day`,
  )
  const demand = TAGS.map((t) =>
    query(
      `SELECT t.${t.id} AS id, t.${t.name} AS name,
              count(DISTINCT l.Arrangement_ID)::int AS listings,
              count(n.Analytics_ID)::int AS views
       FROM ${t.table} t
       LEFT JOIN ${t.link} l ON l.${t.id} = t.${t.id} AND l.Arrangement_ID IN ${LIVE_IDS}
       LEFT JOIN Analytics n ON n.Arrangement_ID = l.Arrangement_ID AND n.Event_type = 'view' AND ${since}
       WHERE t.Archived_At IS NULL
       GROUP BY t.${t.id}, t.${t.name} ORDER BY views DESC, t.${t.id}`,
    ),
  )
  // Occasion trends: by day for a week, by 7 days for a month, by calendar month for a year.
  const bucket = {
    week: `to_char(d.day, 'Dy DD')`,
    // Weeks end today and count back, so the oldest one may be shorter. Each is labelled with its dates, e.g. "Dec 3–9".
    month: `to_char(GREATEST(${TODAY} - 29, ${TODAY} - ((${TODAY} - d.day::date) / 7) * 7 - 6), 'Mon FMDD') || '–'
      || CASE WHEN to_char(${TODAY} - ((${TODAY} - d.day::date) / 7) * 7, 'Mon') = to_char(GREATEST(${TODAY} - 29, ${TODAY} - ((${TODAY} - d.day::date) / 7) * 7 - 6), 'Mon')
              THEN to_char(${TODAY} - ((${TODAY} - d.day::date) / 7) * 7, 'FMDD')
              ELSE to_char(${TODAY} - ((${TODAY} - d.day::date) / 7) * 7, 'Mon FMDD') END`,
    year: `to_char(d.day, 'Mon YY')`,
  }[range]
  const seasonal = query(
    `SELECT o.Occasion_ID AS id, o.Occasion_Name AS name, ${bucket} AS month, count(n.Analytics_ID)::int AS views
     FROM Occasion o
     CROSS JOIN generate_series(${TODAY} - ${days - 1}, ${TODAY}, interval '1 day') AS d(day)
     LEFT JOIN Product_Occasion l ON l.Occasion_ID = o.Occasion_ID AND l.Arrangement_ID IN ${LIVE_IDS}
     LEFT JOIN Analytics n ON n.Arrangement_ID = l.Arrangement_ID AND n.Event_type = 'view' AND ${DAY} = d.day::date
     WHERE o.Archived_At IS NULL
     GROUP BY o.Occasion_ID, o.Occasion_Name, 3 ORDER BY o.Occasion_ID, min(d.day)`,
  )

  const [daySeries, season, ...tags] = await Promise.all([daily, seasonal, ...demand])
  const listings = await query('SELECT count(*)::int AS total FROM Flower_Arrangement WHERE Archived_At IS NULL')
  res.json({
    range,
    daily: daySeries.rows,
    listings: listings.rows[0].total,
    demand: Object.fromEntries(TAGS.map((t, i) => [t.key, tags[i].rows])),
    seasonal: season.rows,
  })
})
