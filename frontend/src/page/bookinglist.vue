<template>
  <ApiTable title="จองห้องพัก" url="/api/rooms" :columns="{ number: 'ห้อง', type: 'ประเภท', price: 'ราคา/คืน', actions: '' }">
    <template #item.actions="{ item }">
      <v-btn color="primary" size="small" @click="room = item; open = true">จอง</v-btn>
    </template>
  </ApiTable>
  <DateRangeDialog v-model="open" :title="`จองห้อง ${room?.number}`" @save="book" />
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { send } from '../api'

const router = useRouter()
const room = ref(null) // ห้องที่กดจอง
const open = ref(false)

async function book(dates) {
  const ok = await send(() => axios.post('/api/bookings', { roomId: room.value.id, ...dates }), 'จองห้องเรียบร้อย')
  if (ok) router.push('/app/my-bookings')
}
</script>
