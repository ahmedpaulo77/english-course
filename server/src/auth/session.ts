import { createHash, randomBytes } from 'node:crypto'
import { prisma } from '../db.js'
import { env } from '../env.js'

/* منطق الجلسات (قاعدة الجهاز الواحد + انتهاء بالخمول).

   الفكرة ببساطة:
   - كل تسجيل دخول بيعمل "صف" في جدول Session، فيه آخر وقت نشاط (lastSeenAt).
   - الجلسة شغالة (active) لو: مش متصفّرة + لسه في صلاحيتها + مامرّش عليها وقت خمول.
   - لو الجلسة قعدت من غير نشاط SESSION_IDLE_MINUTES دقيقة => تعتبر خلصت.
*/

export const sha256hex = (value: string) => createHash('sha256').update(value).digest('hex')

const idleMs = () => env.SESSION_IDLE_MINUTES * 60 * 1000

type SessionRow = {
  revokedAt: Date | null
  expiresAt: Date
  lastSeenAt: Date
}

/** هل الجلسة دي شغالة دلوقتي؟ */
export function isSessionActive(session: SessionRow): boolean {
  const now = Date.now()
  if (session.revokedAt) return false
  if (session.expiresAt.getTime() <= now) return false
  if (now - session.lastSeenAt.getTime() > idleMs()) return false
  return true
}

/** يرجّع الجلسة الشغالة للمستخدم (لو موجودة)، وبيصفّر أي جلسة خمول قديمة. */
export async function findActiveSession(userId: string) {
  const session = await prisma.session.findFirst({
    where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { lastSeenAt: 'desc' },
  })
  if (!session) return null

  if (!isSessionActive(session)) {
    // جلسة قديمة مات فيها النشاط — نصفّرها ونقول مفيش جلسة شغالة.
    await prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    })
    return null
  }
  return session
}

/** ينشئ صف جلسة جديد ويرجّع الـ refresh token الخام (اللي هيتخزّن عند العميل). */
export async function createSessionRow(input: {
  userId: string
  deviceId?: string | null
  userAgent?: string | null
  ip?: string | null
}) {
  const refreshToken = randomBytes(48).toString('base64url')
  const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000)

  const session = await prisma.session.create({
    data: {
      userId: input.userId,
      refreshTokenHash: sha256hex(refreshToken),
      deviceId: input.deviceId ?? null,
      userAgent: input.userAgent ?? null,
      ip: input.ip ?? null,
      lastSeenAt: new Date(),
      expiresAt,
    },
  })

  return { session, refreshToken }
}

/** يصفّر جلسة معيّنة (خروج أو تصفير من الأدمن). */
export async function revokeSession(sessionId: string) {
  await prisma.session.updateMany({
    where: { id: sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
}

/** يصفّر كل جلسات مستخدم (بتستخدمها الأدمن في "تصفير الجلسات"). */
export async function revokeUserSessions(userId: string) {
  const result = await prisma.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
  return result.count
}
