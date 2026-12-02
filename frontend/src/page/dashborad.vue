<script setup>
import { useRouter } from 'vue-router'
import { getRole, roleNames, clearSession } from '../auth'
import { toast } from '../api'
import { menuItems } from '../router'

const router = useRouter()
const menu = menuItems()

function logout() {
  clearSession()
  router.push('/')
}
</script>

<template>
  <v-layout>
    <v-navigation-drawer permanent>
      <v-list-item prepend-icon="mdi-account-circle" :title="roleNames[getRole()]" subtitle="ระบบจองห้องพัก" />
      <v-divider />
      <v-list nav>
        <v-list-item v-for="item in menu" :key="item.to" :to="item.to" :prepend-icon="item.icon" :title="item.title" exact />
      </v-list>
      <template #append>
        <div class="pa-2">
          <v-btn block prepend-icon="mdi-logout" @click="logout">ออกจากระบบ</v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-main>
      <router-view />
    </v-main>

    <v-snackbar v-model="toast.show" :color="toast.color" timeout="3000">{{ toast.text }}</v-snackbar>
  </v-layout>
</template>
