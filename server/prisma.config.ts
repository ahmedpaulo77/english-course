import 'dotenv/config'
import { defineConfig } from 'prisma/config'

/**
 * Prisma 7 بيقرأ رابط قاعدة البيانات من هنا للأوامر (migrate/generate/studio).
 * - التطبيق وقت التشغيل بيستخدم DATABASE_URL (الـ pooled connection).
 * - أوامر الميجريشن بتفضّل DIRECT_URL (الـ unpooled) لو موجود لأنه أأمن للـ schema changes.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL ??
      'postgresql://localhost:5432/lingua',
  },
})
