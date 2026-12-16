import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import rateLimit from '@fastify/rate-limit'
import { env } from './env.js'
import { registerErrorHandler } from './errors.js'
import { registerAuth } from './auth/plugin.js'
import { authRoutes } from './auth/routes.js'
import { adminStudentRoutes } from './modules/admin/students.js'
import { adminContentRoutes } from './modules/admin/content.js'
import { studentCatalogRoutes } from './modules/student/catalog.js'

const allowedOrigins = env.CORS_ORIGIN.split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

/* يبني تطبيق Fastify ويسجّل الإضافات والمسارات.
   فصلناه عن ملف التشغيل (index.ts) عشان يسهل اختباره لاحقاً. */
export async function buildApp() {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
    trustProxy: true,
  })

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true)
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      if (/^https?:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true)
      return callback(null, false)
    },
    credentials: true,
  })

  await app.register(jwt, { secret: env.JWT_SECRET })

  // حد عام لمعدل الطلبات (طبقة حماية أولى).
  await app.register(rateLimit, { max: 400, timeWindow: '1 minute' })

  registerErrorHandler(app)
  // نضيف دالة authenticate اللي بتستخدمها المسارات المحمية.
  registerAuth(app)

  app.get('/', async () => ({ name: 'Lingua API', status: 'ok', version: '0.1.0' }))

  app.get('/api/health', async () => ({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  }))

  await app.register(authRoutes, { prefix: '/api/auth' })
  await app.register(adminStudentRoutes, { prefix: '/api/admin' })
  await app.register(adminContentRoutes, { prefix: '/api/admin' })
  // واجهات الطالب: /api/levels و/api/videos و/api/videos/:id/playback
  await app.register(studentCatalogRoutes, { prefix: '/api' })

  return app
}
