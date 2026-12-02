import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import router from './router'
import { setupAxios } from './api'
import App from './App.vue'
import ApiTable from './components/ApiTable.vue'
import DateRangeDialog from './components/DateRangeDialog.vue'

setupAxios(router)

createApp(App)
  .use(createVuetify({ components }))
  .use(router)
  .component('ApiTable', ApiTable) // ใช้ได้ทุกหน้าโดยไม่ต้อง import
  .component('DateRangeDialog', DateRangeDialog)
  .mount('#app')
