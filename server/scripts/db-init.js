// Creates the tables and the starting filter options. Safe to run again.
import fs from 'node:fs'
import { pool } from '../db.js'

try {
  for (const file of ['schema.sql', 'seed.sql']) {
    await pool.query(fs.readFileSync(new URL(`../../db/${file}`, import.meta.url), 'utf8'))
    console.log(`Ran db/${file}`)
  }
} catch (err) {
  console.error('Database setup failed:', err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
