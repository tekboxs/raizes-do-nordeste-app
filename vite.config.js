import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: o mesmo build funciona na raiz (Vercel/Netlify) e em subpasta (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
  },
})
