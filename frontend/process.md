# ลำดับการฝึก frontend (จำโค้ดทั้งหมด)

frontend มี 17 ไฟล์ ประมาณ 410 บรรทัด ไม่ต้องจำทีเดียว ให้ไล่ตามลำดับข้างล่าง
แต่ละไฟล์ใช้ของจากไฟล์ก่อนหน้า จึงต้องเข้าใจไฟล์ก่อนหน้าก่อน

ทุกไฟล์ `.vue` เขียน `<template>` (หน้าตา) ก่อน แล้วตามด้วย `<script setup>` (ตัวแปรและฟังก์ชันที่ template ใช้)

**วิธีฝึกทุกไฟล์ (ทำซ้ำทุกขั้น)**
1. อ่านไฟล์ แล้วอธิบายด้วยคำพูดตัวเองว่าแต่ละบล็อกทำอะไร
2. ปิดไฟล์ แล้วเขียนใหม่ในไฟล์เปล่า (เช่น `src/page/practice.vue`) จากความจำ
3. เทียบกับของจริง จดจุดที่ลืม แล้วเขียนใหม่จนไม่ผิด
4. ทำ "แบบฝึก" ของไฟล์นั้น แล้วรัน `npm run dev` ดูว่ายังใช้งานได้

ระหว่างฝึกให้รัน backend ไว้ด้วย (`cd ../backend` แล้ว `npm run dev`)
ใช้บัญชี `guest@hotel.test / guest1234`, `staff@hotel.test / staff1234`, `admin@hotel.test / admin1234`

---

## ภาพรวม: แอปทำงานยังไง

```
index.html
 └─ main.js            สร้างแอป + ติดตั้ง Vuetify, router, axios
     └─ App.vue        กรอบนอกสุด: <v-app><v-main><router-view/> + toast
         ├─ /           login.vue
         ├─ /register   register.vue
         └─ /app        dashborad.vue (เมนูซ้าย + <router-view/>)
              ├─ ""            home.vue
              ├─ booking       bookinglist.vue  ┐
              ├─ my-bookings   myBookings.vue   │
              ├─ bookings      bookings.vue     │ ทุกหน้าใช้
              ├─ checkin       checkin.vue      │ components/ApiTable.vue
              ├─ rooms         rooms.vue        │
              ├─ staff         staff.vue        │
              └─ reports       reports.vue      ┘
```

ลำดับเมื่อผู้ใช้ login:

```
login.vue  --POST /api/login-->  backend
           <-- { token, role } --
saveSession() เก็บ token, role ลง localStorage
router.push('/app')
router.beforeEach ตรวจ: มี token? role เข้าหน้านี้ได้?
dashborad.vue สร้างเมนูจาก menuItems() ตาม role
ทุก request ต่อจากนี้ axios แนบ "Authorization: Bearer <token>" ให้เอง
ถ้า backend ตอบ 401 (token หมดอายุ) -> clearSession() แล้วกลับหน้า /
```

---

## ขั้นที่ 1: จุดเริ่มต้นของแอป

### 1.1 `src/main.js` (19 บรรทัด)
- **ทำอะไร:** สร้างแอป Vue แล้วติดตั้ง Vuetify (component สำเร็จรูป), ไอคอน mdi และ router
  และลงทะเบียน `ApiTable`, `DateRangeDialog` ไว้ทั้งแอป หน้าอื่นจึงใช้ได้เลยโดยไม่ต้อง import
- **ต้องจำ:** `createApp(App).use(...).use(router).component(...).mount('#app')` และต้องเรียก `setupAxios(router)` ก่อน
- **แบบฝึก:** ลบบรรทัด import ไอคอน mdi แล้วดูว่าไอคอนในเมนูหายไป แล้วใส่กลับ

### 1.2 `src/App.vue` (10 บรรทัด)
- **ทำอะไร:** กรอบนอกสุด `<v-app>` → `<v-main>` → `<router-view />` คือ "ช่อง" ที่หน้าตาม URL มาแสดง
  และ `<v-snackbar>` คือ toast แจ้งเตือนที่ใช้ทั้งแอป
