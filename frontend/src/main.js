import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import router from './router'
import { setupAxios } from './api'
import App from './App.vue'

setupAxios()

createApp(App).use(createVuetify({ components })).use(router).mount('#app')
