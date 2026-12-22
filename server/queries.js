// SQL pieces shared by the public and staff routes.
// Column names are folded to lowercase by PostgreSQL, so everything is aliased to the names the front end uses.

export const PRICE_RANGES = [
  { slug: 'under-500', label: 'Under ₱500', sql: 'a.Price_Num < 500' },
  { slug: '500-1000', label: '₱500 to ₱1,000', sql: 'a.Price_Num >= 500 AND a.Price_Num <= 1000' },
  { slug: '1000-2000', label: '₱1,000 to ₱2,000', sql: 'a.Price_Num > 1000 AND a.Price_Num <= 2000' },
  { slug: 'over-2000', label: 'Over ₱2,000', sql: 'a.Price_Num > 2000' },
]

/** Columns every arrangement card needs. Use with "FROM Flower_Arrangement a". */
export const CARD_COLUMNS = `
  a.Arrangement_ID AS id,
  a.Arrangement_Name AS name,
  a.Price AS price,
  a.Stem_Count AS flowers,
  a.Size AS size,
  (SELECT p.Image_source FROM Arrangement_Picture p
    WHERE p.Arrangement_ID = a.Arrangement_ID ORDER BY p.Is_Primary DESC, p.Picture_ID LIMIT 1) AS image,
  ARRAY(SELECT c.Category_Name FROM Product_Category pc
    JOIN Category c ON c.Category_ID = pc.Category_ID
    WHERE pc.Arrangement_ID = a.Arrangement_ID ORDER BY c.Category_ID) AS categories`

const lookup = ({ table, id, name, slug, link }) => `
  SELECT t.${id} AS id, t.${name} AS name, ${slug} AS slug,
    (SELECT count(*)::int FROM ${link} l WHERE l.${id} = t.${id}) AS uses
  FROM ${table} t ORDER BY t.${id}`

export const OPTION_QUERIES = {
  categories: lookup({ table: 'Category', id: 'Category_ID', name: 'Category_Name', slug: 'slugify(t.Category_Name)', link: 'Product_Category' }),
  occasions: lookup({ table: 'Occasion', id: 'Occasion_ID', name: 'Occasion_Name', slug: 't.Slug', link: 'Product_Occasion' }),
  flowerTypes: lookup({ table: 'Flower_type', id: 'Flower_ID', name: 'Flower_Name', slug: 'slugify(t.Flower_Name)', link: 'Arrangement_flowers' }),
  colors: lookup({ table: 'Color', id: 'Color_ID', name: 'Color_Name', slug: 'slugify(t.Color_Name)', link: 'Arrangement_Color' }),
}

// The staff "Filter options" page edits these four lists.
export const OPTION_TABLES = {
  categories: { table: 'Category', id: 'Category_ID', name: 'Category_Name', label: 'category' },
  occasions: { table: 'Occasion', id: 'Occasion_ID', name: 'Occasion_Name', label: 'occasion' },
  'flower-types': { table: 'Flower_type', id: 'Flower_ID', name: 'Flower_Name', label: 'flower type' },
  colors: { table: 'Color', id: 'Color_ID', name: 'Color_Name', label: 'color' },
}
