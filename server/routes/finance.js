import { Router } from 'express'
import { list, get, create, update, remove, countRecords } from '../db/index.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.get('/invoices', requireAuth, async (req, res) => {
  let items = await list('invoices')
  if (req.query.status) items = items.filter((i) => i.status === req.query.status)
  if (req.user.role === 'parent' || req.user.role === 'student') {
    items = items.filter((i) => ['STU-1042', 'Youssef Alami'].includes(i.studentId || i.student))
  }
  res.json(items)
})

router.get('/invoices/:id', requireAuth, async (req, res) => {
  const item = await get('invoices', req.params.id)
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})

router.post('/invoices', requireAuth, requireRole('admin'), async (req, res) => {
  res.status(201).json(await create('invoices', { status: 'Pending', ...req.body }))
})

router.put('/invoices/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const item = await update('invoices', req.params.id, req.body || {})
  if (!item) return res.status(404).json({ error: 'Not found' })
  res.json(item)
})

router.delete('/invoices/:id', requireAuth, requireRole('admin'), async (req, res) => {
  await remove('invoices', req.params.id)
  res.status(204).end()
})

router.post('/invoices/:id/pay', requireAuth, async (req, res) => {
  const invoice = await get('invoices', req.params.id)
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' })
  const item = await update('invoices', req.params.id, {
    status: 'Paid',
    paid: new Date().toISOString().slice(0, 10),
    method: req.body?.method || 'Card',
  })
  await create('notifications', {
    title: `Payment received — ${invoice.id}`,
    body: `${invoice.amount} MAD paid by ${invoice.student}.`,
    type: 'payment',
    read: false,
    createdAt: new Date().toISOString(),
  }, `NOT-${Date.now()}`)
  res.json(item)
})

router.post('/invoices/:id/remind', requireAuth, requireRole('admin'), async (req, res) => {
  const invoice = await get('invoices', req.params.id)
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' })
  await create('notifications', {
    title: `Payment reminder sent — ${invoice.id}`,
    body: `A reminder was sent to the parent of ${invoice.student}.`,
    type: 'payment',
    read: false,
    createdAt: new Date().toISOString(),
  }, `NOT-${Date.now()}`)
  const item = await update('invoices', req.params.id, { status: 'Pending', lastReminder: new Date().toISOString() })
  res.json(item)
})

router.get('/revenue', requireAuth, async (req, res) => res.json(await list('revenue')))

router.get('/analytics', requireAuth, async (req, res) => {
  const [students, invoices, attendance, grades, revenue] = await Promise.all([
    list('students'), list('invoices'), list('attendance'), list('grades'), list('revenue'),
  ])
  const paid = invoices.filter((i) => i.status === 'Paid')
  const overdue = invoices.filter((i) => i.status === 'Overdue')
  const present = attendance.filter((a) => a.status === 'present').length
  const totals = invoices.reduce((a, i) => a + Number(i.amount || 0), 0)
  const collected = paid.reduce((a, i) => a + Number(i.amount || 0), 0)
  const averages = grades.map((g) => Number(g.average || 0)).filter(Boolean)
  const levelCounts = students.reduce((acc, s) => ({ ...acc, [s.level]: (acc[s.level] || 0) + 1 }), {})
  res.json({
    students: students.length,
    attendanceRate: attendance.length ? Math.round((present / attendance.length) * 1000) / 10 : 0,
    collectionRate: totals ? Math.round((collected / totals) * 100) : 0,
    collected,
    outstanding: totals - collected,
    overdueCount: overdue.length,
    averageGrade: averages.length ? Math.round((averages.reduce((a, b) => a + b, 0) / averages.length) * 10) / 10 : 0,
    atRisk: students.filter((s) => s.status === 'At risk').length,
    byLevel: Object.entries(levelCounts).map(([name, value]) => ({ name, value })),
    revenue,
  })
})

export default router
