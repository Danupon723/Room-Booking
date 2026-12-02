import { createRouter, createWebHistory } from 'vue-router'
import { getToken, canAccess } from './api'

const page = (file) => () => import(`./page/${file}.vue`)
const child = (path, file, title, icon, roles) => ({ path, component: page(file), meta: { title, icon, roles } })
const STAFF = ['staff', 'admin']

// meta ใช้ทั้งกันสิทธิ์และสร้างเมนู
const appPages = [
  child('', 'home', 'หน้าแรก', 'mdi-home'),
  child('booking', 'bookinglist', 'จองห้องพัก', 'mdi-bed', ['guest']),
  child('my-bookings', 'myBookings', 'การจองของฉัน', 'mdi-calendar-check', ['guest']),
  child('bookings', 'bookings', 'รายการจองทั้งหมด', 'mdi-format-list-bulleted', STAFF),
  child('checkin', 'checkin', 'เช็คอิน/เช็คเอาท์', 'mdi-key', STAFF),
  child('rooms', 'rooms', 'จัดการห้อง', 'mdi-door', ['admin']),
  child('staff', 'staff', 'จัดการพนักงาน', 'mdi-account-group', ['admin']),
  child('reports', 'reports', 'รายงาน', 'mdi-chart-bar', ['admin']),
]

export const menuItems = () =>
  appPages.filter((p) => canAccess(p.meta.roles)).map((p) => ({ ...p.meta, to: `/app/${p.path}` }))

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: page('login'), meta: { public: true } },
    { path: '/register', component: page('register'), meta: { public: true } },
    { path: '/app', component: page('dashborad'), children: appPages },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  if (to.meta.public) return getToken() ? '/app' : true
  if (!getToken()) return '/'
  if (!canAccess(to.meta.roles)) return '/app'
})

export default router
