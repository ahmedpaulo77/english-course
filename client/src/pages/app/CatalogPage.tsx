import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  ClockCounterClockwise,
  FilmStrip,
  PlayCircle,
  Stack,
} from '@phosphor-icons/react'
import { fetchLevels } from '@/lib/catalog-api'
import { levelCode, levelGradient } from '@/lib/level-style'
import { lastWatchedOverall, useProgressStore, watchedInLevel } from '@/store/progress'
import { useLangStore, useT } from '@/i18n'
import Reveal from '@/components/ui/Reveal'

/* صفحة الدروس: شبكة كروت للمستويات المتاحة للطالب.
   كل كارد بيفتح صفحة المستوى اللي فيها فيديوهاته.
   فوق فيه كارد "كمّل من حيث وقفت" لو الطالب بدأ أي درس قبل كده. */
export default function CatalogPage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight
  const watched = useProgressStore(state => state.watched)

  const levelsQuery = useQuery({ queryKey: ['levels'], queryFn: fetchLevels })
  const levels = levelsQuery.data ?? []
  const last = lastWatchedOverall(watched)

  const levelTitle = (level: { titleAr: string; titleEn: string }) =>
    lang === 'en' ? level.titleEn : level.titleAr

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">{t('catalog.title')}</h1>
        <p className="mt-1 text-ink-500">{t('catalog.subtitle')}</p>
      </div>

      {levelsQuery.isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map(item => (
            <div key={item} className="h-64 animate-pulse rounded-3xl bg-ink-300/30" />
          ))}
        </div>
      )}

      {levelsQuery.isError && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {t('catalog.error')}
        </p>
      )}

      {levelsQuery.isSuccess && levels.length === 0 && (
        <div className="rounded-2xl border border-dashed border-brand-300 bg-surface p-8 text-center">
          <FilmStrip size={40} weight="duotone" className="mx-auto text-brand-500" />
          <h2 className="mt-3 text-lg font-extrabold text-ink-900">{t('catalog.empty.title')}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-500">
            {t('catalog.empty.desc')}
          </p>
        </div>
      )}

      {levels.length > 0 && (
        <>
          {/* كمّل من حيث وقفت */}
          {last && (
            <Reveal>
              <Link
                to={`/app/watch/${last.videoId}`}
                className="group relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-brand-400/40 bg-gradient-to-br from-brand-600 via-brand-700 to-accent-800 p-6 text-white shadow-xl shadow-brand-900/20 transition hover:-translate-y-0.5"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -top-10 -end-6 h-40 w-40 animate-blob rounded-full bg-white/15 blur-2xl"
                />
                <div className="relative flex items-center gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 backdrop-blur">
                    <ClockCounterClockwise size={26} weight="fill" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold tracking-wide text-white/80">
                      {t('catalog.continue')}
                    </p>
                    <p className="mt-0.5 truncate text-lg font-extrabold">{last.title}</p>
                  </div>
                </div>
                <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 transition group-hover:gap-3">
                  <PlayCircle size={18} weight="fill" />
                  {t('catalog.continueCta')}
                  <Arrow size={15} />
                </span>
              </Link>
            </Reveal>
          )}

          {/* كروت المستويات */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {levels.map((level, index) => {
              const code = levelCode(level.order)
              const gradient = levelGradient(level.order)
              const available = level.accessibleVideoCount
              const done = Math.min(watchedInLevel(watched, level.id).length, available)
              const pct = available > 0 ? Math.round((done / available) * 100) : 0

              return (
                <Reveal key={level.id} delay={index * 80}>
                  <Link
                    to={`/app/levels/${level.id}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-2xl hover:shadow-brand-900/15"
                  >
                    <div className={`relative h-28 shrink-0 bg-gradient-to-br ${gradient}`}>
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(255,255,255,0.35),transparent_55%)]"
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -bottom-7 end-3 select-none text-8xl font-black leading-none text-white/20"
                      >
                        {code}
                      </span>
                      <span className="absolute start-5 top-5 grid h-12 w-12 place-items-center rounded-2xl bg-white/20 text-white backdrop-blur transition group-hover:scale-110">
                        <Stack size={24} weight="fill" />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-extrabold text-ink-900">
                          {levelTitle(level)}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            level.hasLevelGrant
                              ? 'bg-brand-50 text-brand-700'
                              : 'bg-sand-50 text-sand-500'
                          }`}
                        >
                          {level.hasLevelGrant ? t('catalog.fullAccess') : t('catalog.partialAccess')}
                        </span>
                      </div>

                      <p className="text-xs font-semibold text-ink-500">
                        {available} {t('catalog.videosLabel')}
                      </p>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-ink-300/40">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-1 text-xs font-bold">
                        <span className="text-ink-500">
                          {t('catalog.watchedLabel')} {done}/{available}
                        </span>
                        <span className="inline-flex items-center gap-1 text-brand-700 transition group-hover:gap-2">
                          {t('catalog.openLevel')}
                          <Arrow size={14} />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
