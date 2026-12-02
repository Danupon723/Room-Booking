import jwt from 'jsonwebtoken'
import { db } from './db.js'

const SECRET = process.env.JWT_SECRET
if (!SECRET) throw new Error('JWT_SECRET is not set (see .env)')

export const createToken = (user) => jwt.sign({ id: user.id }, SECRET, { expiresIn: '8h' })

// ตรวจ token แล้วอ่าน role ล่าสุดจากฐานข้อมูล (ไม่เชื่อ role ที่หน้าบ้านส่งมา)
export function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer /, '')
    const { id } = jwt.verify(token, SECRET, { algorithms: ['HS256'] })
    req.user = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(id)
    if (!req.user) throw new Error('user not found')
    next()
  } catch {
    res.status(401).json({ message: 'กรุณาเข้าสู่ระบบใหม่' })
  }
}

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึง' })
