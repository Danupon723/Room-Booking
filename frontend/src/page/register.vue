<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { errorText } from '../api'

const router = useRouter()
const form = ref({ name: '', email: '', password: '', confirm: '' })
const loading = ref(false)
const error = ref('')

const required = (v) => !!v || 'กรุณากรอกข้อมูล'
const minLength = (v) => v.length >= 8 || 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'
const matches = (v) => v === form.value.password || 'รหัสผ่านไม่ตรงกัน'

async function submit(event) {
  if (!(await event).valid) return
  loading.value = true
  error.value = ''
  try {
    const { name, email, password } = form.value
    // สมัครเองได้แค่ guest เสมอ (admin/staff สร้างโดย admin) backend ต้องบังคับ role นี้ซ้ำด้วย
    await axios.post('/api/register', { name, email, password, role: 'guest' })
    router.push({ path: '/', query: { registered: '1' } })
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container class="fill-height justify-center">
    <v-card width="400" title="สมัครสมาชิก">
      <v-form @submit.prevent="submit">
        <v-card-text>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4" :text="error" />
          <v-text-field v-model="form.name" label="ชื่อ" :rules="[required]" />
          <v-text-field v-model="form.email" type="email" label="อีเมล" :rules="[required]" />
          <v-text-field v-model="form.password" type="password" label="รหัสผ่าน" :rules="[required, minLength]" />
          <v-text-field v-model="form.confirm" type="password" label="ยืนยันรหัสผ่าน" :rules="[required, matches]" />
          <v-btn type="submit" color="primary" block :loading="loading">สมัครสมาชิก</v-btn>
        </v-card-text>
      </v-form>
      <v-card-text class="text-center">
        มีบัญชีแล้ว? <router-link to="/">เข้าสู่ระบบ</router-link>
      </v-card-text>
    </v-card>
  </v-container>
</template>
