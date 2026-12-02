import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { hashPassword } from './password.js'

const dataDir = fileURLToPath(new URL('../data/', import.meta.url))
mkdirSync(dataDir, { recursive: true })

export const db = new DatabaseSync(`${dataDir}hotel.db`)

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('admin', 'staff', 'guest'))
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id     INTEGER PRIMARY KEY,
    number TEXT NOT NULL UNIQUE,
    type   TEXT NOT NULL,
    price  INTEGER NOT NULL CHECK (price >= 0),
    status TEXT NOT NULL DEFAULT 'ว่าง' CHECK (status IN ('ว่าง', 'ปิดปรับปรุง'))
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id),
    room_id    INTEGER NOT NULL REFERENCES rooms(id),
    check_in   TEXT NOT NULL,
    check_out  TEXT NOT NULL CHECK (check_out > check_in),
    status     TEXT NOT NULL DEFAULT 'ยืนยันแล้ว'
               CHECK (status IN ('ยืนยันแล้ว', 'เช็คอินแล้ว', 'เสร็จสิ้น', 'ยกเลิกแล้ว')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS bookings_room_dates ON bookings (room_id, check_in, check_out);
  CREATE INDEX IF NOT EXISTS bookings_user ON bookings (user_id);
`)

// ใส่ข้อมูลตั้งต้นครั้งแรกที่ฐานข้อมูลยังว่าง (บัญชีทดสอบสำหรับ dev เท่านั้น)
if (!db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
  const addUser = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
  const addRoom = db.prepare('INSERT INTO rooms (number, type, price, status) VALUES (?, ?, ?, ?)')
  const addBooking = db.prepare('INSERT INTO bookings (user_id, room_id, check_in, check_out, status) VALUES (?, ?, ?, ?, ?)')

  db.exec('BEGIN')
  addUser.run('ผู้ดูแลระบบ', 'admin@hotel.test', hashPassword('admin1234'), 'admin')
  addUser.run('พนักงานต้อนรับ', 'staff@hotel.test', hashPassword('staff1234'), 'staff')
  const guest = addUser.run('สมชาย ใจดี', 'guest@hotel.test', hashPassword('guest1234'), 'guest').lastInsertRowid

  const rooms = [
    ['101', 'Standard', 1200, 'ว่าง'],
    ['102', 'Standard', 1200, 'ว่าง'],
    ['201', 'Deluxe', 2200, 'ว่าง'],
    ['202', 'Deluxe', 2200, 'ว่าง'],
    ['301', 'Suite', 4500, 'ว่าง'],
    ['302', 'Suite', 4500, 'ปิดปรับปรุง'],
  ].map((room) => addRoom.run(...room).lastInsertRowid)

  addBooking.run(guest, rooms[0], '2026-12-10', '2026-12-12', 'ยืนยันแล้ว')
  addBooking.run(guest, rooms[2], '2026-12-20', '2026-12-23', 'ยืนยันแล้ว')
  addBooking.run(guest, rooms[4], '2026-11-01', '2026-11-03', 'เสร็จสิ้น')
  addBooking.run(guest, rooms[1], '2026-11-15', '2026-11-16', 'ยกเลิกแล้ว')
  db.exec('COMMIT')
}
