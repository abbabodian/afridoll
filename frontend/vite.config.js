import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy /api et /images vers Flask en développement
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/images': 'http://localhost:5000',
    },
  },
})
