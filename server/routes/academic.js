import { Router } from 'express'
import { list, get, create, update } from '../db/index.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

function filterParams(items, query, keys) {
  return items.filter((item) => keys.every((key) => !query[key] || String(item[key] || '').toLowerCase().includes(String(query[key]).toLowerCase())))
}

// Attendance ----------------------------------------------------------------
router.get('/attendance', requireAuth, async (req, res) => {
  const items = filterParams(await list('attendance'), req.query, ['class', 'date', 'studentId', 'status'])
  res.json(items)
})

router.post('/attendance/batch', requireAuth, requireRole('admin', 'teacher'), async (req, res) => {
  try {
    const records = Array.isArray(req.body?.records) ? req.body.records : []
    const saved = []
    for (const r of records) {
      const id = r.id || `ATT-${r.studentId}-${r.date}`
      saved.push(await create('attendance', { ...r, id, markedBy: req.user.name }, id))
    }
    await create('notifications', {
      title: `Attendance marked for ${records[0]?.class || 'a class'}`,
      body: `${records.length} students recorded by ${req.user.name}.`,
      type: 'attendance',
      read: false,
      createdAt: new Date().toISOString(),
    }, `NOT-${Date.now()}`)
    res.json({ saved: saved.length, records: saved })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Grades --------------------------------------------------------------------
router.get('/grades', requireAuth, async (req, res) => {
  res.json(filterParams(await list('grades'), req.query, ['class', 'term', 'student']))
})
router.post('/grades', requireAuth, requireRole('admin', 'teacher'), async (req, res) => {
  res.status(201).json(await create('grades', req.body || {}))
})
router.put('/grades/:id', requireAuth, requireRole('admin', 'teacher'), async (req, res) => {
  const item = await update('grades', req.params.id, req.body || {})
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})

// Exams ---------------------------------------------------------------------
router.get('/exams', requireAuth, async (req, res) => res.json(await list('exams')))
router.post('/exams', requireAuth, requireRole('admin', 'teacher'), async (req, res) => {
  res.status(201).json(await create('exams', req.body || {}))
})
router.put('/exams/:id', requireAuth, requireRole('admin', 'teacher'), async (req, res) => {
  const item = await update('exams', req.params.id, req.body || {})
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})
router.delete('/exams/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { remove } = await import('../db/index.js')
  await remove('exams', req.params.id)
  res.status(204).end()
})

// Timetable -----------------------------------------------------------------
router.get('/timetable', requireAuth, async (req, res) => {
  const all = await list('timetable')
  res.json(req.query.class ? all.filter((t) => t.class === req.query.class) : all)
})
router.put('/timetable/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const item = await update('timetable', req.params.id, req.body || {})
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})

export default router
