// Usage: npm run user:create -- owner@example.com "a long password" owner
// Creates a staff account, or resets the password and role if the email already exists.
import { hashPassword } from '../auth.js'
import { pool } from '../db.js'

const [emailArg, password, role = 'florist'] = process.argv.slice(2)
const email = (emailArg ?? '').trim().toLowerCase()

try {
  if (!email.includes('@') || email.length > 150) throw new Error('Give a valid email address.')
  if (!password || password.length < 10) throw new Error('The password must be at least 10 characters.')
  if (!['owner', 'florist'].includes(role)) throw new Error('The role must be owner or florist.')
  await pool.query(
    `INSERT INTO Users_table (Email, Password_Hash, Role) VALUES ($1, $2, $3)
     ON CONFLICT (Email) DO UPDATE SET Password_Hash = EXCLUDED.Password_Hash, Role = EXCLUDED.Role, Archived_At = NULL`,
    [email, await hashPassword(password), role],
  )
  console.log(`Saved ${role} account for ${email}`)
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
