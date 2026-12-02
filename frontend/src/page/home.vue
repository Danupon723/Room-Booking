<script setup>
import { getRole, roleNames } from '../auth'
import { menuItems } from '../router'

const cards = menuItems().filter((item) => item.to !== '/app')
</script>

<template>
  <v-container>
    <h2 class="text-h5 mb-4">ยินดีต้อนรับ ({{ roleNames[getRole()] }})</h2>
    <v-row>
      <v-col v-for="card in cards" :key="card.to" cols="12" sm="6" md="4">
        <v-card :to="card.to" :prepend-icon="card.icon" :title="card.title" subtitle="ไปที่หน้านี้" />
      </v-col>
    </v-row>
  </v-container>
</template>
