import { list } from './util.js'

// SQL pieces shared by the public and staff routes.
// Column names are folded to lowercase by PostgreSQL, so everything is aliased to the names the front end uses.

// Price is stored as text (it can be the word Sold), so it is read as a number only when it looks like one.
const FULL_PRICE = "(CASE WHEN a.Price ~ '^[0-9]+(\\.[0-9]{1,2})?$' THEN a.Price::numeric END)"

// The discounted price, only while it is below a numeric price. NULL otherwise.
const SALE = `(CASE WHEN a.Price ~ '^[0-9]+(\\.[0-9]{1,2})?$' THEN
  CASE WHEN a.Discount_Price < a.Price::numeric THEN a.Discount_Price END END)`
export const SALE_COLUMN = `regexp_replace(${SALE}::text, '\\.00$', '') AS "salePrice"`

// What the customer pays, for the price filters.
const PRICE = `COALESCE(${SALE}, ${FULL_PRICE})`

export const PRICE_RANGES = [
  { id: 'under-500', label: 'Under ₱500', sql: `${PRICE} < 500` },
  { id: '500-1000', label: '₱500 to ₱1,000', sql: `${PRICE} >= 500 AND ${PRICE} <= 1000` },
  { id: '1000-2000', label: '₱1,000 to ₱2,000', sql: `${PRICE} > 1000 AND ${PRICE} <= 2000` },
  { id: 'over-2000', label: 'Over ₱2,000', sql: `${PRICE} > 2000` },
]

// The "number of flowers" choices, which staff edit under Filter options.
export const STEM_COUNT_QUERY = `SELECT Stem_Count_ID AS id, Stem_Count_Name AS name, Min_Stems AS min, Max_Stems AS max
  FROM Stem_Count WHERE Archived_At IS NULL ORDER BY Min_Stems, Max_Stems NULLS LAST, Stem_Count_ID`

// Flower types marked unavailable that an arrangement uses.
const MISSING = `FROM Arrangement_flowers af JOIN Flower_type ft ON ft.Flower_ID = af.Flower_ID
    WHERE af.Arrangement_ID = a.Arrangement_ID AND ft.Archived_At IS NULL AND NOT ft.Is_Available`

// Available only if staff have not marked it otherwise and none of its flowers is unavailable.
export const AVAILABILITY_COLUMNS = `
  a.Is_Available AS "markedAvailable",
  ARRAY(SELECT ft.Flower_Name ${MISSING} ORDER BY ft.Flower_ID) AS "missingFlowers",
  (a.Is_Available AND NOT EXISTS (SELECT 1 ${MISSING})) AS available`

// What a customer can get now: available by the rule above, and not marked Sold.
export const IN_STOCK = `(a.Is_Available AND NOT EXISTS (SELECT 1 ${MISSING}) AND lower(trim(a.Price)) <> 'sold')`

/** Columns every arrangement card needs. Use with "FROM Flower_Arrangement a". */
export const CARD_COLUMNS = `
  a.Arrangement_ID AS id,
  a.Arrangement_Name AS name,
  a.Price AS price,
  ${SALE_COLUMN},
  a.Stem_Count AS flowers,
  ${AVAILABILITY_COLUMNS},
  (SELECT p.Image_source FROM Arrangement_Picture p
    WHERE p.Arrangement_ID = a.Arrangement_ID AND p.Archived_At IS NULL ORDER BY p.Is_Primary DESC, p.Picture_ID LIMIT 1) AS image,
  ARRAY(SELECT c.Category_Name FROM Product_Category pc
    JOIN Category c ON c.Category_ID = pc.Category_ID
    WHERE pc.Arrangement_ID = a.Arrangement_ID AND c.Archived_At IS NULL ORDER BY c.Category_ID) AS categories`

// `extra` adds more columns, written as ", <sql> AS name".
const lookup = ({ table, id, name, link, extra = '' }) => `
  SELECT t.${id} AS id, t.${name} AS name,
    (SELECT count(*)::int FROM ${link} l JOIN Flower_Arrangement a ON a.Arrangement_ID = l.Arrangement_ID
      WHERE l.${id} = t.${id} AND a.Archived_At IS NULL) AS uses${extra}
  FROM ${table} t WHERE t.Archived_At IS NULL ORDER BY t.${id}`

export const OPTION_QUERIES = {
  categories: lookup({ table: 'Category', id: 'Category_ID', name: 'Category_Name', link: 'Product_Category' }),
  occasions: lookup({ table: 'Occasion', id: 'Occasion_ID', name: 'Occasion_Name', link: 'Product_Occasion' }),
  flowerTypes: lookup({ table: 'Flower_type', id: 'Flower_ID', name: 'Flower_Name', link: 'Arrangement_flowers',
    // The photos staff uploaded for this flower, for the home page cards.
    extra: ', t.Is_Available AS available, ARRAY(SELECT p.Image_source FROM Flower_Picture p WHERE p.Flower_ID = t.Flower_ID AND p.Archived_At IS NULL ORDER BY p.Image_source) AS images',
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
  const where = ['a.Archived_At IS NULL']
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
      WHERE l.Arrangement_ID = a.Arrangement_ID AND t.Archived_At IS NULL AND t.${joinKey}::text = ANY(${p}::text[]))`)
  }
  exists('category', 'Product_Category', 'Category', 'Category_ID')
  exists('occasion', 'Product_Occasion', 'Occasion', 'Occasion_ID')
  exists('flower', 'Arrangement_flowers', 'Flower_type', 'Flower_ID')
  exists('color', 'Arrangement_Color', 'Color', 'Color_ID')

  const counts = list(q.count)
  if (counts.length) {
    const p = add(counts)
    where.push(`EXISTS (SELECT 1 FROM Stem_Count s WHERE s.Archived_At IS NULL AND s.Stem_Count_ID::text = ANY(${p}::text[])
      AND a.Stem_Count >= s.Min_Stems AND (s.Max_Stems IS NULL OR a.Stem_Count <= s.Max_Stems))`)
  }
  if (q.available === '1') where.push(IN_STOCK)

  const ranges = PRICE_RANGES.filter((r) => list(q.price).includes(r.id))
  if (ranges.length) where.push(`(${ranges.map((r) => `(${r.sql})`).join(' OR ')})`) // text comes from PRICE_RANGES, never from the request

  return { where: `WHERE ${where.join(' AND ')}`, params }
}
