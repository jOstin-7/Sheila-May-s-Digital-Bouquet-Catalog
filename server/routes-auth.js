import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { query } from './db.js'
import { checkPassword, currentUser, endSession, startSession } from './auth.js'
import { logActivity } from './activity.js'
import { HttpError, rateLimit } from './util.js'

export const authRoutes = Router()

// A throwaway hash so a wrong email takes as long to reject as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

authRoutes.post(
  '/login',
  rateLimit({
    windowMs: 15 * 60_000,
    max: 10,
    key: (req) => `${req.ip}|${String(req.body?.email ?? '').toLowerCase()}`,
    message: 'Too many login attempts. Please wait a few minutes and try again.',
  }),
  async (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const password = String(req.body?.password ?? '')
    const { rows } = await query(
      'SELECT User_ID AS id, Email AS email, Password_Hash AS hash, Role AS role FROM Users_table WHERE Email = $1 AND Archived_At IS NULL',
      [email],
    )
    const user = rows[0]
    const ok = await checkPassword(password, user?.hash ?? DUMMY_HASH)
    if (!user || !ok) {
      await logActivity({ userId: user?.id, email, action: 'Failed login', details: 'Wrong email or password' })
      throw new HttpError(401, 'Wrong email or password.')
    }
    startSession(res, user)
    await logActivity({ userId: user.id, email: user.email, action: 'Logged in' })
    res.json({ id: user.id, email: user.email, role: user.role })
  },
)

authRoutes.post('/logout', async (req, res) => {
  const session = currentUser(req)
  if (session) {
    const { rows } = await query('SELECT Email AS email FROM Users_table WHERE User_ID = $1', [session.id])
    if (rows[0]) await logActivity({ userId: session.id, email: rows[0].email, action: 'Logged out' })
  }
  endSession(res)
  res.status(204).end()
})

authRoutes.get('/me', async (req, res) => {
  const session = currentUser(req)
  if (!session) throw new HttpError(401, 'Not logged in.')
  const { rows } = await query('SELECT User_ID AS id, Email AS email, Role AS role FROM Users_table WHERE User_ID = $1 AND Archived_At IS NULL', [session.id])
  if (!rows[0]) {
    endSession(res)
    throw new HttpError(401, 'Not logged in.')
  }
  res.json(rows[0])
})
