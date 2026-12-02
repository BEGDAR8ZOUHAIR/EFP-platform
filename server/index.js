import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import path from 'node:path'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { PORT, UPLOAD_DIR, JWT_SECRET } from './config.js'
import { initDb, create } from './db/index.js'
import { seedIfEmpty } from './seed.js'
import authRoutes from './routes/auth.js'
import coreRoutes from './routes/core.js'
import academicRoutes from './routes/academic.js'
import financeRoutes from './routes/finance.js'
import reportRoutes from './routes/reports.js'
import adminRoutes from './routes/admin.js'

const app = express()

app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(cors({ origin: process.env.CLIENT_URL || true, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.resolve(UPLOAD_DIR)))
app.use(express.static(path.resolve('public')))
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }))

app.use('/api', (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !req.path.startsWith('/auth/')) {
    let user = 'System'
    let role = 'system'
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : req.query.token
    try {
      const payload = jwt.verify(token, JWT_SECRET)
      user = payload.email || payload.id
      role = payload.role
    } catch { /* unauthenticated request will be rejected by route guards */ }
    create('auditLogs', {
      id: `LOG-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      action: `${req.method} ${req.path}`,
      user, role, entity: req.params?.id || '',
      time: new Date().toISOString(),
      ip: req.ip || '',
    }).catch(() => {})
  }
  next()
})

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'ecole-platform-api', time: new Date().toISOString() }))
app.use('/api/auth', authRoutes)
app.use('/api', coreRoutes)
app.use('/api', academicRoutes)
app.use('/api', financeRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api', adminRoutes)

app.use((req, res) => res.status(404).json({ error: `Route ${req.method} ${req.path} not found` }))
app.use((err, req, res, next) => {
  console.error('[api]', err)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

try {
  await initDb()
} catch (err) {
  console.error(`[db] Could not connect (${process.env.MONGODB_URI ? 'MongoDB' : process.env.DATABASE_URL ? 'PostgreSQL' : 'SQLite'}): ${err.message}`)
  if (process.env.MONGODB_URI) console.error('[db] Start MongoDB with: docker compose up -d  (or fix MONGODB_URI in .env)')
  process.exit(1)
}
const seeded = await seedIfEmpty()
if (seeded) console.log(`[seed] ${seeded} demo records ready`)

app.listen(PORT, () => {
  console.log(`[api] http://localhost:${PORT}`)
  console.log('[demo] admin@ecole-privee.ma / demo1234')
})
