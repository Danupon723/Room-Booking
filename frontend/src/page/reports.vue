<script setup>
import ApiTable from '../components/ApiTable.vue'

const headers = [
  { title: 'ห้อง', key: 'room' },
  { title: 'ประเภท', key: 'type' },
  { title: 'จำนวนการจอง', key: 'bookings', align: 'end' },
  { title: 'จำนวนคืน', key: 'nights', align: 'end' },
  { title: 'รายได้ (บาท)', key: 'revenue', align: 'end', value: (row) => row.revenue.toLocaleString() },
]
</script>

<template>
  <!-- สรุปต่อห้อง ไม่นับการจองที่ยกเลิก -->
  <ApiTable title="รายงาน" url="/api/reports" :headers="headers" />
</template>
