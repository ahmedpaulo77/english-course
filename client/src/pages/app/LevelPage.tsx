import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  FilmStrip,
  PlayCircle,
} from '@phosphor-icons/react'
import { fetchLevels, fetchVideos, formatDuration } from '@/lib/catalog-api'
import { levelCode, levelGradient } from '@/lib/level-style'
import { useProgressStore } from '@/store/progress'
import { useLangStore, useT } from '@/i18n'
import Reveal from '@/components/ui/Reveal'

/* صفحة المستوى: بتعرض كل فيديوهات المستوى اللي الطالب عنده صلاحية عليها،
   مع كارد "الدرس الجاي" المميّز، وشريط تقدّم محلي (الفيديوهات اللي اتفرج عليها). */
export default function LevelPage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const { levelId = '' } = useParams()
  const watched = useProgressStore(state => state.watched)
  const Back = lang === 'ar' ? ArrowRight : ArrowLeft
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight

  const levelsQuery = useQuery({ queryKey: ['levels'], queryFn: fetchLevels })
  const level = (levelsQuery.data ?? []).find(item => item.id === levelId) ?? null

  const videosQuery = useQuery({
    queryKey: ['videos', levelId],
    queryFn: () => fetchVideos(levelId),
    enabled: levelId.length > 0,
  })
  const videos = videosQuery.data ?? []

  const available = level?.accessibleVideoCount ?? videos.length
  const done = videos.filter(video => watched[video.id]).length
  const pct = available > 0 ? Math.round((done / available) * 100) : 0
  const nextVideo = videos.find(video => !watched[video.id]) ?? null

  const title = level ? (lang === 'en' ? level.titleEn : level.titleAr) : ''
  const code = level ? levelCode(level.order) : ''
  const gradient = level ? levelGradient(level.order) : 'from-brand-500 to-accent-700'

  return (
    <div className="space-y-6">
      <Link
        to="/app/catalog"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-500 transition hover:text-brand-700"
      >
        <Back size={16} />
        {t('level.back')}
      </Link>

      {levelsQuery.isSuccess && !level && (
        <div className="rounded-2xl border border-dashed border-brand-300 bg-surface p-8 text-center">
          <FilmStrip size={38} weight="duotone" className="mx-auto text-brand-500" />
          <p className="mt-3 font-bold text-ink-900">{t('level.notFound')}</p>
        </div>
      )}

      {/* هيدر المستوى */}
      {level && (
        <Reveal>
          <div
            className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} p-7 text-white shadow-xl`}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -top-10 -end-6 h-48 w-48 animate-blob rounded-full bg-white/15 blur-2xl"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-12 end-4 select-none text-[9rem] font-black leading-none text-white/15"
            >
              {code}
            </span>
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-xs font-bold backdrop-blur">
                {code} · {t('watch.level')} {level.order}
              </span>
              <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{title}</h1>

              <div className="mt-6 max-w-md">
                <div className="flex items-center justify-between text-xs font-bold text-white/90">
                  <span>
                    {t('catalog.watchedLabel')} {done} / {available}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      )}

      {/* الدرس الجاي */}
      {nextVideo && (
        <Reveal>
          <Link
            to={`/app/watch/${nextVideo.id}`}
            className="group flex flex-col gap-4 overflow-hidden rounded-3xl border border-line bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-xl sm:flex-row sm:items-center"
          >
            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl sm:w-64">
              {nextVideo.thumbnailUrl ? (
                <img
                  src={nextVideo.thumbnailUrl}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className={`grid h-full w-full place-items-center bg-gradient-to-br ${gradient}`}>
                  <PlayCircle size={38} weight="fill" className="text-white/90" />
                </div>
              )}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"
              />
            </div>

            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                <PlayCircle size={14} weight="fill" />
                {t('level.nextUp')}
              </span>
              <h2 className="mt-2 line-clamp-2 text-lg font-extrabold text-ink-900">
                {nextVideo.title}
              </h2>
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500">
                <Clock size={14} />
                {formatDuration(nextVideo.durationSeconds)}
              </span>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white transition group-hover:gap-3 group-hover:bg-brand-700">
              {t('level.watch')}
              <Arrow size={15} />
            </span>
          </Link>
        </Reveal>
      )}

      {/* فيديوهات المستوى */}
      <div className="pt-2">
        <h2 className="text-lg font-extrabold text-ink-900">{t('level.videos')}</h2>

        {videosQuery.isLoading && <p className="mt-3 text-ink-500">{t('catalog.loading')}</p>}

        {videosQuery.isError && (
          <p className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {t('catalog.error')}
          </p>
        )}

        {videosQuery.isSuccess && videos.length === 0 && (
          <p className="mt-3 text-ink-500">{t('level.empty')}</p>
        )}

        {videos.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video, index) => {
              const isWatched = Boolean(watched[video.id])
              return (
                <Reveal key={video.id} delay={index * 60}>
                  <Link
                    to={`/app/watch/${video.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl"
                  >
                    <div className="relative aspect-video overflow-hidden">
                      {video.thumbnailUrl ? (
                        <img
                          src={video.thumbnailUrl}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className={`grid h-full w-full place-items-center bg-gradient-to-br ${gradient}`}
                        >
                          <PlayCircle size={36} weight="fill" className="text-white/90" />
                        </div>
                      )}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                      />
                      <span className="absolute start-2 top-2 rounded-lg bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                        {t('watch.lesson')} {video.order}
                      </span>
                      {isWatched && (
                        <span className="absolute end-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-brand-600 text-white shadow">
                          <CheckCircle size={16} weight="fill" />
                        </span>
                      )}
                      <span className="absolute bottom-2 end-2 rounded-lg bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                        {formatDuration(video.durationSeconds)}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="line-clamp-2 text-sm font-bold leading-snug text-ink-900 transition group-hover:text-brand-700">
                        {video.title}
                      </h3>
                      <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500">
                        {isWatched ? (
                          <>
                            <CheckCircle size={14} weight="fill" className="text-brand-500" />
                            {t('level.watchedBadge')}
                          </>
                        ) : (
                          <>
                            <PlayCircle size={14} weight="fill" className="text-brand-500" />
                            {t('level.watch')}
                          </>
                        )}
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
