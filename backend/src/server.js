import express from 'express'
import { db } from './db.js'
import { hashPassword, verifyPassword } from './password.js'
import { createToken, requireAuth, requireRole } from './auth.js'

const app = express()
app.use(express.json())

// ---------- helpers ----------
const fail = (res, status, message) => res.status(status).json({ message })
const text = (value) => (typeof value === 'string' ? value.trim() : '')
const toId = (value) => (Number.isInteger(Number(value)) ? Number(value) : 0)
const today = () => new Date().toLocaleDateString('sv') // YYYY-MM-DD ตามเวลาเครื่อง
const isDate = (value) => {
  const date = new Date(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(date) && date.toISOString().startsWith(value)
}

function dateError(checkIn, checkOut) {
  if (!isDate(checkIn) || !isDate(checkOut)) return 'รูปแบบวันที่ไม่ถูกต้อง'
  if (checkOut <= checkIn) return 'วันเช็คเอาท์ต้องอยู่หลังวันเช็คอิน'
  if (checkIn < today()) return 'ไม่สามารถจองย้อนหลังได้'
}

// ห้องถูกจองซ้อนช่วงวันนี้หรือไม่ (ไม่นับการจองที่ยกเลิก/เสร็จสิ้น และการจอง exceptId)
const isRoomTaken = (roomId, checkIn, checkOut, exceptId = 0) =>
  !!db
    .prepare(
      `SELECT 1 FROM bookings
       WHERE room_id = ? AND id != ? AND status IN ('ยืนยันแล้ว', 'เช็คอินแล้ว')
         AND check_in < ? AND check_out > ?`
    )
    .get(roomId, exceptId, checkOut, checkIn)

const BOOKING_SELECT = `
  SELECT b.id, b.room_id AS roomId, r.number AS room, u.name AS guestName,
         b.check_in AS checkIn, b.check_out AS checkOut, b.status
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
  JOIN users u ON u.id = b.user_id`
const findBooking = (id) => db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(id)

// ---------- public ----------
app.post('/api/register', (req, res) => {
  const name = text(req.body?.name)
  const email = text(req.body?.email).toLowerCase()
  const password = req.body?.password
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== 'string' || password.length < 8) {
    return fail(res, 400, 'กรุณากรอกชื่อ อีเมล และรหัสผ่านอย่างน้อย 8 ตัวอักษร')
  }
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) return fail(res, 409, 'อีเมลนี้ถูกใช้แล้ว')

  // สมัครเองได้เฉพาะ guest เสมอ ไม่สนใจ role ที่ส่งมา
  db.prepare(`INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'guest')`).run(
    name,
    email,
    hashPassword(password)
  )
  res.status(201).json({ message: 'สมัครสมาชิกสำเร็จ' })
})

app.post('/api/login', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(text(req.body?.email))
  const password = String(req.body?.password ?? '')
  if (!user || !verifyPassword(password, user.password_hash)) {
    return fail(res, 401, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง')
  }
  res.json({ token: createToken(user), role: user.role, name: user.name })
})

// ---------- ต้อง login ----------
app.use('/api', requireAuth)

app.get('/api/rooms', (req, res) => {
  const where = req.user.role === 'guest' ? `WHERE status = 'ว่าง'` : ''
  res.json(db.prepare(`SELECT id, number, type, price, status FROM rooms ${where} ORDER BY number`).all())
})

// guest เห็นเฉพาะของตัวเอง staff/admin เห็นทั้งหมด
app.get('/api/bookings', (req, res) => {
  const rows =
    req.user.role === 'guest'
      ? db.prepare(`${BOOKING_SELECT} WHERE b.user_id = ? ORDER BY b.check_in DESC`).all(req.user.id)
      : db.prepare(`${BOOKING_SELECT} ORDER BY b.check_in DESC`).all()
  res.json(rows)
})

