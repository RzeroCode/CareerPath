import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  base: '/static/', // Django (WhiteNoise) serves the built files under STATIC_URL
  server: {
    // Django on :8000 answers the API. Host is passed through unchanged so Django's CSRF origin check passes.
    proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: false } }, // the string shorthand rewrites Host
  },
})
