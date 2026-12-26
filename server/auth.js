import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from './db.js'
import { HttpError } from './util.js'

const COOKIE = 'sm_session'
const MAX_AGE_MS = 8 * 60 * 60 * 1000 // staff stay logged in for 8 hours

export function jwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET is missing or too short. Set a random value of at least 32 characters in .env.')
  }
  return secret
}

export const hashPassword = (password) => bcrypt.hash(password, 12)
export const checkPassword = (password, hash) => bcrypt.compare(password, hash)

function readCookie(req, name) {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim())
  }
  return null
}

export function startSession(res, user) {
  const token = jwt.sign({ role: user.role }, jwtSecret(), { subject: String(user.id), expiresIn: '8h' })
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE_MS,
    path: '/',
  })
}

export const endSession = (res) => res.clearCookie(COOKIE, { path: '/' })

/** The logged-in staff member from the cookie, or null. */
export function currentUser(req) {
  const token = readCookie(req, COOKIE)
  if (!token) return null
  try {
    const payload = jwt.verify(token, jwtSecret())
    return { id: Number(payload.sub), role: payload.role }
  } catch {
    return null
  }
}

/** Staff only. The account is looked up on every request, so a deleted or changed account takes effect at once. */
export async function requireStaff(req, _res, next) {
  const user = currentUser(req)
  if (!user) return next(new HttpError(401, 'Please log in.'))
  const { rows } = await query('SELECT Role AS role, Email AS email FROM Users_table WHERE User_ID = $1 AND Archived_At IS NULL', [user.id])
  if (!rows[0]) return next(new HttpError(401, 'Please log in.'))
  req.user = { id: user.id, role: rows[0].role, email: rows[0].email }
  next()
}

/** Admins only. Use after requireStaff. */
export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'Only an admin can do that.'))
  next()
}
