<!-- ตารางที่ดึงข้อมูลจาก GET url พร้อม loading/error ส่ง slot ต่อให้ v-data-table -->
<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { errorText } from '../api'

const props = defineProps({ title: String, url: String, headers: Array })
const items = ref([])
const loading = ref(false)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await axios.get(props.url)
    items.value = Array.isArray(data) ? data : data.data ?? []
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <v-container>
    <h2 class="text-h5 mb-4">{{ title }}</h2>

    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" :text="error">
      <template #append>
        <v-btn variant="text" @click="load">ลองใหม่</v-btn>
      </template>
    </v-alert>

    <v-data-table
      :headers="headers"
      :items="items"
      :loading="loading"
      loading-text="กำลังโหลดข้อมูล..."
      no-data-text="ไม่มีข้อมูล"
    >
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps" />
      </template>
    </v-data-table>
  </v-container>
</template>
