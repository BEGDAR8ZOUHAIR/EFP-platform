import { Router } from 'express'
import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import { list, get, create, update, remove } from '../db/index.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { UPLOAD_DIR } from '../config.js'

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.resolve(UPLOAD_DIR)
      fs.mkdirSync(dir, { recursive: true })
      cb(null, dir)
    },
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-z0-9._-]/gi, '_')}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
})

function crud(kind, writeRoles = ['admin'], deleteRoles = ['admin']) {
  const router = Router()
  router.get('/', requireAuth, async (req, res) => {
    try { res.json(await list(kind)) } catch (err) { res.status(500).json({ error: err.message }) }
  })
  router.get('/:id', requireAuth, async (req, res) => {
    const item = await get(kind, req.params.id)
    if (!item) return res.status(404).json({ error: 'Not found' })
    res.json(item)
  })
  router.post('/', requireAuth, requireRole(...writeRoles), async (req, res) => {
    try { res.status(201).json(await create(kind, req.body || {})) } catch (err) { res.status(500).json({ error: err.message }) }
  })
  router.put('/:id', requireAuth, requireRole(...writeRoles), async (req, res) => {
    try {
      const item = await update(kind, req.params.id, req.body || {})
      if (!item) return res.status(404).json({ error: 'Not found' })
      res.json(item)
    } catch (err) { res.status(500).json({ error: err.message }) }
  })
  router.patch('/:id', requireAuth, requireRole(...writeRoles), async (req, res) => {
    try {
      const item = await update(kind, req.params.id, req.body || {})
      if (!item) return res.status(404).json({ error: 'Not found' })
      res.json(item)
    } catch (err) { res.status(500).json({ error: err.message }) }
  })
  router.delete('/:id', requireAuth, requireRole(...deleteRoles), async (req, res) => {
    await remove(kind, req.params.id)
    res.status(204).end()
  })
  return router
}

const router = Router()

router.use('/students', crud('students', ['admin', 'teacher']))
router.use('/teachers', crud('teachers', ['admin']))
router.use('/classes', crud('classes', ['admin']))
router.use('/subjects', crud('subjects', ['admin']))
router.use('/announcements', crud('announcements', ['admin']))
router.use('/applications', crud('applications', ['admin']))
router.use('/assignments', crud('assignments', ['admin', 'teacher']))
router.use('/activities', crud('activities', ['admin']))
router.use('/tracking', crud('tracking', ['admin', 'teacher'], ['admin', 'teacher']))

// Messages -----------------------------------------------------------------
router.get('/messages', requireAuth, async (req, res) => res.json(await list('messages')))
router.post('/messages', requireAuth, async (req, res) => {
  const item = await create('messages', {
    ...req.body,
    from: req.body?.from || req.user.name,
    senderId: req.user.id,
    time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    unread: true,
  })
  res.status(201).json(item)
})
router.patch('/messages/:id', requireAuth, async (req, res) => {
  const item = await update('messages', req.params.id, req.body || {})
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})

// Notifications -------------------------------------------------------------
router.get('/notifications', requireAuth, async (req, res) => {
  const all = await list('notifications')
  res.json(all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
})
router.patch('/notifications/:id', requireAuth, async (req, res) => {
  const item = await update('notifications', req.params.id, req.body || {})
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})
router.post('/notifications/read-all', requireAuth, async (req, res) => {
  const all = await list('notifications')
  await Promise.all(all.map((n) => update('notifications', n.id, { read: true })))
  res.json({ ok: true })
})

// Documents -----------------------------------------------------------------
router.get('/documents', requireAuth, async (req, res) => {
  let docs = await list('documents')
  if (req.user.role === 'parent' || req.user.role === 'student') {
    docs = docs.filter((d) => d.studentId === 'STU-1042')
  }
  res.json(docs)
})
router.post('/documents', requireAuth, requireRole('admin', 'teacher'), upload.single('file'), async (req, res) => {
  const item = await create('documents', {
    student: req.body.student || 'Unknown',
    studentId: req.body.studentId || '',
    name: req.file?.originalname || req.body.name || 'document',
    type: req.body.type || 'Other',
    size: req.file?.size || 0,
    uploaded: new Date().toISOString().slice(0, 10),
    url: req.file ? `/uploads/${req.file.filename}` : null,
  })
  res.status(201).json(item)
})
router.delete('/documents/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const doc = await get('documents', req.params.id)
  if (doc?.url) {
    const file = path.resolve('.' + doc.url)
    if (fs.existsSync(file)) fs.unlinkSync(file)
  }
  await remove('documents', req.params.id)
  res.status(204).end()
})

// School settings -----------------------------------------------------------
router.get('/settings', requireAuth, async (req, res) => {
  res.json((await get('settings', 'school')) || {})
})
router.put('/settings', requireAuth, requireRole('admin'), async (req, res) => {
  res.json(await update('settings', 'school', req.body || {}))
})

export default router
