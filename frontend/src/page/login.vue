<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { saveSession } from '../auth'
import { errorText } from '../api'

const route = useRoute()
const router = useRouter()
const form = ref({ email: '', password: '' })
const loading = ref(false)
const error = ref('')
const required = (v) => !!v || 'กรุณากรอกข้อมูล'

async function submit(event) {
  if (!(await event).valid) return
  loading.value = true
  error.value = ''
  try {
    const { data } = await axios.post('/api/login', form.value)
    saveSession(data) // { token, role }
    router.push('/app')
  } catch (err) {
    error.value = errorText(err, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container class="fill-height justify-center">
    <v-card width="400" title="เข้าสู่ระบบ">
      <v-form @submit.prevent="submit">
        <v-card-text>
          <v-alert v-if="route.query.registered" type="success" variant="tonal" class="mb-4" text="สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ" />
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4" :text="error" />
          <v-text-field v-model="form.email" type="email" label="อีเมล" :rules="[required]" />
          <v-text-field v-model="form.password" type="password" label="รหัสผ่าน" :rules="[required]" />
          <v-btn type="submit" color="primary" block :loading="loading">เข้าสู่ระบบ</v-btn>
        </v-card-text>
      </v-form>
      <v-card-text class="text-center">
        ยังไม่มีบัญชี? <router-link to="/register">สมัครสมาชิก</router-link>
      </v-card-text>
    </v-card>
  </v-container>
</template>
