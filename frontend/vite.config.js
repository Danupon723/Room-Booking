import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // ตั้งที่อยู่ backend ได้ใน .env เช่น VITE_API_TARGET=http://127.0.0.1:3000
  const env = loadEnv(mode, process.cwd())

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [vue()],
    server: {
      proxy: {
        '/api': env.VITE_API_TARGET || 'http://127.0.0.1:3000',
      },
    },
  }
})
