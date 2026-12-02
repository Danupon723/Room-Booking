<template>
  <v-app>
    <v-main><router-view /></v-main>
    <v-snackbar v-model="toast.show" :color="toast.color" timeout="3000">{{ toast.text }}</v-snackbar>
  </v-app>
</template>

<script setup>
import { toast } from './api'
</script>
