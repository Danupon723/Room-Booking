# ลำดับการฝึก frontend

frontend มี 14 ไฟล์ ประมาณ 390 บรรทัด ให้ไล่ตามลำดับข้างล่าง แต่ละไฟล์ใช้ของจากไฟล์ก่อนหน้า

ทุกไฟล์ `.vue` เขียน `<template>` (หน้าตา) ก่อน แล้วตามด้วย `<script setup>` (ตัวแปรและฟังก์ชันที่ template ใช้)

**วิธีฝึกทุกไฟล์**
1. อ่านไฟล์ แล้วอธิบายด้วยคำพูดตัวเองว่าแต่ละบล็อกทำอะไร
2. ปิดไฟล์ แล้วเขียนใหม่ในไฟล์เปล่า (เช่น `src/page/practice.vue`) จากความจำ
3. เทียบกับของจริง จดจุดที่ลืม แล้วเขียนใหม่จนไม่ผิด

ระหว่างฝึกให้รัน backend ไว้ด้วย (`cd ../backend` แล้ว `npm run dev`)
บัญชี: `guest@hotel.test / guest1234`, `staff@hotel.test / staff1234`, `admin@hotel.test / admin1234`

---

## ภาพรวม

```
main.js          สร้างแอป + ติดตั้ง Vuetify, router, axios
 └─ App.vue      <v-app><v-main><router-view/> + toast
     ├─ /          login.vue
     ├─ /register  register.vue
     └─ /app       dashborad.vue (เมนูซ้าย + <router-view/>)
          ├─ home.vue
          ├─ bookinglist.vue, myBookings.vue            (guest)
          ├─ bookings.vue, checkin.vue                  (staff, admin)
          └─ rooms.vue, staff.vue, reports.vue          (admin)
```

เมื่อ login: `login.vue` → `POST /api/login` → `saveSession()` เก็บ token, role ลง localStorage → `router.push('/app')`
`router.beforeEach` ตรวจ token และ role → dashboard สร้างเมนูจาก `menuItems()` → ทุก request axios แนบ `Authorization: Bearer <token>` เอง

---

## ขั้นที่ 1: `main.js` (12 บรรทัด)
สร้างแอป `createApp(App).use(vuetify).use(router).mount('#app')` และเรียก `setupAxios()` ก่อน

## ขั้นที่ 2: แกนกลาง

### `src/api.js`
แบ่งเป็น 4 ส่วน
1. **session**: `getToken`, `getRole`, `saveSession`, `clearSession`, `canAccess(roles)`
2. **แจ้งเตือน**: `toast`, `busy`, `send(call, successMessage)` — ตั้ง `busy` → เรียก API → สำเร็จแจ้งเขียว / พลาดแจ้งแดง → คืน true/false
3. **`setupAxios()`**: แนบ token ทุก request
4. **ตาราง**: `useList(url)` ดึงข้อมูลคืน `{ items, loading }`, `cols({ ฟิลด์: 'หัวคอลัมน์' })` แปลงเป็น headers ของ `v-data-table`

### `src/router.js`
- `page(file)` = lazy import, `appPages` = ตารางหน้า (ไฟล์, ชื่อเมนู, ไอคอน, roles) แปลงเป็น route ลูกพร้อม `meta` (ใช้ทั้งกันสิทธิ์และสร้างเมนู)
- `beforeEach`: (1) หน้า public ถ้า login แล้วไป `/app` (2) ยังไม่ login กลับ `/` (3) role ไม่ตรงไป `/app`
- เพิ่มหน้าใหม่ = แก้ 2 ไฟล์ (router.js + ไฟล์หน้า)

## ขั้นที่ 3: login / register
- `ref({})` + `v-model="form.email"` ผูกช่องกรอกกับตัวแปร
- `@submit.prevent` กันหน้ารีโหลด
- `send(() => axios.post(...))` แล้วถ้า ok → `router.push(...)`

## ขั้นที่ 4: `dashborad.vue`, `home.vue`
- `<v-layout>` → `<v-navigation-drawer>` (เมนู `v-for="m in menuItems()"`) + `<v-main><router-view/></v-main>`
- ปุ่ม logout = `clearSession(); $router.push('/')`
- `home.vue` วนเมนู (ยกเว้นหน้าแรก) สร้างการ์ด

## ขั้นที่ 5: หน้าตาราง (rooms, bookings, staff, reports)
รูปแบบเดียวกันทุกหน้า:
```vue
<v-data-table :headers="cols({ number: 'ห้อง' })" :items :loading />
...
const { items, loading } = useList('/api/rooms')
```
- ชื่อฟิลด์ใน `cols` ต้องตรงกับที่ API ส่งมา
- อยากเปลี่ยนวิธีแสดงคอลัมน์ ใส่ slot `#item.<ฟิลด์>="{ value }"` (เช่น `staff.vue`)

## ขั้นที่ 6: หน้าที่มีปุ่มจัดการ
- `checkin.vue`: object `next` บอกว่าสถานะนี้กดปุ่มอะไรและเปลี่ยนเป็นอะไร (`ยืนยันแล้ว → เช็คอินแล้ว → เสร็จสิ้น`)
- `bookinglist.vue`: กด "จอง" → เปิด `v-dialog` กรอกวัน → `POST /api/bookings` → ไปหน้า myBookings
- `myBookings.vue`: `update(item, changes, message)` เรียก `PUT /api/bookings/:id` แล้ว `Object.assign(item, changes)` อัปเดตแถวโดยไม่โหลดใหม่ ใช้ทั้งแก้วันที่และยกเลิก

---

## เช็คลิสต์
- [ ] token เก็บที่ไหน และแนบกับ request ตรงไหน
- [ ] `send()` ทำอะไรบ้าง ตามลำดับ
- [ ] `beforeEach` มีกี่กฎ
- [ ] `useList` กับ `cols` ทำอะไร
- [ ] ทำไม `myBookings` แก้แถวได้โดยไม่ต้องโหลดใหม่
- [ ] เขียน `login.vue` และ `rooms.vue` ใหม่จากความจำได้
