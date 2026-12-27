import { Router } from 'express'
import { hashPassword, requireAdmin, startSession } from './auth.js'
import { query } from './db.js'
import { HttpError, intId } from './util.js'

// Staff accounts. Only an admin can reach these routes.
export const accountRoutes = Router()
accountRoutes.use(requireAdmin)

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function parseAccount(body, { passwordRequired }) {
  const email = String(body?.email ?? '').trim().toLowerCase()
  const role = String(body?.role ?? '')
  const password = String(body?.password ?? '')
  if (!EMAIL.test(email) || email.length > 150) throw new HttpError(400, 'Give a valid email address.')
  if (!['admin', 'staff'].includes(role)) throw new HttpError(400, 'The role must be admin or staff.')
  if (passwordRequired || password) {
    if (password.length < 10) throw new HttpError(400, 'The password must be at least 10 characters.')
    if (password.length > 72) throw new HttpError(400, 'The password can be at most 72 characters.')
  }
  return { email, role, password }
}

const taken = (err) => {
  if (err.code === '23505') throw new HttpError(409, 'An account with that email already exists. It may be in the Archive.')
  throw err
}

accountRoutes.get('/', async (req, res) => {
  const { rows } = await query(
    `SELECT User_ID AS id, Email AS email, Role AS role, (User_ID = $1) AS "isYou"
     FROM Users_table WHERE Archived_At IS NULL ORDER BY (Role = 'admin') DESC, Email`,
    [req.user.id],
  )
  res.json(rows)
})

accountRoutes.post('/', async (req, res) => {
  const a = parseAccount(req.body, { passwordRequired: true })
  const hash = await hashPassword(a.password)
  const { rows } = await query(
    'INSERT INTO Users_table (Email, Password_Hash, Role) VALUES ($1, $2, $3) RETURNING User_ID AS id',
    [a.email, hash, a.role],
  ).catch(taken)
  res.status(201).json({ id: rows[0].id })
})

accountRoutes.put('/:id', async (req, res) => {
  const id = intId(req.params.id)
  const a = parseAccount(req.body, { passwordRequired: false })
  // Admins cannot change their own role, so there is always at least one admin.
  if (id === req.user.id && a.role !== req.user.role) throw new HttpError(400, 'You cannot change your own role.')
  const hash = a.password ? await hashPassword(a.password) : null
  const { rowCount } = await query(
    `UPDATE Users_table SET Email = $2, Role = $3, Password_Hash = COALESCE($4, Password_Hash) WHERE User_ID = $1 AND Archived_At IS NULL`,
    [id, a.email, a.role, hash],
  ).catch(taken)
  if (!rowCount) throw new HttpError(404, 'Account not found.')
  // Changing your own password keeps this device signed in; every other one is signed out.
  if (hash && id === req.user.id) startSession(res, { id, role: a.role, hash }, req.user.remember)
  res.status(204).end()
})

accountRoutes.delete('/:id', async (req, res) => {
  const id = intId(req.params.id)
  if (id === req.user.id) throw new HttpError(400, 'You cannot archive your own account.')
  const { rowCount } = await query('UPDATE Users_table SET Archived_At = now() WHERE User_ID = $1 AND Archived_At IS NULL', [id])
  if (!rowCount) throw new HttpError(404, 'Account not found.')
  res.status(204).end()
})
