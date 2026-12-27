import { createHmac } from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from './db.js'
import { HttpError } from './util.js'

const COOKIE = 'sm_session'
const SHORT_SECONDS = 8 * 60 * 60 // without "Remember me": at most 8 hours, and gone when the browser closes
const REMEMBER_SECONDS = 30 * 24 * 60 * 60 // with "Remember me": 30 days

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

// Changes whenever the password does, so changing a password signs out every earlier session.
export const passwordStamp = (hash) => createHmac('sha256', jwtSecret()).update(hash).digest('base64url').slice(0, 22)

/** `user` needs id, role and hash (the stored password hash). */
export function startSession(res, user, remember = false) {
  const seconds = remember ? REMEMBER_SECONDS : SHORT_SECONDS
  const token = jwt.sign({ role: user.role, pw: passwordStamp(user.hash), remember }, jwtSecret(), {
    subject: String(user.id),
    expiresIn: seconds,
  })
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    // Without maxAge the browser drops the cookie when it closes.
    ...(remember && { maxAge: seconds * 1000 }),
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
    return { id: Number(payload.sub), role: payload.role, pw: payload.pw, remember: payload.remember === true }
  } catch {
    return null
  }
}

/**
 * The account behind the cookie, or null. It is looked up on every request, so an archived account,
 * a changed role or a changed password takes effect at once.
 */
export async function sessionUser(req) {
  const session = currentUser(req)
  if (!session) return null
  const { rows } = await query(
    'SELECT Role AS role, Email AS email, Password_Hash AS hash FROM Users_table WHERE User_ID = $1 AND Archived_At IS NULL',
    [session.id],
  )
  const user = rows[0]
  if (!user || session.pw !== passwordStamp(user.hash)) return null
  return { id: session.id, role: user.role, email: user.email, remember: session.remember }
}

/** Staff only. */
export async function requireStaff(req, _res, next) {
  const user = await sessionUser(req)
  if (!user) return next(new HttpError(401, 'Please log in.'))
  req.user = user
  next()
}

/** Admins only. Use after requireStaff. */
export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'Only an admin can do that.'))
  next()
}
