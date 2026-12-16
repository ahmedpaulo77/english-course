import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { badRequest, conflict, notFound } from '../../errors.js'
import { generateTemporaryPassword, hashPassword } from '../../auth/password.js'
import { isSessionActive, revokeUserSessions } from '../../auth/session.js'
import { requireRole } from '../../auth/plugin.js'
import { audit } from '../../lib/audit.js'

/* ─── كل مسارات إدارة الطلاب (للأدمن فقط) ───
   إنشاء / عرض وبحث / تعديل / إيقاف / إعادة باسورد / تصفير جلسات / صلاحيات. */

const loginIdPattern = /^[A-Za-z0-9_-]+$/

const createSchema = z.object({
  name: z.string().trim().min(2, 'اكتب اسم الطالب'),
  loginId: z
    .string()
    .trim()
    .min(3, 'رقم الدخول لازم 3 حروف على الأقل')
    .max(40)
    .regex(loginIdPattern, 'رقم الدخول بحروف إنجليزية وأرقام ورموز _ و - بس'),
  phone: z.string().trim().min(5, 'رقم الموبايل غير صحيح').max(20).optional(),
  // لو الأدمن مدخلش باسورد، هنولّد واحد مؤقت ونرجّعه.
  password: z.string().min(6, 'الباسورد لازم 6 حروف على الأقل').optional(),
})

const updateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  phone: z.string().trim().min(5).max(20).nullable().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
})

const resetPasswordSchema = z.object({
  password: z.string().min(6, 'الباسورد لازم 6 حروف على الأقل').optional(),
})

const grantsSchema = z.object({
  levelIds: z.array(z.string()).default([]),
  videoIds: z.array(z.string()).default([]),
})

const listQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
})

type StudentRow = {
  id: string
  loginId: string
  name: string
  phone: string | null
  status: string
  mustChangePassword: boolean
  createdAt: Date
}

function studentDto(s: StudentRow) {
  return {
    id: s.id,
    loginId: s.loginId,
    name: s.name,
    phone: s.phone,
    status: s.status,
    mustChangePassword: s.mustChangePassword,
    createdAt: s.createdAt.toISOString(),
  }
}

/** نتأكد إن الطالب موجود ودوره STUDENT قبل أي تعديل. */
async function findStudent(id: string) {
  const student = await prisma.user.findFirst({ where: { id, role: 'STUDENT' } })
  if (!student) throw notFound('الطالب غير موجود')
  return student
}

