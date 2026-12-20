import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Admin dashboard for بن ربيع (Rabee Coffee).
// Runs on port 5174 so it can run side by side with the storefront (5173).
// In development Vite forwards these paths to the .NET API, so the browser sees one origin (no CORS needed).
const API_TARGET = 'https://localhost:7704'

const apiProxy = { target: API_TARGET, changeOrigin: true, secure: false }

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': apiProxy,
      '/Auth': apiProxy,
      '/Images': apiProxy,
      '/me': apiProxy,
      '/hubs': { ...apiProxy, ws: true },
    },
  },
})
