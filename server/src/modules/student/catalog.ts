import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { prisma } from '../../db.js'
import { env } from '../../env.js'
import { forbidden } from '../../errors.js'
import { createPlaybackUrl } from '../../lib/bunny.js'

/* ─── واجهات الطالب: المستويات والفيديوهات المتاحة + رابط التشغيل ───

   مبدأ مهم: الطالب يشوف بس اللي عنده صلاحية عليه، والقاعدة دي بتتطبّق
   في السيرفر مش في الواجهة. صلاحية الفيديو تتحقق لو الطالب عنده:
     - صلاحية مستوى كامل (LevelGrant) => كل فيديوهات المستوى، أو
     - صلاحية فيديو معيّن (VideoGrant).
   كل المسارات دي محمية بـ app.authenticate => لازم جلسة سارية وحساب مفعّل. */

/** شرط "الفيديو متاح للطالب": صلاحية المستوى أو صلاحية الفيديو نفسه. */
function accessibleVideoWhere(userId: string) {
  return {
    OR: [
      { level: { levelGrants: { some: { userId } } } },
      { videoGrants: { some: { userId } } },
    ],
  }
}

const listVideosQuery = z.object({
  levelId: z.string().optional(),
})

export async function studentCatalogRoutes(app: FastifyInstance) {
  const guards = [app.authenticate]

  /* ── المستويات اللي فيها فيديوهات متاحة للطالب ── */
  app.get('/levels', { preHandler: guards }, async request => {
    const userId = request.auth.userId
    const levels = await prisma.level.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: { select: { videos: true } },
        videos: { where: accessibleVideoWhere(userId), select: { id: true } },
        levelGrants: { where: { userId }, select: { id: true } },
      },
    })

    return {
      levels: levels
        .map(l => ({
          id: l.id,
          slug: l.slug,
          titleAr: l.titleAr,
          titleEn: l.titleEn,
          order: l.order,
          hasLevelGrant: l.levelGrants.length > 0,
          accessibleVideoCount: l.videos.length,
          totalVideoCount: l._count.videos,
        }))
        // نعرض بس المستويات اللي فيها حاجة متاحة فعلًا.
        .filter(l => l.accessibleVideoCount > 0),
    }
  })

  /* ── الفيديوهات المتاحة (مع فلترة اختيارية بالمستوى) ── */
  app.get('/videos', { preHandler: guards }, async request => {
    const q = listVideosQuery.parse(request.query ?? {})
    const userId = request.auth.userId

    const videos = await prisma.video.findMany({
      where: {
        AND: [accessibleVideoWhere(userId), ...(q.levelId ? [{ levelId: q.levelId }] : [])],
      },
      orderBy: [{ level: { order: 'asc' } }, { order: 'asc' }],
      include: { level: { select: { id: true, titleAr: true, order: true } } },
    })

    return {
      videos: videos.map(v => ({
        id: v.id,
        title: v.title,
        order: v.order,
        durationSeconds: v.durationSeconds,
        thumbnailUrl: v.thumbnailUrl,
        level: v.level,
      })),
    }
  })

  /* ── رابط تشغيل الفيديو (أهم مسار) ──
     الخطوات بالترتيب:
       1) الجلسة سارية          (app.authenticate)
       2) الحساب مفعّل          (app.authenticate)
       3) الطالب عنده صلاحية     (الشرط تحت)
       4) نولّد رابط Bunny موقّع بمدة قصيرة */
  app.get('/videos/:id/playback', { preHandler: guards }, async request => {
    const { id } = request.params as { id: string }
    const userId = request.auth.userId

    const video = await prisma.video.findFirst({
      where: { AND: [{ id }, accessibleVideoWhere(userId)] },
      include: { level: { select: { id: true, titleAr: true, order: true } } },
    })

    // إما الفيديو مش موجود أو الطالب مالهوش صلاحية — بنرجّع "ممنوع" في الحالتين
    // عشان مانقولش لطالب من غير صلاحية إن الفيديو موجود أصلاً.
    if (!video) throw forbidden('مالكش صلاحية على الفيديو ده')

    const { embedUrl, expiresAt } = createPlaybackUrl(
      video.bunnyGuid,
      env.BUNNY_PLAYBACK_TTL_MINUTES,
    )

    return {
      video: {
        id: video.id,
        title: video.title,
        order: video.order,
        durationSeconds: video.durationSeconds,
        level: video.level,
      },
      playback: {
        provider: video.source, // 'BUNNY'
        embedUrl,
        expiresAt,
      },
    }
  })
}
