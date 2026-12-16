import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  // لازم '/' مش './' — المسارات النسبية بتكسر الموقع على الروابط الداخلية
  // زي /app/levels/xxx لما الصفحة تتحمّل مباشرة (refresh أو لينك مباشر).
  base: '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
    // في التطوير: كل طلب يبدأ بـ /api يُمرَّر تلقائياً إلى الخادم على المنفذ 3000
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
