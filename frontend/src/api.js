import axios from 'axios'
import { ref } from 'vue'

// ---------- session (หน้าบ้านกันได้แค่การเข้าหน้า สิทธิ์จริงตรวจที่ backend) ----------
export const roleNames = { admin: 'ผู้ดูแลระบบ', staff: 'พนักงาน', guest: 'ผู้เข้าพัก' }
export const getToken = () => localStorage.getItem('token')
export const getRole = () => localStorage.getItem('role')
export const canAccess = (roles) => !roles || roles.includes(getRole())

export function saveSession({ token, role }) {
  localStorage.setItem('token', token)
  localStorage.setItem('role', role)
}

export const clearSession = () => ['token', 'role'].forEach((key) => localStorage.removeItem(key))

// ---------- แจ้งเตือน + เรียก API ----------
export const toast = ref({ show: false })
export const busy = ref(false) // กำลังส่งข้อมูล (ใช้กับ :loading ของปุ่ม)
const notify = (text, color = 'success') => (toast.value = { show: true, text, color })

export const errorText = (err) =>
  err.response?.data?.message || (err.response ? 'เกิดข้อผิดพลาด กรุณาลองใหม่' : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้')

// เรียก API แล้วแจ้งผล คืน true เมื่อสำเร็จ
export async function send(call, successMessage) {
  busy.value = true
  try {
    await call()
    if (successMessage) notify(successMessage)
    return true
  } catch (err) {
    notify(errorText(err), 'error')
    return false
  } finally {
    busy.value = false
  }
}

// แนบ token ทุก request และ logout เมื่อได้ 401
export function setupAxios(router) {
  axios.interceptors.request.use((config) => {
    if (getToken()) config.headers.Authorization = `Bearer ${getToken()}`
    return config
  })
  axios.interceptors.response.use(null, (err) => {
    if (err.response?.status === 401 && getToken()) {
      clearSession()
      router.push('/')
    }
    return Promise.reject(err)
  })
}
