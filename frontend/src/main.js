import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import router from './router'
import { setupAxios } from './api'
import App from './App.vue'

setupAxios(router)

createApp(App)
  .use(createVuetify({ components, directives }))
  .use(router)
  .mount('#app')
