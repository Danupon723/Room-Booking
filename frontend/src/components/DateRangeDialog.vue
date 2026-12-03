<!-- dialog เลือกวันเช็คอิน/เช็คเอาท์  กดบันทึกแล้วส่ง @save พร้อม { checkIn, checkOut } -->
<template>
  <v-dialog v-model="open" max-width="420">
    <v-card :title>
      <v-card-text>
        <v-text-field v-model="form.checkIn" type="date" label="เช็คอิน" />
        <v-text-field v-model="form.checkOut" type="date" label="เช็คเอาท์" />
      </v-card-text>
      <v-card-actions>
        <v-btn @click="open = false">ปิด</v-btn>
        <v-btn color="primary" :loading="busy" @click="$emit('save', { ...form })">
          บันทึก
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { busy } from '../api'

const open = defineModel({ type: Boolean })
const props = defineProps({ title: String, initial: Object })
defineEmits(['save'])

const form = ref({})
watch(open, () => (form.value = { checkIn: props.initial?.checkIn, checkOut: props.initial?.checkOut }))
</script>
