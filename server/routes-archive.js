import { Router } from 'express'
import { requireAdmin } from './auth.js'
import { query, withTransaction } from './db.js'
import { removeUploadedFile } from './uploads.js'
import { HttpError, intId } from './util.js'

// Archived records. All staff can look; only an admin can restore or delete for good.
export const archiveRoutes = Router()

// Table names and SQL come from this list only, never from the request.
export const TYPES = {
  arrangement: { label: 'Arrangement', table: 'Flower_Arrangement', id: 'Arrangement_ID', name: 't.Arrangement_Name',
    image: '(SELECT p.Image_source FROM Arrangement_Picture p WHERE p.Arrangement_ID = t.Arrangement_ID AND p.Archived_At IS NULL ORDER BY p.Is_Primary DESC, p.Picture_ID LIMIT 1)',
    files: 'SELECT Image_source AS src FROM Arrangement_Picture WHERE Arrangement_ID = $1' },
  'arrangement-photo': { label: 'Arrangement photo', table: 'Arrangement_Picture', id: 'Picture_ID',
    name: '(SELECT a.Arrangement_Name FROM Flower_Arrangement a WHERE a.Arrangement_ID = t.Arrangement_ID)',
    image: 't.Image_source', files: 'SELECT Image_source AS src FROM Arrangement_Picture WHERE Picture_ID = $1' },
  'flower-photo': { label: 'Flower photo', table: 'Flower_Picture', id: 'Picture_ID',
    name: '(SELECT f.Flower_Name FROM Flower_type f WHERE f.Flower_ID = t.Flower_ID)',
    image: 't.Image_source', files: 'SELECT Image_source AS src FROM Flower_Picture WHERE Picture_ID = $1' },
  category: { label: 'Category', table: 'Category', id: 'Category_ID', name: 't.Category_Name' },
  occasion: { label: 'Occasion', table: 'Occasion', id: 'Occasion_ID', name: 't.Occasion_Name' },
  'flower-type': { label: 'Flower type', table: 'Flower_type', id: 'Flower_ID', name: 't.Flower_Name',
    files: 'SELECT Image_source AS src FROM Flower_Picture WHERE Flower_ID = $1' },
  color: { label: 'Color', table: 'Color', id: 'Color_ID', name: 't.Color_Name' },
  'flower-count': { label: 'Flower count', table: 'Stem_Count', id: 'Stem_Count_ID', name: 't.Stem_Count_Name' },
  seasonal: { label: 'Seasonal section', table: 'Seasonal_Section', id: 'Section_ID', name: 't.Title' },
  account: { label: 'Account', table: 'Users_table', id: 'User_ID', name: 't.Email', adminOnly: true },
}

archiveRoutes.get('/', async (req, res) => {
  const visible = Object.entries(TYPES).filter(([, t]) => !t.adminOnly || req.user.role === 'admin')
  const sql = visible
    .map(([type, t]) => `SELECT '${type}' AS type, '${t.label}' AS label, t.${t.id} AS id, ${t.name} AS name,
      ${t.image ?? 'NULL'}::text AS image, t.Archived_At AS "archivedAt" FROM ${t.table} t WHERE t.Archived_At IS NOT NULL`)
    .join(' UNION ALL ')
  const { rows } = await query(`${sql} ORDER BY "archivedAt" DESC`)
  res.json(rows)
})

function target(params) {
  if (!Object.hasOwn(TYPES, params.type)) throw new HttpError(404, 'Unknown archive type.')
  return [TYPES[params.type], intId(params.id)]
}

archiveRoutes.post('/:type/:id/restore', requireAdmin, async (req, res) => {
  const [t, id] = target(req.params)
  await withTransaction(async (client) => {
    const { rowCount } = await client.query(`UPDATE ${t.table} SET Archived_At = NULL WHERE ${t.id} = $1 AND Archived_At IS NOT NULL`, [id])
    if (!rowCount) throw new HttpError(404, 'Not found in the Archive.')
    // A restored photo becomes the main one if the arrangement has none.
    if (req.params.type === 'arrangement-photo') {
      await client.query(
        `UPDATE Arrangement_Picture p SET Is_Primary = TRUE WHERE p.Picture_ID = $1 AND NOT EXISTS
           (SELECT 1 FROM Arrangement_Picture o WHERE o.Arrangement_ID = p.Arrangement_ID AND o.Is_Primary)`,
        [id],
      )
    }
  })
  res.status(204).end()
})

archiveRoutes.delete('/:type/:id', requireAdmin, async (req, res) => {
  const [t, id] = target(req.params)
  // Note the photo files first, because the database removes their rows along with the record.
  const files = t.files ? (await query(t.files, [id])).rows : []
  const { rowCount } = await query(`DELETE FROM ${t.table} WHERE ${t.id} = $1 AND Archived_At IS NOT NULL`, [id])
  if (!rowCount) throw new HttpError(404, 'Not found in the Archive.')
  files.forEach((r) => removeUploadedFile(r.src))
  res.status(204).end()
})
