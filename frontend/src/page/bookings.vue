<template>
  <v-container>
    <h2 class="text-h5 mb-4">รายการจองทั้งหมด</h2>
    <v-data-table :headers="cols({ room: 'ห้อง', guestName: 'ผู้จอง', checkIn: 'เช็คอิน', checkOut: 'เช็คเอาท์', status: 'สถานะ' })" :items :loading />
  </v-container>
</template>

<script setup>
import { cols, useList } from '../api'

const { items, loading } = useList('/api/bookings')
</script>