app.post('/api/bookings', requireRole('guest'), (req, res) => {
  const { roomId, checkIn, checkOut } = req.body ?? {}
  const error = dateError(checkIn, checkOut)
  if (error) return fail(res, 400, error)

  const room = db.prepare(`SELECT id FROM rooms WHERE id = ? AND status = 'ว่าง'`).get(toId(roomId))
  if (!room) return fail(res, 404, 'ไม่พบห้อง หรือห้องนี้ไม่เปิดให้จอง')
  if (isRoomTaken(room.id, checkIn, checkOut)) return fail(res, 409, 'ห้องนี้ถูกจองในช่วงวันดังกล่าวแล้ว')

  const { lastInsertRowid } = db
    .prepare('INSERT INTO bookings (user_id, room_id, check_in, check_out) VALUES (?, ?, ?, ?)')
    .run(req.user.id, room.id, checkIn, checkOut)
  res.status(201).json(findBooking(lastInsertRowid))
})

// สถานะที่เปลี่ยนต่อได้ตาม role
const nextStatus = {
  guest: { 'ยืนยันแล้ว': ['ยกเลิกแล้ว'] },
  staff: { 'ยืนยันแล้ว': ['เช็คอินแล้ว', 'ยกเลิกแล้ว'], 'เช็คอินแล้ว': ['เสร็จสิ้น'] },
}
nextStatus.admin = nextStatus.staff

// แก้วันที่ { checkIn, checkOut } หรือเปลี่ยนสถานะ { status }
app.put('/api/bookings/:id', (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(toId(req.params.id))
  if (!booking || (req.user.role === 'guest' && booking.user_id !== req.user.id)) {
    return fail(res, 404, 'ไม่พบการจอง')
  }

  const { checkIn, checkOut, status } = req.body ?? {}

  if (status !== undefined) {
    if (!nextStatus[req.user.role][booking.status]?.includes(status)) {
      return fail(res, 400, `ไม่สามารถเปลี่ยนสถานะจาก "${booking.status}" เป็น "${status}"`)
    }
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, booking.id)
  } else {
    if (booking.status !== 'ยืนยันแล้ว') return fail(res, 400, 'แก้ไขได้เฉพาะการจองที่ยืนยันแล้ว')
    const error = dateError(checkIn, checkOut)
    if (error) return fail(res, 400, error)
    if (isRoomTaken(booking.room_id, checkIn, checkOut, booking.id)) {
      return fail(res, 409, 'ห้องนี้ถูกจองในช่วงวันดังกล่าวแล้ว')
    }
    db.prepare('UPDATE bookings SET check_in = ?, check_out = ? WHERE id = ?').run(checkIn, checkOut, booking.id)
  }

  res.json(findBooking(booking.id))
})

app.get('/api/staff', requireRole('admin'), (req, res) => {
  res.json(
    db.prepare(`SELECT id, name, email, role FROM users WHERE role IN ('admin', 'staff') ORDER BY role, name`).all()
  )
})

// สรุปต่อห้อง: จำนวนการจอง คืน และรายได้ (ไม่นับที่ยกเลิก)
app.get('/api/reports', requireRole('admin'), (req, res) => {
  res.json(
    db
      .prepare(
        `SELECT r.number AS room, r.type,
                COUNT(b.id) AS bookings,
                COALESCE(SUM(CAST(julianday(b.check_out) - julianday(b.check_in) AS INTEGER)), 0) AS nights,
                COALESCE(SUM(CAST(julianday(b.check_out) - julianday(b.check_in) AS INTEGER) * r.price), 0) AS revenue
         FROM rooms r
         LEFT JOIN bookings b ON b.room_id = r.id AND b.status != 'ยกเลิกแล้ว'
         GROUP BY r.id
         ORDER BY r.number`
      )
      .all()
  )
})

// ---------- errors ----------
app.use('/api', (req, res) => fail(res, 404, 'ไม่พบ API นี้'))
app.use((err, req, res, next) => {
  if (err.expose) return fail(res, err.status, 'ข้อมูลที่ส่งมาไม่ถูกต้อง') // เช่น JSON ผิดรูปแบบ
  console.error(err)
  fail(res, 500, 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์')
})

const port = Number(process.env.PORT) || 3000
app.listen(port, '127.0.0.1', () => console.log(`API พร้อมที่ http://127.0.0.1:${port}`))
