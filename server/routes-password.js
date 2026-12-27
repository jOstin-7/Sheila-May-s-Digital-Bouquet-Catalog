import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { logActivity } from './activity.js'
import { hashPassword, jwtSecret, passwordStamp } from './auth.js'
import { query } from './db.js'
import { mailReady, sendResetLink } from './mail.js'
import { HttpError, rateLimit } from './util.js'

// "Forgot password": a signed link is emailed to a staff account. Nothing extra is stored. The link
// carries a stamp of the current password, so it stops working once the password changes.
const MINUTES = 10
const MIN_WAIT_MS = 2500 // the reply takes this long whether or not the account exists

// A different key from the one for logins, so a reset link can never be used to sign in.
const resetKey = () => `${jwtSecret()}:password-reset`

// The address used in the email. It comes from settings, never from the request, which a stranger controls.
function siteUrl() {
  const { APP_URL, VERCEL, VERCEL_PROJECT_PRODUCTION_URL, NODE_ENV } = process.env
  if (APP_URL) return APP_URL.replace(/\/+$/, '')
  if (VERCEL_PROJECT_PRODUCTION_URL) return `https://${VERCEL_PROJECT_PRODUCTION_URL}`
  return VERCEL || NODE_ENV === 'production' ? null : 'http://localhost:5173'
}

const USER = 'SELECT User_ID AS id, Email AS email, Password_Hash AS hash FROM Users_table WHERE Archived_At IS NULL'
const emailOf = (req) => String(req.body?.email ?? '').trim().toLowerCase()
const limit = (windowMs, max, key) =>
  rateLimit({ windowMs, max, key, message: 'Too many attempts. Please wait a few minutes and try again.' })

export const passwordRoutes = Router()

passwordRoutes.post('/forgot', limit(15 * 60_000, 10), limit(15 * 60_000, 3, emailOf), async (req, res) => {
  const site = siteUrl()
  if (!mailReady() || !site) throw new HttpError(503, 'Password reset by email is not set up yet. Ask an admin to set your password.')
  const wait = new Promise((done) => setTimeout(done, MIN_WAIT_MS))
  const user = (await query(`${USER} AND Email = $1`, [emailOf(req)])).rows[0]
  if (user) {
    const token = jwt.sign({ pw: passwordStamp(user.hash) }, resetKey(), { subject: String(user.id), expiresIn: MINUTES * 60 })
    // After the # the token is never sent to a server, so it stays out of access logs.
    // A failure is only logged: a different reply here would show which emails have accounts.
    await sendResetLink(user.email, `${site}/admin/forgot#${token}`, MINUTES).catch((err) =>
      console.error('Could not send the reset email:', err.message),
    )
  }
  await wait
  res.status(204).end()
})

passwordRoutes.post('/reset', limit(15 * 60_000, 15), async (req, res) => {
  const password = String(req.body?.password ?? '')
  if (password.length < 10) throw new HttpError(400, 'The password must be at least 10 characters.')
  if (password.length > 72) throw new HttpError(400, 'The password can be at most 72 characters.')
  const expired = new HttpError(400, 'This reset link has expired or was already used. Ask for a new one.')

  let payload
  try {
    payload = jwt.verify(String(req.body?.token ?? ''), resetKey())
  } catch {
    throw expired
  }
  const user = (await query(`${USER} AND User_ID = $1`, [Number(payload.sub)])).rows[0]
  if (!user || payload.pw !== passwordStamp(user.hash)) throw expired

  // Matching on the old password means the link works once, even if it is sent twice at the same moment.
  // A new password also signs the account out everywhere (see startSession).
  const { rowCount } = await query('UPDATE Users_table SET Password_Hash = $3 WHERE User_ID = $1 AND Password_Hash = $2', [
    user.id,
    user.hash,
    await hashPassword(password),
  ])
  if (!rowCount) throw expired
  await logActivity({ userId: user.id, email: user.email, action: 'Reset password', details: 'With an emailed link' })
  res.status(204).end()
})
