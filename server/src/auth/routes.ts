import { randomBytes } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../db.js'
import { env } from '../env.js'
import { AppError, badRequest, unauthorized } from '../errors.js'
import { hashPassword, verifyPassword } from './password.js'
import {
  createSessionRow,
  findActiveSession,
  isSessionActive,
  revokeSession,
  sha256hex,
} from './session.js'
import type { Role } from './types.js'

/* ─── مخططات التحقق من المدخلات (zod) ─── */
const loginSchema = z.object({
  loginId: z.string().trim().min(1, 'اكتب رقم الدخول'),
  password: z.string().min(1, 'اكتب الباسورد'),
  // معرّف الجهاز (الواجهة بتولّده وتخزّنه) — عشان نسمح بإعادة الدخول من نفس الجهاز.
  deviceId: z.string().trim().min(6).optional(),
})

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'الباسورد الجديد لازم يكون 8 حروف على الأقل'),
})

type UserLike = {
  id: string
  loginId: string
  name: string
  phone: string | null
  role: Role
  mustChangePassword: boolean
}

function userDto(user: UserLike) {
  return {
    id: user.id,
    loginId: user.loginId,
    name: user.name,
    phone: user.phone,
    role: user.role,
    mustChangePassword: user.mustChangePassword,
  }
}

/* توليد توكن الدخول (access). بيحتوي على رقم الجلسة عشان نقدر نبطّلها فوراً. */
function signAccess(app: FastifyInstance, user: { id: string; role: Role }, sessionId: string) {
  return app.jwt.sign(
    { sub: user.id, sid: sessionId, role: user.role, type: 'access' },
    { expiresIn: env.ACCESS_TOKEN_TTL },
  )
}

export async function authRoutes(app: FastifyInstance) {
  /* ── تسجيل الدخول ── */
  app.post(
    '/login',
    { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async request => {
      const body = loginSchema.parse(request.body ?? {})

      const user = await prisma.user.findUnique({ where: { loginId: body.loginId } })
      // رسالة واحدة عامة عشان مانقولش لحد هل الحساب موجود أصلاً.
      if (!user || user.status !== 'ACTIVE') {
        throw unauthorized('رقم الدخول أو الباسورد غير صحيح')
      }

      const valid = await verifyPassword(body.password, user.passwordHash)
      if (!valid) throw unauthorized('رقم الدخول أو الباسورد غير صحيح')

      /* قاعدة الجهاز الواحد: لو فيه جلسة شغالة على جهاز مختلف نرفض الدخول.
         استثناء الأدمن: لو الحساب عليه جلسة قديمة (مثلاً قفل المتصفح من غير خروج
         أو بدّل بين رابطين مختلفين) بنصفّرها ونكمّل عادي عشان مايتقفلش برّه. */
      const active = await findActiveSession(user.id)
      if (active) {
        const sameDevice = Boolean(body.deviceId && active.deviceId && active.deviceId === body.deviceId)
        if (!sameDevice && user.role !== 'ADMIN') {
          throw new AppError(
            409,
            'SESSION_ACTIVE',
            'الحساب مفتوح على جهاز آخر. لازم تسجيل الخروج من الجهاز الأول الأول.',
          )
        }
        // نفس الجهاز أو أدمن: نصفّر الجلسة القديمة ونكمّل عادي.
        await revokeSession(active.id)
      }

      const { session, refreshToken } = await createSessionRow({
        userId: user.id,
        deviceId: body.deviceId ?? null,
        userAgent: request.headers['user-agent'] ?? null,
        ip: request.ip,
      })

      return {
        accessToken: signAccess(app, user, session.id),
        refreshToken,
        user: userDto(user),
      }
    },
  )

  /* ── تبديل توكن الدخول بواحد جديد (تدوير) ── */
  app.post('/refresh', async request => {
    const body = refreshSchema.parse(request.body ?? {})
    const session = await prisma.session.findUnique({
      where: { refreshTokenHash: sha256hex(body.refreshToken) },
      include: { user: true },
    })

    if (!session || !isSessionActive(session)) {
      throw unauthorized('انتهت الجلسة، سجّل الدخول من جديد')
    }
    if (session.user.status !== 'ACTIVE') throw unauthorized('الحساب غير مفعّل')

    // نولّد refresh token جديد ونبطّل القديم (تدوير) + نجدد آخر نشاط.
    const refreshToken = randomBytes(48).toString('base64url')
    await prisma.session.update({
      where: { id: session.id },
      data: { refreshTokenHash: sha256hex(refreshToken), lastSeenAt: new Date() },
    })

    return {
      accessToken: signAccess(app, session.user, session.id),
      refreshToken,
      user: userDto(session.user),
    }
  })

  /* ── تسجيل الخروج: يصفّر الجلسة عشان جهاز تاني يقدر يدخل ── */
  app.post('/logout', async request => {
    const body = refreshSchema.partial().parse(request.body ?? {})
    if (body.refreshToken) {
      await prisma.session.updateMany({
        where: { refreshTokenHash: sha256hex(body.refreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
      })
    }
    return { ok: true }
  })

  /* ── بيانات المستخدم الحالي ── */
  app.get('/me', { preHandler: app.authenticate }, async request => {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: request.auth.userId } })
    return { user: userDto(user) }
  })

  /* ── القلب النابض: الصفحة بتبعت كل شوية عشان الجلسة تفضل شغالة ── */
  app.post('/heartbeat', { preHandler: app.authenticate }, async request => {
    await prisma.session.update({
      where: { id: request.auth.sessionId },
      data: { lastSeenAt: new Date() },
    })
    return { ok: true }
  })

  /* ── تغيير الباسورد (إجباري لو باسورد مؤقت) ── */
  app.post('/change-password', { preHandler: app.authenticate }, async request => {
    const body = changePasswordSchema.parse(request.body ?? {})
    if (body.currentPassword === body.newPassword) {
      throw badRequest('الباسورد الجديد لازم يختلف عن الحالي')
    }

    const user = await prisma.user.findUniqueOrThrow({ where: { id: request.auth.userId } })
    const valid = await verifyPassword(body.currentPassword, user.passwordHash)
    if (!valid) throw badRequest('الباسورد الحالي غير صحيح')

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hashPassword(body.newPassword),
        mustChangePassword: false,
      },
    })
    return { ok: true }
  })
}
