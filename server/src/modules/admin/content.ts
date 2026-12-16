import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { conflict, notFound } from '../../errors.js'
import { requireRole } from '../../auth/plugin.js'
import { audit } from '../../lib/audit.js'

/* ─── إدارة المحتوى: المستويات والفيديوهات (للأدمن فقط) ───
   الفيديوهات بتترفع يدويًا على Bunny، وهنا بس بنسجّل بياناتها:
   العنوان + المستوى + الترتيب + رقم الفيديو في Bunny (GUID). */

const createVideoSchema = z.object({
  title: z.string().trim().min(2, 'اكتب عنوان الفيديو'),
  levelId: z.string().min(1, 'اختر المستوى'),
  bunnyGuid: z.string().trim().min(1, 'اكتب رقم الفيديو في Bunny'),
  order: z.coerce.number().int().positive().optional(),
  source: z.enum(['BUNNY']).default('BUNNY'),
  durationSeconds: z.coerce.number().int().positive().optional(),
  thumbnailUrl: z.string().trim().url('رابط الصورة غير صحيح').optional(),
})

const updateVideoSchema = createVideoSchema.partial()

const listVideosQuery = z.object({
  levelId: z.string().optional(),
  search: z.string().trim().optional(),
})

function videoDto(v: {
  id: string
  title: string
  bunnyGuid: string
  order: number
  source: string
  durationSeconds: number | null
  thumbnailUrl: string | null
  levelId: string
  level?: { id: string; titleAr: string; order: number } | null
}) {
  return {
    id: v.id,
    title: v.title,
    bunnyGuid: v.bunnyGuid,
    order: v.order,
    source: v.source,
    durationSeconds: v.durationSeconds,
    thumbnailUrl: v.thumbnailUrl,
    levelId: v.levelId,
    level: v.level ?? undefined,
  }
}

export async function adminContentRoutes(app: FastifyInstance) {
  const adminOnly = requireRole('ADMIN')
  const guards = [app.authenticate, adminOnly]

  /* ── المستويات (مع عدد الفيديوهات) ── */
  app.get('/levels', { preHandler: guards }, async () => {
    const levels = await prisma.level.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { videos: true } } },
    })
    return {
      levels: levels.map(l => ({
        id: l.id,
        slug: l.slug,
        titleAr: l.titleAr,
        titleEn: l.titleEn,
        order: l.order,
        videoCount: l._count.videos,
      })),
    }
  })

  /* ── عرض/بحث الفيديوهات ── */
  app.get('/videos', { preHandler: guards }, async request => {
    const q = listVideosQuery.parse(request.query ?? {})
    const videos = await prisma.video.findMany({
      where: {
        ...(q.levelId ? { levelId: q.levelId } : {}),
        ...(q.search ? { title: { contains: q.search, mode: 'insensitive' as const } } : {}),
      },
      orderBy: [{ level: { order: 'asc' } }, { order: 'asc' }],
      include: { level: { select: { id: true, titleAr: true, order: true } } },
    })
    return { videos: videos.map(videoDto) }
  })

  /* ── إضافة فيديو ── */
  app.post('/videos', { preHandler: guards }, async request => {
    const body = createVideoSchema.parse(request.body ?? {})

    const level = await prisma.level.findUnique({ where: { id: body.levelId } })
    if (!level) throw notFound('المستوى غير موجود')

    // لو مفيش ترتيب محدّد، نحطه في آخر المستوى.
    let order = body.order
    if (order === undefined) {
      const max = await prisma.video.aggregate({
        where: { levelId: body.levelId },
        _max: { order: true },
      })
      order = (max._max.order ?? 0) + 1
    } else {
      const clash = await prisma.video.findFirst({
        where: { levelId: body.levelId, order },
      })
      if (clash) throw conflict(`فيه فيديو بنفس الترتيب (${order}) في المستوى ده`)
    }

    const video = await prisma.video.create({
      data: {
        title: body.title,
        levelId: body.levelId,
        bunnyGuid: body.bunnyGuid,
        order,
        source: body.source,
        durationSeconds: body.durationSeconds ?? null,
        thumbnailUrl: body.thumbnailUrl ?? null,
      },
      include: { level: { select: { id: true, titleAr: true, order: true } } },
    })

    await audit(request.auth, 'video.create', {
      type: 'VIDEO',
      id: video.id,
      meta: { title: video.title, levelId: video.levelId },
    })

    return { video: videoDto(video) }
  })

  /* ── تعديل فيديو ── */
  app.patch('/videos/:id', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    const body = updateVideoSchema.parse(request.body ?? {})

    const current = await prisma.video.findUnique({ where: { id } })
    if (!current) throw notFound('الفيديو غير موجود')

    const levelId = body.levelId ?? current.levelId
    const order = body.order ?? current.order

    if (levelId !== current.levelId || order !== current.order) {
      const clash = await prisma.video.findFirst({
        where: { levelId, order, NOT: { id } },
      })
      if (clash) throw conflict(`فيه فيديو بنفس الترتيب (${order}) في المستوى ده`)
    }

    const video = await prisma.video.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        levelId,
        order,
        ...(body.bunnyGuid !== undefined ? { bunnyGuid: body.bunnyGuid } : {}),
        ...(body.source !== undefined ? { source: body.source } : {}),
        ...(body.durationSeconds !== undefined ? { durationSeconds: body.durationSeconds } : {}),
        ...(body.thumbnailUrl !== undefined ? { thumbnailUrl: body.thumbnailUrl } : {}),
      },
      include: { level: { select: { id: true, titleAr: true, order: true } } },
    })

    await audit(request.auth, 'video.update', { type: 'VIDEO', id, meta: { changes: body } })
    return { video: videoDto(video) }
  })

  /* ── حذف فيديو ── */
  app.delete('/videos/:id', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    const video = await prisma.video.findUnique({ where: { id } })
    if (!video) throw notFound('الفيديو غير موجود')

    await prisma.video.delete({ where: { id } })
    await audit(request.auth, 'video.delete', { type: 'VIDEO', id, meta: { title: video.title } })
    return { ok: true }
  })
}
