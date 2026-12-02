<script setup>
defineProps({ status: String })
const colors = { 'ยืนยันแล้ว': 'primary', 'เช็คอินแล้ว': 'success', 'เสร็จสิ้น': 'grey', 'ยกเลิกแล้ว': 'error' }
</script>

<template>
  <v-chip :color="colors[status]" size="small">{{ status }}</v-chip>
</template>
