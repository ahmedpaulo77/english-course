import type { FastifyInstance } from 'fastify'
import { ZodError } from 'zod'

/* خطأ متوقّع من التطبيق: يحمل كود HTTP وكوداً نصياً ورسالة عربية للمستخدم. */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export const badRequest = (message = 'طلب غير صالح') => new AppError(400, 'BAD_REQUEST', message)
export const unauthorized = (message = 'يجب تسجيل الدخول') =>
  new AppError(401, 'UNAUTHORIZED', message)
export const forbidden = (message = 'لا تملك صلاحية لهذا الإجراء') =>
  new AppError(403, 'FORBIDDEN', message)
export const notFound = (message = 'العنصر غير موجود') => new AppError(404, 'NOT_FOUND', message)
export const conflict = (message = 'هذه القيمة مستخدمة بالفعل') => new AppError(409, 'CONFLICT', message)

/* معالج أخطاء موحّد: يحوّل كل الأخطاء إلى شكل JSON ثابت. */
export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      return reply
        .status(error.statusCode)
        .send({ error: { code: error.code, message: error.message } })
    }

    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: { code: 'VALIDATION_ERROR', message: 'بيانات غير صحيحة', details: error.issues },
      })
    }

    /* حد المعدل (@fastify/rate-limit) يرمي خطأ بحالة 429. */
    if ((error as { statusCode?: number }).statusCode === 429) {
      return reply
        .status(429)
        .send({ error: { code: 'RATE_LIMITED', message: 'محاولات كثيرة، حاول بعد قليل' } })
    }

    /* أي خطأ تاني من Fastify حالته 4xx (زي 415 نوع محتوى غير مدعوم، أو 400 صيغة JSON غلط)
       نرجّعه بحالته الصح — مش بنعمله 500. */
    const statusCode = (error as { statusCode?: number }).statusCode
    if (statusCode && statusCode >= 400 && statusCode < 500) {
      const message = (error as { message?: string }).message ?? 'طلب غير صالح'
      return reply.status(statusCode).send({
        error: { code: (error as { code?: string }).code ?? 'REQUEST_ERROR', message },
      })
    }

    app.log.error(error)
    return reply
      .status(500)
      .send({ error: { code: 'INTERNAL_ERROR', message: 'حدث خطأ غير متوقع' } })
  })
}
