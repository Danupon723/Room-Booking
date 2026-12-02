<script setup>
import axios from 'axios'
import { send } from '../api'
import ApiTable from '../components/ApiTable.vue'
import StatusChip from '../components/StatusChip.vue'

const headers = [
  { title: 'ห้อง', key: 'room' },
  { title: 'ผู้จอง', key: 'guestName' },
  { title: 'เช็คอิน', key: 'checkIn' },
  { title: 'เช็คเอาท์', key: 'checkOut' },
  { title: 'สถานะ', key: 'status' },
  { title: 'จัดการ', key: 'actions', sortable: false, align: 'center' },
]

// สถานะปัจจุบัน -> ปุ่มและสถานะถัดไป
const nextStep = {
  'ยืนยันแล้ว': { label: 'เช็คอิน', icon: 'mdi-login', status: 'เช็คอินแล้ว' },
  'เช็คอินแล้ว': { label: 'เช็คเอาท์', icon: 'mdi-logout', status: 'เสร็จสิ้น' },
}

async function advance(item) {
  const { label, status } = nextStep[item.status]
  if (await send(() => axios.put(`/api/bookings/${item.id}`, { status }), `${label}เรียบร้อย`)) {
    item.status = status
  }
}
</script>

<template>
  <ApiTable title="เช็คอิน/เช็คเอาท์" url="/api/bookings" :headers="headers">
    <template #item.status="{ item }">
      <StatusChip :status="item.status" />
    </template>
    <template #item.actions="{ item }">
      <v-btn
        v-if="nextStep[item.status]"
        color="primary"
        size="small"
        :prepend-icon="nextStep[item.status].icon"
        @click="advance(item)"
      >{{ nextStep[item.status].label }}</v-btn>
    </template>
  </ApiTable>
</template>
