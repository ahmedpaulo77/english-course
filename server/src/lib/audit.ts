import { prisma } from '../db.js'
import type { AuthContext } from '../auth/types.js'

/* سجل أفعال الأدمن (AdminLog).

   بنسجّل كل إجراء مهم بتعمله المدرسة: إنشء طالب، إيقاف، إعادة باسورد،
   إعطاء صلاحية، إضافة فيديو... إلخ. عشان يبقى فيه أثر لو حصل أي لبس.

   مهم: التسجيل ده "fire-and-forget" — لو فشل لأي سبب، مش بنوقف الطلب الأصلي. */
export async function audit(
  admin: AuthContext,
  action: string,
  target?: { type?: string; id?: string; meta?: Record<string, unknown> },
) {
  try {
    await prisma.adminLog.create({
      data: {
        adminId: admin.userId,
        action,
        targetType: target?.type ?? null,
        targetId: target?.id ?? null,
        meta: target?.meta ? (target.meta as object) : undefined,
      },
    })
  } catch {
    // نتجاهل فشل السجل عشان مايعطّلش العملية الأساسية.
  }
}
