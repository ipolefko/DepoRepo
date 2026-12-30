import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Ha az 5173 foglalt, inkább álljon le: a backend CORS-listáján csak ez a cím szerepel
    strictPort: true,
  },
})
