import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { list, get, create, update, remove, listUsers, findUserByEmail, createUser, updateUser, deleteUser } from '../db/index.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

function safeUser(u) {
  const { password_hash, _id, ...rest } = u
  return rest
}

// User management ------------------------------------------------------------
router.get('/users', requireAuth, requireRole('admin'), async (req, res) => {
  res.json((await listUsers()).map(safeUser))
})

router.post('/users', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, email, password, role = 'parent' } = req.body || {}
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' })
  if (await findUserByEmail(email)) return res.status(409).json({ error: 'Email already in use' })
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  const colors = { admin: 'bg-brand-600', teacher: 'bg-emerald-600', student: 'bg-amber-500', parent: 'bg-rose-500' }
  const user = await createUser({ name, email, password_hash: bcrypt.hashSync(password, 10), role, initials, color: colors[role] || 'bg-slate-500' })
  res.status(201).json(safeUser(user))
})

router.put('/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const patch = { ...req.body }
  delete patch.password_hash
  delete patch.id
  if (patch.password) {
    patch.password_hash = bcrypt.hashSync(patch.password, 10)
    delete patch.password
  }
  const user = await updateUser(req.params.id, patch)
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(safeUser(user))
})

router.delete('/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account' })
  await deleteUser(req.params.id)
  res.status(204).end()
})

// School calendar ------------------------------------------------------------
router.get('/events', requireAuth, async (req, res) => {
  let items = await list('events')
  if (req.query.from) items = items.filter((e) => e.date >= req.query.from)
  res.json(items.sort((a, b) => a.date.localeCompare(b.date)))
})
router.post('/events', requireAuth, requireRole('admin'), async (req, res) => {
  res.status(201).json(await create('events', req.body || {}))
})
router.put('/events/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const item = await update('events', req.params.id, req.body || {})
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})
router.delete('/events/:id', requireAuth, requireRole('admin'), async (req, res) => {
  await remove('events', req.params.id)
  res.status(204).end()
})

// Audit log ------------------------------------------------------------------
router.get('/audit-logs', requireAuth, requireRole('admin'), async (req, res) => {
  const items = await list('auditLogs')
  res.json(items.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 200))
})

// Global search --------------------------------------------------------------
router.get('/search', requireAuth, async (req, res) => {
  const q = String(req.query.q || '').toLowerCase()
  if (!q || q.length < 2) return res.json({ students: [], teachers: [], classes: [], invoices: [] })
  const [students, teachers, classes, invoices] = await Promise.all([
    list('students'), list('teachers'), list('classes'), list('invoices'),
  ])
  const match = (item) => Object.values(item).some((v) => typeof v === 'string' && v.toLowerCase().includes(q))
  res.json({
    students: students.filter(match).slice(0, 6).map((s) => ({ id: s.id, label: s.name, sub: s.class })),
    teachers: teachers.filter(match).slice(0, 6).map((t) => ({ id: t.id, label: t.name, sub: t.subject })),
    classes: classes.filter(match).slice(0, 6).map((c) => ({ id: c.id, label: c.name, sub: c.room })),
    invoices: invoices.filter(match).slice(0, 6).map((i) => ({ id: i.id, label: i.student, sub: `${i.amount} MAD · ${i.status}` })),
  })
})

// Notification preferences ---------------------------------------------------
router.put('/settings/preferences', requireAuth, async (req, res) => {
  const current = await get('settings', 'school')
  const item = await update('settings', 'school', { notificationPrefs: { ...(current?.notificationPrefs || {}), ...req.body } })
  res.json(item)
})

export default router
