<!-- dialog เลือกวันเช็คอิน/เช็คเอาท์ ส่ง @save พร้อม { checkIn, checkOut } เมื่อวันถูกต้อง -->
<script setup>
import { ref, computed, watch } from 'vue'

const open = defineModel({ type: Boolean })
const props = defineProps({ title: String, initial: Object, saving: Boolean })
const emit = defineEmits(['save'])

const form = ref({ checkIn: '', checkOut: '' })
watch(open, (isOpen) => {
  if (isOpen) form.value = { checkIn: props.initial?.checkIn ?? '', checkOut: props.initial?.checkOut ?? '' }
})

const dateError = computed(() => {
  const { checkIn, checkOut } = form.value
  return checkIn && checkOut && checkOut <= checkIn ? 'วันเช็คเอาท์ต้องอยู่หลังวันเช็คอิน' : ''
})
const canSave = computed(() => form.value.checkIn && form.value.checkOut && !dateError.value)
</script>

<template>
  <v-dialog v-model="open" max-width="420">
    <v-card :title="title">
      <v-card-text>
        <v-text-field v-model="form.checkIn" type="date" label="เช็คอิน" />
        <v-text-field v-model="form.checkOut" type="date" label="เช็คเอาท์" :min="form.checkIn" :error-messages="dateError" />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="open = false">ปิด</v-btn>
        <v-btn color="primary" :loading="saving" :disabled="!canSave" @click="emit('save', { ...form })">บันทึก</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
