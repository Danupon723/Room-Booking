<template>
  <ApiTable title="จัดการพนักงาน" url="/api/staff" :columns="{ name: 'ชื่อ', email: 'อีเมล', role: 'ตำแหน่ง' }">
    <template #item.role="{ value }">{{ value === 'admin' ? 'ผู้ดูแลระบบ' : 'พนักงาน' }}</template>
  </ApiTable>
</template>
