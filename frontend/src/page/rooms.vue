<template>
  <v-container>
    <h2 class="text-h5 mb-4">จัดการห้อง</h2>
    <v-data-table :headers="cols({ number: 'ห้อง', type: 'ประเภท', price: 'ราคา/คืน', status: 'สถานะ' })" :items :loading />
  </v-container>
</template>

<script setup>
import { cols, useList } from '../api'

const { items, loading } = useList('/api/rooms')
</script>
