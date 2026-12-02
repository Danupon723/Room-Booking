<template>
  <v-layout>
    <v-navigation-drawer permanent>
      <v-list-item prepend-icon="mdi-account-circle" :title="roleNames[getRole()]" subtitle="ระบบจองห้องพัก" />
      <v-divider />
      <v-list nav>
        <v-list-item v-for="m in menuItems()" :key="m.to" :to="m.to" :prepend-icon="m.icon" :title="m.title" exact />
      </v-list>
      <template #append>
        <v-btn class="ma-2" prepend-icon="mdi-logout" @click="clearSession(); $router.push('/')">ออกจากระบบ</v-btn>
      </template>
    </v-navigation-drawer>
    <v-main><router-view /></v-main>
  </v-layout>
</template>

<script setup>
import { getRole, roleNames, clearSession } from '../api'
import { menuItems } from '../router'
</script>
