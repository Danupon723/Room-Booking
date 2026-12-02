<template>
  <v-container>
    <h2 class="text-h5 mb-4">ยินดีต้อนรับ ({{ roleNames[getRole()] }})</h2>
    <v-row>
      <!-- slice(1) = ไม่รวม "หน้าแรก" -->
      <v-col v-for="m in menuItems().slice(1)" :key="m.to" cols="12" sm="6" md="4">
        <v-card :to="m.to" :prepend-icon="m.icon" :title="m.title" subtitle="ไปที่หน้านี้" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { getRole, roleNames } from '../api'
import { menuItems } from '../router'
</script>
