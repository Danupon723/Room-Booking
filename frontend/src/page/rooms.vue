<script setup>
import ApiTable from '../components/ApiTable.vue'

const headers = [
  { title: 'ห้อง', key: 'number' },
  { title: 'ประเภท', key: 'type' },
  { title: 'ราคา/คืน', key: 'price' },
  { title: 'สถานะ', key: 'status' },
]
</script>

<template>
  <ApiTable title="จัดการห้อง" url="/api/rooms" :headers="headers" />
</template>
