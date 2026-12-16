import 'dotenv/config'
import { z } from 'zod'

/* كل إعدادات الخادم في مكان واحد، ويتم التحقق منها عند الإقلاع.
   لو أي قيمة ناقصة أو غلط، الخادم يرفض العمل فوراً برسالة واضحة. */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default('0.0.0.0'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET يجب أن يكون 32 حرفاً على الأقل'),
  // عمر توكن الدخول (access token) — قصير لأن بيتبدّل بالـ refresh.
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  // لو مفيش أي نشاط (heartbeat) لمدة دقايق كده، الجلسة تخلص وحدها.
  SESSION_IDLE_MINUTES: z.coerce.number().int().positive().default(20),
  // أقصى عمر للجلسة نفسها (أمان إضافي للـ refresh).
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(30),
  // رابط قاعدة البيانات (Neon). DATABASE_URL هو الـ pooled، وDIRECT_URL اختياري للـ migrations.
  DATABASE_URL: z.string().min(1, 'DATABASE_URL مطلوب'),
  DIRECT_URL: z.string().min(1).optional(),

  // ── Bunny Stream (مشغّل الفيديو) ──
  // القيم دي اختيارية عشان الخادم يشتغل حتى لو لسه مكتبتناش بيانات Bunny.
  // لو ناقصة، مسار التشغيل هيرجّع رسالة واضحة بدل ما يبوظ.
  //   BUNNY_LIBRARY_ID: رقم المكتبة (Library ID) من لوحة Bunny.
  //   BUNNY_EMBED_TOKEN_KEY: "Token authentication key" من صفحة Security للمكتبة.
  BUNNY_LIBRARY_ID: z.string().optional(),
  BUNNY_EMBED_TOKEN_KEY: z.string().optional(),
  // مدة صلاحية رابط التشغيل بالدقايق (افتراضي ساعتين).
  BUNNY_PLAYBACK_TTL_MINUTES: z.coerce.number().int().positive().default(120),
})

export type Env = z.infer<typeof EnvSchema>

export const env: Env = EnvSchema.parse(process.env)
