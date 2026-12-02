<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { send } from '../api'
import ApiTable from '../components/ApiTable.vue'
import DateRangeDialog from '../components/DateRangeDialog.vue'

const headers = [
  { title: 'ห้อง', key: 'number' },
  { title: 'ประเภท', key: 'type' },
  { title: 'ราคา/คืน', key: 'price' },
  { title: '', key: 'actions', sortable: false, align: 'end' },
]

const router = useRouter()
const room = ref(null)
const open = ref(false)
const saving = ref(false)

function choose(item) {
  room.value = item
  open.value = true
}

async function book(dates) {
  saving.value = true
  if (await send(() => axios.post('/api/bookings', { roomId: room.value.id, ...dates }), 'จองห้องเรียบร้อย')) {
    router.push('/app/my-bookings')
  }
  saving.value = false
}
</script>

<template>
  <ApiTable title="จองห้องพัก" url="/api/rooms" :headers="headers">
    <template #item.actions="{ item }">
      <v-btn color="primary" size="small" @click="choose(item)">จอง</v-btn>
    </template>
  </ApiTable>

  <DateRangeDialog v-model="open" :title="`จองห้อง ${room?.number}`" :saving="saving" @save="book" />
</template>
