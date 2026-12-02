<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { send } from '../api'
import ApiTable from '../components/ApiTable.vue'
import StatusChip from '../components/StatusChip.vue'
import DateRangeDialog from '../components/DateRangeDialog.vue'

const headers = [
  { title: 'ห้อง', key: 'room' },
  { title: 'เช็คอิน', key: 'checkIn' },
  { title: 'เช็คเอาท์', key: 'checkOut' },
  { title: 'สถานะ', key: 'status' },
  { title: 'จัดการ', key: 'actions', sortable: false, align: 'center' },
]

const booking = ref(null) // การจองที่กำลังแก้ไข/ยกเลิก
const editOpen = ref(false)
const cancelOpen = ref(false)
const saving = ref(false)

function openEdit(item) {
  booking.value = item
  editOpen.value = true
}

function openCancel(item) {
  booking.value = item
  cancelOpen.value = true
}

// PUT สำเร็จแล้วจึงอัปเดตตารางและปิด dialog
async function save(changes, message) {
  saving.value = true
  if (await send(() => axios.put(`/api/bookings/${booking.value.id}`, changes), message)) {
    Object.assign(booking.value, changes)
    editOpen.value = cancelOpen.value = false
  }
  saving.value = false
}
</script>

<template>
  <ApiTable title="การจองของฉัน" url="/api/bookings" :headers="headers">
    <template #item.status="{ item }">
      <StatusChip :status="item.status" />
    </template>
    <template #item.actions="{ item }">
      <template v-if="item.status === 'ยืนยันแล้ว'">
        <v-btn icon="mdi-pencil" variant="text" color="primary" size="small" title="แก้ไข" @click="openEdit(item)" />
        <v-btn icon="mdi-close-circle" variant="text" color="error" size="small" title="ยกเลิก" @click="openCancel(item)" />
      </template>
    </template>
  </ApiTable>

  <DateRangeDialog
    v-model="editOpen"
    :title="`แก้ไขการจอง: ${booking?.room}`"
    :initial="booking"
    :saving="saving"
    @save="save($event, 'แก้ไขการจองเรียบร้อย')"
  />

  <v-dialog v-model="cancelOpen" max-width="400">
    <v-card title="ยืนยันการยกเลิก" :text="`ต้องการยกเลิกการจองห้อง ${booking?.room} ใช่หรือไม่?`">
      <v-card-actions>
        <v-spacer />
        <v-btn @click="cancelOpen = false">ไม่ใช่</v-btn>
        <v-btn color="error" :loading="saving" @click="save({ status: 'ยกเลิกแล้ว' }, 'ยกเลิกการจองเรียบร้อย')">ยกเลิกการจอง</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
