<template>
  <v-container class="d-flex align-center justify-center h-screen">
    <v-card width="400" title="สมัครสมาชิก">
      <v-form class="pa-4" @submit.prevent="register">
        <v-text-field v-model="form.name" label="ชื่อ" required />
        <v-text-field v-model="form.email" type="email" label="อีเมล" required />
        <v-text-field v-model="form.password" type="password" label="รหัสผ่าน (อย่างน้อย 8 ตัว)" required minlength="8" />
        <v-text-field v-model="form.confirm" type="password" label="ยืนยันรหัสผ่าน" required :rules="[matches]" />
        <v-btn type="submit" color="primary" block :loading="busy">สมัครสมาชิก</v-btn>
        <p class="text-center mt-4">มีบัญชีแล้ว? <router-link to="/">เข้าสู่ระบบ</router-link></p>
      </v-form>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { send, busy } from '../api'

const router = useRouter()
const form = ref({})
const matches = (v) => v === form.value.password || 'รหัสผ่านไม่ตรงกัน'

async function register(event) {
  if (!(await event).valid) return
  const { name, email, password } = form.value
  // สมัครเองได้แค่ guest (backend บังคับซ้ำ)
  const ok = await send(() => axios.post('/api/register', { name, email, password, role: 'guest' }), 'สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ')
  if (ok) router.push('/')
}
</script>
