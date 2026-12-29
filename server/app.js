import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import { jwtSecret } from './auth.js'
import { UPLOAD_DIR } from './uploads.js'
import { adminRoutes } from './routes-admin.js'
import { authRoutes } from './routes-auth.js'
import { passwordRoutes } from './routes-password.js'
import { publicRoutes } from './routes-public.js'
import { HttpError } from './util.js'

export function createApp() {
  jwtSecret() // fail at start-up, not at the first login, when the secret is missing
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', process.env.TRUST_PROXY === 'true')
  app.use((_req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' })
    next()
  })
  app.use(express.json({ limit: '100kb' }))

  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', immutable: true, index: false, fallthrough: false }))
  app.use('/api/auth', passwordRoutes)
  app.use('/api/auth', authRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api', publicRoutes)
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found.')))

  // In production the same server also serves the built site.
  const dist = path.resolve('dist')
  if (fs.existsSync(dist)) {
    app.use(express.static(dist))
    app.get('/{*splat}', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
  }

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && 'body' in err) err = new HttpError(400, 'Invalid request.')
    if (err.name === 'MulterError') err = new HttpError(400, err.code === 'LIMIT_FILE_SIZE' ? 'Each photo must be under 8 MB.' : 'Too many photos at once (up to 10).')
    if (err.code === '23503') err = new HttpError(400, 'One of the chosen options no longer exists.')
    const status = err.status ?? 500
    if (status === 500) console.error(err)
    res.status(status).json({ error: status === 500 ? 'Something went wrong on the server.' : err.message })
  })
  return app
}
