<template>
  <v-container>
    <h2 class="text-h5 mb-4">เช็คอิน/เช็คเอาท์</h2>
    <v-data-table
      :headers="cols({ room: 'ห้อง', guestName: 'ผู้จอง', checkIn: 'เช็คอิน', checkOut: 'เช็คเอาท์', status: 'สถานะ', actions: 'จัดการ' })"
      :items
      :loading
    >
      <template #item.actions="{ item }">
        <v-btn v-if="next[item.status]" color="primary" size="small" @click="advance(item)">{{ next[item.status].label }}</v-btn>
      </template>
    </v-data-table>
  </v-container>
</template>

<script setup>
import axios from 'axios'
import { cols, useList, send } from '../api'

const { items, loading } = useList('/api/bookings')

// สถานะปัจจุบัน -> ปุ่มที่กดได้ และสถานะถัดไป
const next = {
  'ยืนยันแล้ว': { label: 'เช็คอิน', status: 'เช็คอินแล้ว' },
  'เช็คอินแล้ว': { label: 'เช็คเอาท์', status: 'เสร็จสิ้น' },
}

async function advance(item) {
  const { label, status } = next[item.status]
  if (await send(() => axios.put(`/api/bookings/${item.id}`, { status }), `${label}เรียบร้อย`)) item.status = status
}
</script>