- **ต้องจำ:** `v-model="toast.show"` คือเปิด/ปิด toast, `toast` มาจาก `api.js`
- **ถามตัวเอง:** ทำไมวาง toast ไว้ที่นี่ ไม่วางในแต่ละหน้า (คำตอบ: เปลี่ยนหน้าแล้วข้อความยังอยู่)

---

## ขั้นที่ 2: ไฟล์กลาง (สำคัญที่สุด ทุกหน้าใช้)

### 2.1 `src/api.js` (53 บรรทัด)
แบ่งเป็น 3 ส่วน ให้จำทีละส่วน

1. **session**: `getToken`, `getRole`, `saveSession`, `clearSession`, `canAccess(roles)`
   - `canAccess` คืน true เมื่อหน้านั้นไม่กำหนด roles หรือ role เราอยู่ในรายการ
2. **แจ้งเตือน + เรียก API**: `toast`, `busy`, `errorText`, `send(call, successMessage)`
   - `send` คือ pattern หลักของทั้งแอป: ตั้ง `busy` → เรียก API → สำเร็จแจ้งเขียว / พลาดแจ้งแดง → คืน true/false
3. **axios interceptors** ใน `setupAxios(router)`
   - request: แนบ `Authorization: Bearer <token>` ทุกครั้ง
   - response: ถ้าได้ 401 → `clearSession()` แล้ว `router.push('/')`

- **แบบฝึก:** เขียน `send` จากความจำให้ได้ก่อนไปขั้นต่อไป (try / catch / finally)
- **ถามตัวเอง:** ถ้าแก้ role ใน localStorage เป็น admin เองจะเข้าหน้า admin ได้ไหม แล้วดูข้อมูลได้ไหม
  (คำตอบ: เข้าหน้าได้ แต่ backend ตอบ 403 เพราะตรวจ role จาก token ฝั่ง backend)

### 2.2 `src/router.js` (39 บรรทัด)
- **ทำอะไร:** จับคู่ URL กับไฟล์หน้า และกันสิทธิ์
- **ต้องจำ:**
  - `page(file)` = lazy import หน้า (โหลดเมื่อเข้าหน้านั้น)
  - `child(path, file, title, icon, roles)` = สร้าง route ลูกพร้อม `meta` ที่ใช้ทั้งกันสิทธิ์และสร้างเมนู
  - `menuItems()` = เมนูที่ role ปัจจุบันเข้าได้
  - `beforeEach` มี 3 กฎ เรียงตามนี้:
    1. หน้า public (login/register): login แล้ว → ไป `/app`
    2. ยังไม่ login → กลับ `/`
    3. role ไม่ตรง → ไป `/app`
- **แบบฝึก:** เพิ่มหน้า `profile` (ทุก role เข้าได้) ด้วย `child('profile', 'profile', 'โปรไฟล์', 'mdi-account')`
  สร้าง `page/profile.vue` แล้วดูว่าเมนูโผล่เองโดยไม่ต้องแก้ dashboard

---

## ขั้นที่ 3: หน้า login / register (ฟอร์ม)

### 3.1 `src/page/login.vue` (27 บรรทัด)
- **ต้องจำ:**
  - `ref({})` + `v-model="form.email"` ผูกช่องกรอกกับตัวแปร (ฟิลด์ถูกสร้างเองตอนพิมพ์)
  - `d-flex align-center justify-center h-screen` = จัดการ์ดไว้กลางจอ
  - `@submit.prevent="login"` กันหน้ารีโหลด
  - `send(async () => saveSession((await axios.post(...)).data))` แล้วถ้า ok → `router.push('/app')`
  - `required` คือให้เบราว์เซอร์ตรวจว่าห้ามว่าง
- **แบบฝึก:** เขียน login.vue ใหม่ทั้งไฟล์จากความจำ (เป็นไฟล์แรกที่ควรเขียนได้ครบ)

### 3.2 `src/page/register.vue` (33 บรรทัด)
- **ต่างจาก login:** มีกฎ `matches` (รหัสผ่านตรงกัน) ผ่าน `:rules` จึงต้องเช็ค `(await event).valid` ก่อนส่ง
  และส่ง `role: 'guest'` เสมอ
