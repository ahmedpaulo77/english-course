import { copyFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

/* GitHub Pages مش بيدعم SPA fallback زي _redirects بتاع Cloudflare Pages.
   فبننسخ index.html لـ 404.html عشان أي مسار داخلي (زي /app/levels/xxx)
   يفتح التطبيق صح لما المستخدم يعمل refresh أو يفتح لينك مباشر. */
function githubPagesSpaFallback(): Plugin {
  let outDir = ''
  return {
    name: 'github-pages-spa-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      copyFileSync(path.join(outDir, 'index.html'), path.join(outDir, '404.html'))
      writeFileSync(path.join(outDir, '.nojekyll'), '')
    },
  }
}

export default defineConfig(({ command }) => {
  // على GitHub Pages الموقع بيتنشر تحت /english-course/؛ بنقرأها من VITE_BASE_PATH
  // وقت البناء. في التطوير المحلي أو Cloudflare Pages بنرجع لـ '/'.
  const rawBase = process.env.VITE_BASE_PATH || '/'
  const normalizedBase = rawBase.startsWith('/') ? rawBase : `/${rawBase}`
  const base = command === 'build'
    ? normalizedBase.endsWith('/')
      ? normalizedBase
      : `${normalizedBase}/`
    : '/'

  return {
    base,
    plugins: [react(), tailwindcss(), githubPagesSpaFallback()],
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
  }
})
