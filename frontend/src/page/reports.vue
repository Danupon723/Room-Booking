<template>
  <v-container>
    <h2 class="text-h5 mb-4">รายงาน</h2>
    <v-data-table
      :headers="cols({ room: 'ห้อง', type: 'ประเภท', bookings: 'จำนวนการจอง', nights: 'จำนวนคืน', revenue: 'รายได้ (บาท)' })"
      :items
      :loading
    />
  </v-container>
</template>

<script setup>
import { cols, useList } from '../api'

const { items, loading } = useList('/api/reports')
</script>
