import jwt from 'jsonwebtoken'
import { db } from './db.js'

const SECRET = process.env.JWT_SECRET

export const createToken = (user) => jwt.sign({ id: user.id }, SECRET, { expiresIn: '8h' })

export function requireAuth(req, res, next) {
  const token = req.headers.authorization.replace(/^Bearer /, '')
  const { id } = jwt.verify(token, SECRET)
  req.user = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(id)
  next()
}

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึง' })
