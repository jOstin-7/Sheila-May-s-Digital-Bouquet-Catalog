import { startActivityCleanup } from './activity.js'
import { createApp } from './app.js'
import { pool } from './db.js'

const port = Number(process.env.PORT) || 3001
const server = createApp().listen(port, () => console.log(`API listening on http://localhost:${port}`))

startActivityCleanup()

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => pool.end().then(() => process.exit(0))))
}
