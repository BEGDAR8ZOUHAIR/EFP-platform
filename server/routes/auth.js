import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { findUserByEmail, createUser, updateUser } from '../db/index.js'
import { signToken, publicUser, requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' })
    const user = await findUserByEmail(String(email).trim())
    if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
      return res.status(401).json({ error: 'Incorrect email or password' })
    }
    const safe = publicUser(user)
    res.json({ token: signToken(user), user: safe })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'parent' } = req.body || {}
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' })
    if (await findUserByEmail(email)) return res.status(409).json({ error: 'An account with this email already exists' })
    if (!['admin', 'teacher', 'student', 'parent'].includes(role)) return res.status(400).json({ error: 'Invalid role' })
    const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    const colors = { admin: 'bg-brand-600', teacher: 'bg-emerald-600', student: 'bg-amber-500', parent: 'bg-rose-500' }
    const user = await createUser({
      name,
      email: String(email).trim(),
      password_hash: bcrypt.hashSync(String(password), 10),
      role,
      initials,
      color: colors[role],
    })
    const safe = publicUser(user)
    res.status(201).json({ token: signToken(user), user: safe })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }))

router.patch('/me', requireAuth, async (req, res) => {
  try {
    const allowed = ['name', 'initials', 'color']
    const patch = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)))
    const user = await updateUser(req.user.id, patch)
    res.json({ user: publicUser(user) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {}
    const user = await findUserByEmail(req.user.email)
    if (!bcrypt.compareSync(String(currentPassword || ''), user.password_hash)) {
      return res.status(400).json({ error: 'Current password is incorrect' })
    }
    if (!newPassword || String(newPassword).length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' })
    await updateUser(user.id, { password_hash: bcrypt.hashSync(String(newPassword), 10) })
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
