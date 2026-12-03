<template>
  <v-container>
    <h2 class="text-h5 mb-4">การจองของฉัน</h2>
    <v-data-table
      :headers="cols({ room: 'ห้อง', checkIn: 'เช็คอิน', checkOut: 'เช็คเอาท์', status: 'สถานะ', actions: 'จัดการ' })"
      :items
      :loading
    >
      <template #item.actions="{ item }">
        <template v-if="item.status === 'ยืนยันแล้ว'">
          <v-btn icon="mdi-pencil" variant="text" color="primary" size="small" @click="edit(item)" />
          <v-btn icon="mdi-close-circle" variant="text" color="error" size="small" @click="cancel(item)" />
        </template>
      </template>
    </v-data-table>
  </v-container>

  <v-dialog v-model="open" max-width="420">
    <v-card :title="`แก้ไขการจอง: ${booking?.room}`">
      <v-card-text>
        <v-text-field v-model="form.checkIn" type="date" label="เช็คอิน" />
        <v-text-field v-model="form.checkOut" type="date" label="เช็คเอาท์" />
      </v-card-text>
      <v-card-actions>
        <v-btn @click="open = false">ปิด</v-btn>
        <v-btn color="primary" :loading="busy" @click="update(booking, form, 'แก้ไขการจองเรียบร้อย')">บันทึก</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { cols, useList, send, busy } from '../api'

const { items, loading } = useList('/api/bookings')
const booking = ref(null) // การจองที่กำลังแก้ไข
const open = ref(false)
const form = ref({})

function edit(item) {
  booking.value = item
  form.value = { checkIn: item.checkIn, checkOut: item.checkOut }
  open.value = true
}

// PUT สำเร็จแล้วจึงอัปเดตแถวในตาราง
async function update(item, changes, message) {
  if (await send(() => axios.put(`/api/bookings/${item.id}`, changes), message)) {
    Object.assign(item, changes)
    open.value = false
  }
}

const cancel = (item) => update(item, { status: 'ยกเลิกแล้ว' }, 'ยกเลิกการจองเรียบร้อย')
</script>
