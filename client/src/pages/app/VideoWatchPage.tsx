import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, WarningCircle } from '@phosphor-icons/react'
import { ApiError } from '@/lib/api'
import { fetchPlayback } from '@/lib/catalog-api'
import { useProgressStore } from '@/store/progress'
import { useLangStore, useT } from '@/i18n'

/* صفحة مشاهدة الفيديو.

   الرابط (embedUrl) بيتولّد من السيرفر بعد ما يتأكد إن للطالب صلاحية،
   وبيبعتلنا رابط Bunny موقّع بمدة قصيرة. إحنا هنا بس بنعرضه في iframe.
   مفيش أي رابط دائم للفيديو — كل مرة بندخل الصفحة بناخد رابط جديد. */
export default function VideoWatchPage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const { id = '' } = useParams()
  const markWatched = useProgressStore(state => state.markWatched)

  const query = useQuery({
    queryKey: ['playback', id],
    queryFn: () => fetchPlayback(id),
    enabled: id.length > 0,
    // الرابط موقّع وينتهي، فمش عايزين نسخة قديمة من الكاش.
    staleTime: 0,
    gcTime: 0,
    retry: false,
  })

  // أول ما الفيديو يشتغل بنسجّله في متابعة المشاهدة (محليًا).
  useEffect(() => {
    if (query.data) {
      const { id: videoId, title, level } = query.data.video
      markWatched(videoId, level.id, title)
    }
  }, [query.data, markWatched])

  const Back = lang === 'ar' ? ArrowRight : ArrowLeft
  const noAccess = query.error instanceof ApiError && (query.error.status === 403 || query.error.status === 404)
  const backTo = query.data ? `/app/levels/${query.data.video.level.id}` : '/app/catalog'

  return (
    <div className="space-y-6">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-500 transition hover:text-brand-700"
      >
        <Back size={16} />
        {t('level.back')}
      </Link>

      {query.isLoading && (
        <div className="aspect-video w-full animate-pulse rounded-2xl bg-ink-300/40" />
      )}

      {query.isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-5 py-6 text-center">
          <WarningCircle size={34} weight="duotone" className="mx-auto text-red-500" />
          <p className="mt-3 text-sm font-semibold text-red-700 dark:text-red-300">
            {noAccess ? t('watch.noAccess') : t('watch.error')}
          </p>
        </div>
      )}

      {query.isSuccess && (
        <>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg">
            <iframe
              src={query.data.playback.embedUrl}
              title={query.data.video.title}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              {t('watch.level')} {query.data.video.level.order} · {t('watch.lesson')} {query.data.video.order}
            </span>
            <h1 className="mt-3 text-xl font-extrabold text-ink-900 sm:text-2xl">
              {query.data.video.title}
            </h1>
          </div>
        </>
      )}
    </div>
  )
}
