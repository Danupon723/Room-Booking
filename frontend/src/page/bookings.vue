<script setup>
import ApiTable from '../components/ApiTable.vue'
import StatusChip from '../components/StatusChip.vue'

const headers = [
  { title: 'ห้อง', key: 'room' },
  { title: 'ผู้จอง', key: 'guestName' },
  { title: 'เช็คอิน', key: 'checkIn' },
  { title: 'เช็คเอาท์', key: 'checkOut' },
  { title: 'สถานะ', key: 'status' },
]
</script>

<template>
  <ApiTable title="รายการจองทั้งหมด" url="/api/bookings" :headers="headers">
    <template #item.status="{ item }">
      <StatusChip :status="item.status" />
    </template>
  </ApiTable>
</template>
