<template>
  <ApiTable
    title="การจองของฉัน"
    url="/api/bookings"
    :columns="{ room: 'ห้อง', checkIn: 'เช็คอิน', checkOut: 'เช็คเอาท์', status: 'สถานะ', actions: 'จัดการ' }"
  >
    <template #item.actions="{ item }">
      <template v-if="item.status === 'ยืนยันแล้ว'">
        <v-btn icon="mdi-pencil" variant="text" color="primary" size="small" title="แก้ไข" @click="booking = item; editing = true" />
        <v-btn icon="mdi-close-circle" variant="text" color="error" size="small" title="ยกเลิก" @click="cancel(item)" />
      </template>
    </template>
  </ApiTable>
  <DateRangeDialog
    v-model="editing"
    :title="`แก้ไขการจอง: ${booking?.room}`"
    :initial="booking"
    @save="update(booking, $event, 'แก้ไขการจองเรียบร้อย')"
  />
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { send } from '../api'

const booking = ref(null) // การจองที่กำลังแก้ไข
const editing = ref(false)

// PUT สำเร็จแล้วจึงอัปเดตแถวในตาราง (ไม่ต้องโหลดใหม่)
async function update(item, changes, message) {
  if (await send(() => axios.put(`/api/bookings/${item.id}`, changes), message)) {
    Object.assign(item, changes)
    editing.value = false
  }
}

const cancel = (item) =>
  confirm(`ต้องการยกเลิกการจองห้อง ${item.room} ใช่หรือไม่?`) &&
  update(item, { status: 'ยกเลิกแล้ว' }, 'ยกเลิกการจองเรียบร้อย')
</script>
