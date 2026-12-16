import type { Role as PrismaRole } from '../generated/prisma/client.js'

/* الأنواع المشتركة للمصادقة. */

export type Role = PrismaRole

/** اللي بيتحط على الطلب بعد التحقق: مين المستخدم وأي جلسة بيدخل منها. */
export interface AuthContext {
  userId: string
  sessionId: string
  role: Role
  loginId: string
  name: string
}

/** محتوى توكن الدخول (access token). */
export interface JwtPayload {
  sub: string // = userId
  sid: string // = sessionId (للتحقق إن الجلسة لسه شغالة)
  role: Role
  type: 'access'
}

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'الإدارة',
  STUDENT: 'طالب',
}
