<script setup>
import { roleNames } from '../auth'
import ApiTable from '../components/ApiTable.vue'

const headers = [
  { title: 'ชื่อ', key: 'name' },
  { title: 'อีเมล', key: 'email' },
  { title: 'ตำแหน่ง', key: 'role' },
]
</script>

<template>
  <ApiTable title="จัดการพนักงาน" url="/api/staff" :headers="headers">
    <template #item.role="{ item }">{{ roleNames[item.role] ?? item.role }}</template>
  </ApiTable>
</template>
