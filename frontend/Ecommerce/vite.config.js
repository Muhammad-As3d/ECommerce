import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The .NET API runs on https://localhost:7704.
// In development Vite forwards these paths to it, so the browser sees one origin (no CORS needed).
const API_TARGET = 'https://localhost:7704'

const apiProxy = { target: API_TARGET, changeOrigin: true, secure: false }

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': apiProxy,
      '/Auth': apiProxy,
      '/Images': apiProxy,
      '/me': apiProxy,
    },
  },
})