export async function adminStudentRoutes(app: FastifyInstance) {
  const adminOnly = requireRole('ADMIN')
  const guards = [app.authenticate, adminOnly]

  /* ── عرض/بحث الطلاب ── */
  app.get('/students', { preHandler: guards }, async request => {
    const q = listQuerySchema.parse(request.query ?? {})
    const where = {
      role: 'STUDENT' as const,
      ...(q.search
        ? {
            OR: [
              { name: { contains: q.search, mode: 'insensitive' as const } },
              { loginId: { contains: q.search, mode: 'insensitive' as const } },
              { phone: { contains: q.search } },
            ],
          }
        : {}),
    }

    const [total, rows] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
        include: {
          _count: { select: { levelGrants: true, videoGrants: true } },
          sessions: { select: { revokedAt: true, expiresAt: true, lastSeenAt: true } },
        },
      }),
    ])

    const students = rows.map(row => ({
      ...studentDto(row),
      levelGrantCount: row._count.levelGrants,
      videoGrantCount: row._count.videoGrants,
      // "متصل دلوقتي" يعني فيه جلسة شغالة فعلًا (مش منتهية بالخمول).
      online: row.sessions.some(isSessionActive),
    }))

    return { students, total, page: q.page, pageSize: q.pageSize }
  })

  /* ── تفاصيل طالب + صلاحياته ── */
  app.get('/students/:id', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    const student = await findStudent(id)

    const [levelGrants, videoGrants] = await Promise.all([
      prisma.levelGrant.findMany({
        where: { userId: id },
        include: { level: { select: { id: true, slug: true, titleAr: true, order: true } } },
      }),
      prisma.videoGrant.findMany({
        where: { userId: id },
        include: {
          video: {
            select: {
              id: true,
              title: true,
              order: true,
              level: { select: { id: true, titleAr: true, order: true } },
            },
          },
        },
      }),
    ])

    return {
      student: studentDto(student),
      levelGrants: levelGrants.map(g => g.level),
      videoGrants: videoGrants.map(g => ({ id: g.video.id, title: g.video.title, order: g.video.order, level: g.video.level })),
    }
  })

  /* ── إنشاء طالب ── */
  app.post('/students', { preHandler: guards }, async request => {
    const body = createSchema.parse(request.body ?? {})

    const existing = await prisma.user.findUnique({ where: { loginId: body.loginId } })
    if (existing) throw conflict('رقم الدخول ده مستخدم بالفعل')

    const temporaryPassword = body.password ?? generateTemporaryPassword()
    const student = await prisma.user.create({
      data: {
        role: 'STUDENT',
        loginId: body.loginId,
        name: body.name,
        phone: body.phone ?? null,
        passwordHash: await hashPassword(temporaryPassword),
        status: 'ACTIVE',
        // أي حساب جديد بيدخل بباسورد مؤقت => لازم يغيّره أول دخول.
        mustChangePassword: true,
      },
    })

    await audit(request.auth, 'student.create', {
      type: 'USER',
      id: student.id,
      meta: { loginId: student.loginId, name: student.name },
    })

    return { student: studentDto(student), temporaryPassword }
  })

  /* ── تعديل بيانات / تفعيل وإيقاف ── */
  app.patch('/students/:id', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    const body = updateSchema.parse(request.body ?? {})
    const student = await findStudent(id)

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    })

    // لو أوقفناه، نطرده فورًا من أي جهاز مفتوح.
    if (body.status === 'INACTIVE' && student.status !== 'INACTIVE') {
      await revokeUserSessions(id)
    }

    await audit(request.auth, 'student.update', {
      type: 'USER',
      id,
      meta: { changes: body },
    })

    return { student: studentDto(updated) }
  })

  /* ── إعادة ضبط الباسورد (باسورد مؤقت جديد) ── */
  app.post('/students/:id/reset-password', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    const body = resetPasswordSchema.parse(request.body ?? {})
    await findStudent(id)

    const temporaryPassword = body.password ?? generateTemporaryPassword()
    await prisma.user.update({
      where: { id },
      data: {
        passwordHash: await hashPassword(temporaryPassword),
        mustChangePassword: true,
      },
    })
    // نصفّر جلساته عشان يدخل بالباسورد الجديد.
    await revokeUserSessions(id)

    await audit(request.auth, 'student.reset_password', { type: 'USER', id })
    return { ok: true, temporaryPassword }
  })

  /* ── تصفير الجلسات (خروج من كل الأجهزة) ── */
  app.post('/students/:id/reset-sessions', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    await findStudent(id)

    const count = await revokeUserSessions(id)
    await audit(request.auth, 'student.reset_sessions', { type: 'USER', id, meta: { count } })
    return { ok: true, revoked: count }
  })

  /* ── إعطاء/سحب الصلاحيات (نستبدل الصلاحيات القديمة بالكامل) ── */
  app.put('/students/:id/grants', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    const body = grantsSchema.parse(request.body ?? {})
    await findStudent(id)

    // نتأكد إن المستويات والفيديوهات المطلوبة موجودة فعلًا.
    const [levels, videos] = await Promise.all([
      prisma.level.findMany({ where: { id: { in: body.levelIds } }, select: { id: true } }),
      prisma.video.findMany({ where: { id: { in: body.videoIds } }, select: { id: true } }),
    ])
    if (levels.length !== body.levelIds.length) throw badRequest('فيه مستوى غير موجود')
    if (videos.length !== body.videoIds.length) throw badRequest('فيه فيديو غير موجود')

    await prisma.$transaction([
      prisma.levelGrant.deleteMany({ where: { userId: id } }),
      prisma.videoGrant.deleteMany({ where: { userId: id } }),
      prisma.levelGrant.createMany({
        data: body.levelIds.map(levelId => ({ userId: id, levelId })),
        skipDuplicates: true,
      }),
      prisma.videoGrant.createMany({
        data: body.videoIds.map(videoId => ({ userId: id, videoId })),
        skipDuplicates: true,
      }),
    ])

    await audit(request.auth, 'student.set_grants', {
      type: 'USER',
      id,
      meta: { levelIds: body.levelIds.length, videoIds: body.videoIds.length },
    })

    return { ok: true, levelCount: body.levelIds.length, videoCount: body.videoIds.length }
  })
}
