<template>
  <ApiTable
    title="รายการจองทั้งหมด"
    url="/api/bookings"
    :columns="{ room: 'ห้อง', guestName: 'ผู้จอง', checkIn: 'เช็คอิน', checkOut: 'เช็คเอาท์', status: 'สถานะ' }"
  />
</template>
