import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages: /dailybalance/ ；本地开发: /
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/dailybalance/' : '/',
}))
