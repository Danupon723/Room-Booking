<template>
  <v-container>
    <h2 class="text-h5 mb-4">จองห้องพัก</h2>
    <v-data-table :headers="cols({ number: 'ห้อง', type: 'ประเภท', price: 'ราคา/คืน', actions: '' })" :items :loading>
      <template #item.actions="{ item }">
        <v-btn color="primary" size="small" @click="room = item; open = true">จอง</v-btn>
      </template>
    </v-data-table>
  </v-container>

  <v-dialog v-model="open" max-width="420">
    <v-card :title="`จองห้อง ${room?.number}`">
      <v-card-text>
        <v-text-field v-model="form.checkIn" type="date" label="เช็คอิน" />
        <v-text-field v-model="form.checkOut" type="date" label="เช็คเอาท์" />
      </v-card-text>
      <v-card-actions>
        <v-btn @click="open = false">ปิด</v-btn>
        <v-btn color="primary" :loading="busy" @click="book">บันทึก</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { cols, useList, send, busy } from '../api'

const router = useRouter()
const { items, loading } = useList('/api/rooms')
const room = ref(null) // ห้องที่กดจอง
const open = ref(false)
const form = ref({})

async function book() {
  const ok = await send(() => axios.post('/api/bookings', { roomId: room.value.id, ...form.value }), 'จองห้องเรียบร้อย')
  if (ok) router.push('/app/my-bookings')
}
</script>
