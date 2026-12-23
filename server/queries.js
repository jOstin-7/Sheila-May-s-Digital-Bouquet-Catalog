import { list } from './util.js'

// SQL pieces shared by the public and staff routes.
// Column names are folded to lowercase by PostgreSQL, so everything is aliased to the names the front end uses.

// Price is stored as text (it can be the word Sold), so it is read as a number only when it looks like one.
const PRICE = "(CASE WHEN a.Price ~ '^[0-9]+(\\.[0-9]{1,2})?$' THEN a.Price::numeric END)"

export const PRICE_RANGES = [
  { id: 'under-500', label: 'Under ₱500', sql: `${PRICE} < 500` },
  { id: '500-1000', label: '₱500 to ₱1,000', sql: `${PRICE} >= 500 AND ${PRICE} <= 1000` },
  { id: '1000-2000', label: '₱1,000 to ₱2,000', sql: `${PRICE} > 1000 AND ${PRICE} <= 2000` },
  { id: 'over-2000', label: 'Over ₱2,000', sql: `${PRICE} > 2000` },
]

// The "number of flowers" choices. Fixed here, so no table is needed.
export const FLOWER_COUNTS = [
  { id: 1, name: 'By threes', min: 3, max: 5 },
  { id: 2, name: 'By sixes', min: 6, max: 11 },
  { id: 3, name: 'By the dozen and more', min: 12, max: null },
]

/** Columns every arrangement card needs. Use with "FROM Flower_Arrangement a". */
export const CARD_COLUMNS = `
  a.Arrangement_ID AS id,
  a.Arrangement_Name AS name,
  a.Price AS price,
  a.Stem_Count AS flowers,
  (SELECT p.Image_source FROM Arrangement_Picture p
    WHERE p.Arrangement_ID = a.Arrangement_ID ORDER BY p.Is_Primary DESC, p.Picture_ID LIMIT 1) AS image,
  ARRAY(SELECT c.Category_Name FROM Product_Category pc
    JOIN Category c ON c.Category_ID = pc.Category_ID
    WHERE pc.Arrangement_ID = a.Arrangement_ID ORDER BY c.Category_ID) AS categories`

// `extra` adds more columns, written as ", <sql> AS name".
const lookup = ({ table, id, name, link, extra = '' }) => `
  SELECT t.${id} AS id, t.${name} AS name,
    (SELECT count(*)::int FROM ${link} l WHERE l.${id} = t.${id}) AS uses${extra}
  FROM ${table} t ORDER BY t.${id}`

export const OPTION_QUERIES = {
  categories: lookup({ table: 'Category', id: 'Category_ID', name: 'Category_Name', link: 'Product_Category' }),
  occasions: lookup({ table: 'Occasion', id: 'Occasion_ID', name: 'Occasion_Name', link: 'Product_Occasion' }),
  flowerTypes: lookup({ table: 'Flower_type', id: 'Flower_ID', name: 'Flower_Name', link: 'Arrangement_flowers',
    // The photos staff uploaded for this flower, for the home page cards.
    extra: ', ARRAY(SELECT p.Image_source FROM Flower_Picture p WHERE p.Flower_ID = t.Flower_ID ORDER BY p.Image_source) AS images',
  }),
  colors: lookup({ table: 'Color', id: 'Color_ID', name: 'Color_Name', link: 'Arrangement_Color' }),
}

// The staff "Filter options" page edits these four lists.
export const OPTION_TABLES = {
  categories: { table: 'Category', id: 'Category_ID', name: 'Category_Name', label: 'category' },
  occasions: { table: 'Occasion', id: 'Occasion_ID', name: 'Occasion_Name', label: 'occasion' },
  'flower-types': { table: 'Flower_type', id: 'Flower_ID', name: 'Flower_Name', label: 'flower type' },
  colors: { table: 'Color', id: 'Color_ID', name: 'Color_Name', label: 'color' },
}

/** Builds "WHERE ..." for the catalog filters. Within one filter any match counts; different filters must all match.
 *  With nameOnly the search box looks at the name only (the staff list). */
export function catalogFilters(q, { nameOnly = false } = {}) {
  const where = []
  const params = []
  const add = (value) => params.push(value) && `$${params.length}`

  const search = String(q.q ?? '').trim().slice(0, 100)
  if (search) {
    const p = add(`%${search.replace(/[\\%_]/g, '\\$&')}%`)
    where.push(nameOnly ? `a.Arrangement_Name ILIKE ${p}` : `(a.Arrangement_Name ILIKE ${p} OR a.Description ILIKE ${p})`)
  }
  const exists = (param, link, joinTable, joinKey) => {
    const ids = list(q[param])
    if (!ids.length) return
    const p = add(ids)
    where.push(`EXISTS (SELECT 1 FROM ${link} l JOIN ${joinTable} t ON t.${joinKey} = l.${joinKey}
      WHERE l.Arrangement_ID = a.Arrangement_ID AND t.${joinKey}::text = ANY(${p}::text[]))`)
  }
  exists('category', 'Product_Category', 'Category', 'Category_ID')
  exists('occasion', 'Product_Occasion', 'Occasion', 'Occasion_ID')
  exists('flower', 'Arrangement_flowers', 'Flower_type', 'Flower_ID')
  exists('color', 'Arrangement_Color', 'Color', 'Color_ID')

  const groups = FLOWER_COUNTS.filter((g) => list(q.count).includes(String(g.id)))
  if (groups.length) {
    const tests = groups.map((g) => `(a.Stem_Count >= ${g.min}${g.max == null ? '' : ` AND a.Stem_Count <= ${g.max}`})`)
    where.push(`(${tests.join(' OR ')})`) // numbers come from FLOWER_COUNTS, never from the request
  }
  const ranges = PRICE_RANGES.filter((r) => list(q.price).includes(r.id))
  if (ranges.length) where.push(`(${ranges.map((r) => `(${r.sql})`).join(' OR ')})`) // text comes from PRICE_RANGES, never from the request

  return { where: where.length ? `WHERE ${where.join(' AND ')}` : '', params }
}
