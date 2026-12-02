<!-- สรุปต่อห้อง ไม่นับการจองที่ยกเลิก -->
<template>
  <ApiTable
    title="รายงาน"
    url="/api/reports"
    :columns="{ room: 'ห้อง', type: 'ประเภท', bookings: 'จำนวนการจอง', nights: 'จำนวนคืน', revenue: 'รายได้ (บาท)' }"
  >
    <template #item.revenue="{ value }">{{ value.toLocaleString() }}</template>
  </ApiTable>
</template>