- **แบบฝึก:** เพิ่มช่อง "เบอร์โทร" ที่บังคับกรอก (backend ยังไม่เก็บ แค่ฝึกฟอร์ม)

---

## ขั้นที่ 4: โครงหน้าหลังเข้าสู่ระบบ

### 4.1 `src/page/dashborad.vue` (20 บรรทัด)
- **ต้องจำ:** `<v-layout>` → `<v-navigation-drawer>` (เมนูซ้าย) + `<v-main><router-view/></v-main>`
  เมนูสร้างด้วย `v-for="m in menuItems()"` และปุ่ม logout = `clearSession(); $router.push('/')`
  (`$router` ใช้ใน template ได้เลย ไม่ต้อง `useRouter()`)
- **ถามตัวเอง:** มี `<router-view>` สองที่ (App.vue กับที่นี่) ต่างกันยังไง
  (คำตอบ: ของ App.vue แสดง login/register/dashboard ส่วนของที่นี่แสดงหน้าลูกใน /app)

### 4.2 `src/page/home.vue` (16 บรรทัด)
- **ต้องจำ:** `menuItems().slice(1)` = เมนูทั้งหมดยกเว้น "หน้าแรก" แล้ววนสร้าง `v-card`
- **แบบฝึก:** login 3 role แล้วดูว่าการ์ดต่างกันยังไง

---

## ขั้นที่ 5: ตารางข้อมูล (ใช้ในเกือบทุกหน้า)

### 5.1 `src/components/ApiTable.vue` (43 บรรทัด) ⭐ ไฟล์ที่ต้องเข้าใจจริง
- **ทำอะไร:** รับ `title`, `url`, `columns` → ดึงข้อมูล `GET url` ตอนเปิดหน้า → แสดง loading / error + ปุ่มลองใหม่ / ตาราง
- **ต้องจำ:**
  - `columns` เป็น object `{ ชื่อฟิลด์: 'หัวคอลัมน์' }` แล้วแปลงเป็น `headers` ของ `v-data-table` ด้วย `Object.entries(...).map(...)`
    (คอลัมน์ชื่อ `actions` ตั้งให้เรียงลำดับไม่ได้)
  - `defineProps`, `onMounted(load)`, `loading`/`error`/`items`
  - `#item.status` แสดงสถานะเป็น chip สี
  - `v-for="(_, name) in $slots"` = ส่ง slot ที่หน้าแม่ใส่มา ต่อให้ `v-data-table`
    (ทำให้หน้าแม่เขียน `<template #item.actions>` เพิ่มปุ่มได้)
- **แบบฝึก:** เพิ่มช่องค้นหา (`v-text-field` + prop `search` ของ `v-data-table`)

### 5.2 หน้าที่แค่แสดงตาราง (ง่ายสุด ฝึกเร็ว ไม่มี `<script>` เลย)
| ไฟล์ | API | จุดที่ต่าง |
|---|---|---|
| `rooms.vue` | `GET /api/rooms` | ไม่มี (3 บรรทัด) |
| `bookings.vue` | `GET /api/bookings` | ไม่มี |
| `staff.vue` | `GET /api/staff` | slot `#item.role` แปลง role เป็นภาษาไทย |
| `reports.vue` | `GET /api/reports` | slot `#item.revenue` ใช้ `toLocaleString()` ใส่ลูกน้ำในตัวเลข |

- **ต้องจำ:** ชื่อฟิลด์ใน `columns` ต้องตรงกับชื่อฟิลด์ที่ API ส่งมา
  ถ้าอยากเปลี่ยนวิธีแสดงคอลัมน์ไหน ให้ใส่ slot `#item.<ชื่อฟิลด์>="{ value }"`
- **แบบฝึก:** เขียนทั้ง 4 ไฟล์ใหม่จากความจำภายใน 10 นาที

---

## ขั้นที่ 6: หน้าที่มีการแก้ไขข้อมูล (ยากสุด เก็บไว้ท้าย)

