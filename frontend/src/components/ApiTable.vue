<!-- ตารางจาก GET url  columns = { ชื่อฟิลด์: 'หัวคอลัมน์' }  status แสดงเป็น chip  slot อื่นส่งต่อให้ v-data-table -->
<template>
  <v-container>
    <h2 class="text-h5 mb-4">{{ title }}</h2>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" :text="error">
      <template #append><v-btn variant="text" @click="load">ลองใหม่</v-btn></template>
    </v-alert>
    <v-data-table :headers :items :loading loading-text="กำลังโหลดข้อมูล..." no-data-text="ไม่มีข้อมูล">
      <template #item.status="{ value }">
        <v-chip :color="statusColor[value] ?? 'grey'" size="small">{{ value }}</v-chip>
      </template>
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <slot :name v-bind="slotProps" />
      </template>
    </v-data-table>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { errorText } from '../api'

const props = defineProps({ title: String, url: String, columns: Object })
const headers = Object.entries(props.columns).map(([key, title]) => ({ key, title, sortable: key !== 'actions' }))
const statusColor = { 'ยืนยันแล้ว': 'primary', 'เช็คอินแล้ว': 'success', 'ว่าง': 'success', 'ยกเลิกแล้ว': 'error' }
const items = ref([])
const loading = ref(false)
const error = ref('')

async function load() {
  loading.value = true
  try {
    items.value = (await axios.get(props.url)).data
    error.value = ''
  } catch (err) {
    error.value = errorText(err)
  }
  loading.value = false
}

onMounted(load)
</script>
