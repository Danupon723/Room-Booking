# Hotel booking API

Node.js 22.5+ (ใช้ `node:sqlite` ที่มีในตัว) + Express + JWT

```sh
npm install
npm run dev        # http://127.0.0.1:3000 (รีสตาร์ทเองเมื่อแก้โค้ด)
npm run reset-db   # ลบฐานข้อมูล (หยุดเซิร์ฟเวอร์ก่อน) แล้วสร้างข้อมูลตั้งต้นใหม่ตอน start
```

ครั้งแรกให้คัดลอก `.env.example` เป็น `.env` แล้วใส่ `JWT_SECRET` (ไฟล์ `.env` ไม่ถูก commit) ฐานข้อมูลอยู่ที่ `data/hotel.db`
ถูกสร้างพร้อมข้อมูลตัวอย่างอัตโนมัติเมื่อยังว่าง

## บัญชีทดสอบ (สำหรับ dev เท่านั้น)

| role  | อีเมล            | รหัสผ่าน   |
|-------|------------------|-----------|
| admin | admin@hotel.test | admin1234 |
| staff | staff@hotel.test | staff1234 |
| guest | guest@hotel.test | guest1234 |

## API

ทุก endpoint ยกเว้น register/login ต้องส่ง `Authorization: Bearer <token>`
error ตอบกลับเป็น `{ message }`

| Method | Path | สิทธิ์ | หมายเหตุ |
|---|---|---|---|
| POST | /api/register | ทุกคน | `{ name, email, password }` สร้างเป็น guest เสมอ |
| POST | /api/login | ทุกคน | คืน `{ token, role, name }` token อายุ 8 ชม. |
| GET | /api/rooms | login แล้ว | guest เห็นเฉพาะห้องที่เปิดให้จอง |
| GET | /api/bookings | login แล้ว | guest เห็นของตัวเอง, staff/admin เห็นทั้งหมด |
| POST | /api/bookings | guest | `{ roomId, checkIn, checkOut }` ตรวจวันซ้อนกัน |
| PUT | /api/bookings/:id | เจ้าของ / staff / admin | `{ checkIn, checkOut }` หรือ `{ status }` |
| GET | /api/staff | admin | |
| GET | /api/reports | admin | สรุปต่อห้อง: การจอง คืน รายได้ |

การเปลี่ยนสถานะที่อนุญาต
- guest: ยืนยันแล้ว → ยกเลิกแล้ว
- staff/admin: ยืนยันแล้ว → เช็คอินแล้ว / ยกเลิกแล้ว, เช็คอินแล้ว → เสร็จสิ้น
