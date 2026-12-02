import { createRouter, createWebHistory } from 'vue-router'
import { getToken, canAccess } from './auth'

const ALL_STAFF = ['staff', 'admin']

// meta ของหน้าลูกใช้ทั้งกันสิทธิ์และสร้างเมนู
const appPages = [
  { path: '', component: () => import('./page/home.vue'), meta: { title: 'หน้าแรก', icon: 'mdi-home' } },
  { path: 'booking', component: () => import('./page/bookinglist.vue'), meta: { title: 'จองห้องพัก', icon: 'mdi-bed', roles: ['guest'] } },
  { path: 'my-bookings', component: () => import('./page/myBookings.vue'), meta: { title: 'การจองของฉัน', icon: 'mdi-calendar-check', roles: ['guest'] } },
  { path: 'bookings', component: () => import('./page/bookings.vue'), meta: { title: 'รายการจองทั้งหมด', icon: 'mdi-format-list-bulleted', roles: ALL_STAFF } },
  { path: 'checkin', component: () => import('./page/checkin.vue'), meta: { title: 'เช็คอิน/เช็คเอาท์', icon: 'mdi-key', roles: ALL_STAFF } },
  { path: 'rooms', component: () => import('./page/rooms.vue'), meta: { title: 'จัดการห้อง', icon: 'mdi-door', roles: ['admin'] } },
  { path: 'staff', component: () => import('./page/staff.vue'), meta: { title: 'จัดการพนักงาน', icon: 'mdi-account-group', roles: ['admin'] } },
  { path: 'reports', component: () => import('./page/reports.vue'), meta: { title: 'รายงาน', icon: 'mdi-chart-bar', roles: ['admin'] } },
]

// เมนูที่ role ปัจจุบันเข้าได้
export const menuItems = () =>
  appPages
    .filter((page) => canAccess(page.meta.roles))
    .map((page) => ({ ...page.meta, to: page.path ? `/app/${page.path}` : '/app' }))

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./page/login.vue'), meta: { public: true } },
    { path: '/register', component: () => import('./page/register.vue'), meta: { public: true } },
    { path: '/app', component: () => import('./page/dashborad.vue'), children: appPages },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const loggedIn = !!getToken()
  if (to.meta.public) return loggedIn ? '/app' : true
  if (!loggedIn) return '/'
  if (!canAccess(to.meta.roles)) return '/app'
})

export default router
