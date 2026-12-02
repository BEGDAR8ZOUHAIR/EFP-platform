import jwt from 'jsonwebtoken'
import { JWT_SECRET, JWT_EXPIRES } from '../config.js'
import { findUserById } from '../db/index.js'

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES })
}

export function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    initials: user.initials,
    color: user.color,
  }
}

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : (req.query.token || null)
    if (!token) return res.status(401).json({ error: 'Authentication required' })
    const payload = jwt.verify(token, JWT_SECRET)
    const user = await findUserById(payload.id)
    if (!user) return res.status(401).json({ error: 'User no longer exists' })
    req.user = publicUser(user)
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' })
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'You do not have permission for this action' })
    next()
  }
}