### 6.1 `src/components/DateRangeDialog.vue` (34 บรรทัด)
- **ต้องจำ:**
  - `defineModel` = เปิด/ปิด dialog ด้วย `v-model` จากหน้าแม่
  - `watch(open, ...)` = ทุกครั้งที่เปิด ให้คัดลอกวันจาก `initial` มาใส่ฟอร์ม
  - `computed error` = เช็คเอาท์ต้องอยู่หลังเช็คอิน
  - `$emit('save', { ...form })` = ส่งวันที่กลับให้หน้าแม่บันทึก
- **ถามตัวเอง:** ทำไมคัดลอก `{ ...form }` ไม่ส่ง `form` ตรง ๆ

### 6.2 `src/page/bookinglist.vue` (24 บรรทัด)
- **ต้องจำ:** กดปุ่ม "จอง" → `room = item; open = true` → dialog ส่ง `@save` → `book(dates)` → `POST /api/bookings`
  → สำเร็จแล้วไปหน้า my-bookings

### 6.3 `src/page/myBookings.vue` (41 บรรทัด)
- **ต้องจำ:**
  - ปุ่มแสดงเฉพาะ `item.status === 'ยืนยันแล้ว'`
  - `update(item, changes, message)` = `PUT /api/bookings/:id` สำเร็จแล้วจึง `Object.assign(item, changes)`
    (อัปเดตแถวในตารางโดยไม่ต้องโหลดใหม่)
  - ใช้ `update` ตัวเดียวทั้งแก้วันที่และยกเลิก (`{ status: 'ยกเลิกแล้ว' }`)
  - `confirm()` = ถามยืนยันก่อนยกเลิก
- **แบบฝึก:** เปลี่ยน `confirm()` เป็น `v-dialog` ของ Vuetify เอง

### 6.4 `src/page/checkin.vue` (27 บรรทัด)
- **ต้องจำ:** object `next` บอกว่าสถานะนี้กดปุ่มอะไรได้ และจะเปลี่ยนเป็นสถานะไหน
  `ยืนยันแล้ว → เช็คอินแล้ว → เสร็จสิ้น`
- **แบบฝึก:** เพิ่มปุ่ม "ยกเลิก" สำหรับสถานะ "ยืนยันแล้ว" (backend อนุญาต staff ทำได้อยู่แล้ว)

---

## เช็คลิสต์: จำได้ครบหรือยัง

ตอบได้โดยไม่เปิดโค้ด = ผ่าน

- [ ] แอปเริ่มจากไฟล์ไหน และติดตั้งอะไรบ้าง
- [ ] token เก็บไว้ที่ไหน และถูกแนบไปกับ request ตรงไหน
- [ ] `send()` ทำอะไรบ้าง ตามลำดับ
- [ ] `beforeEach` มีกี่กฎ เรียงยังไง
- [ ] เพิ่มหน้าใหม่ 1 หน้าต้องแก้กี่ไฟล์ (คำตอบ: 2 ไฟล์ คือ router.js + ไฟล์หน้า)
- [ ] `ApiTable` ส่ง slot ต่อให้ `v-data-table` ยังไง
- [ ] ทำไม `myBookings` แก้แถวในตารางได้โดยไม่ต้องโหลดใหม่
- [ ] ถ้า token หมดอายุ ผู้ใช้จะเห็นอะไร
- [ ] เขียน `login.vue`, `rooms.vue` และ `ApiTable.vue` ใหม่จากความจำได้โดยไม่ผิด

## แผนฝึกแนะนำ (7 วัน)

| วัน | ฝึก |
|---|---|
| 1 | ขั้นที่ 1 + อ่าน "ภาพรวม" จนวาดผังเองได้ |
| 2 | `api.js` (ขั้น 2.1) |
| 3 | `router.js` (ขั้น 2.2) + แบบฝึกเพิ่มหน้า profile |
| 4 | login + register (ขั้นที่ 3) |
| 5 | dashboard + home + ApiTable (ขั้นที่ 4 และ 5.1) |
| 6 | 4 หน้าตาราง (ขั้น 5.2) + DateRangeDialog |
| 7 | bookinglist + myBookings + checkin แล้วทำเช็คลิสต์ |
