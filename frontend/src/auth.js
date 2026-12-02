// เก็บ session ใน localStorage (หน้าบ้านใช้แค่ซ่อน/กันหน้า สิทธิ์จริงตรวจจาก token ที่ backend)
export const roleNames = { admin: 'ผู้ดูแลระบบ', staff: 'พนักงาน', guest: 'ผู้เข้าพัก' }

export const getToken = () => localStorage.getItem('token')
export const getRole = () => localStorage.getItem('role')
export const canAccess = (roles) => !roles || roles.includes(getRole())

export function saveSession({ token, role }) {
  localStorage.setItem('token', token)
  localStorage.setItem('role', role)
}

export function clearSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('role')
}
