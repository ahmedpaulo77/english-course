import type { FastifyInstance, FastifyRequest } from 'fastify'
import { prisma } from '../db.js'
import { AppError, forbidden, unauthorized } from '../errors.js'
import { isSessionActive } from './session.js'
import type { AuthContext, Role } from './types.js'

/* المسارات المسموح بها لو الطالب لسه على باسورد مؤقت.
   كل حاجة تانية تتقفل لحد ما يغيّر الباسورد. */
const PASSWORD_CHANGE_ALLOWED = new Set([
  '/api/auth/me',
  '/api/auth/change-password',
  '/api/auth/logout',
  '/api/auth/refresh',
  '/api/auth/heartbeat',
])

/* registerAuth بتضيف دالة authenticate على التطبيق.
   أي مسار محمي بيستخدمها كـ preHandler. */
export function registerAuth(app: FastifyInstance) {
  app.decorate('authenticate', async (request: FastifyRequest) => {
    try {
      await request.jwtVerify()
    } catch {
      throw unauthorized('الجلسة غير صالحة أو منتهية')
    }

    const payload = request.user
    if (!payload || payload.type !== 'access') {
      throw unauthorized('توكن الدخول غير صالح')
    }

    // نتأكد إن الجلسة نفسها لسه شغالة (مش متصفّرة + منتهتش بالخمول).
    const session = await prisma.session.findUnique({ where: { id: payload.sid } })
    if (!session || session.userId !== payload.sub) {
      throw unauthorized('الجلسة غير صالحة')
    }
    if (!isSessionActive(session)) {
      throw unauthorized('انتهت الجلسة، سجّل الدخول من جديد')
    }

    const user = await prisma.user.findUnique({ where: { id: session.userId } })
    if (!user || user.status !== 'ACTIVE') {
      throw unauthorized('الحساب غير مفعّل')
    }

    /* تحديث آخر نشاط، بس مش مع كل طلب — كل دقيقة كفاية (تقليل الكتابة على الداتابيز).
       الـ heartbeat من الصفحة هو اللي بيحافظ على الجلسة وقت مشاهدة الفيديو. */
    if (Date.now() - session.lastSeenAt.getTime() > 60_000) {
      await prisma.session.update({
        where: { id: session.id },
        data: { lastSeenAt: new Date() },
      })
    }

    if (user.mustChangePassword) {
      const path = (request.raw.url ?? '').split('?')[0]
      if (!PASSWORD_CHANGE_ALLOWED.has(path)) {
        throw new AppError(403, 'PASSWORD_CHANGE_REQUIRED', 'لازم تغيّر الباسورد المؤقت الأول')
      }
    }

    const auth: AuthContext = {
      userId: user.id,
      sessionId: session.id,
      role: user.role,
      loginId: user.loginId,
      name: user.name,
    }
    request.auth = auth
  })
}

/** يستخدم للسماح للمسار لأدوار معيّنة بس (مثلاً الأدمن). */
export const requireRole =
  (...roles: Role[]) =>
  async (request: FastifyRequest) => {
    if (!request.auth) throw unauthorized()
    if (!roles.includes(request.auth.role)) throw forbidden()
  }
