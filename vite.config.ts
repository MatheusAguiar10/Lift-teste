import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// A API da Lift não libera CORS, então repassamos as chamadas pelo dev server.
export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'https://sistemalift1.com.br/lift_ps',
        changeOrigin: true,
      },
    },
  },
})
