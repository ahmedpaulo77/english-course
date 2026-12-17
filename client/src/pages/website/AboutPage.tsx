import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  ChalkboardTeacher,
  House,
  LockKey,
  Play,
  PlayCircle,
  Target,
  Timer,
  ArrowsDownUp,
  WhatsappLogo,
  ArrowRight as ArrowRightIcon,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import Reveal from '@/components/ui/Reveal'
import { useT, useLangStore } from '@/i18n'
import { whatsappLink } from '@/lib/brand'
import { assetUrl } from '@/lib/assets'

/* ─── Level journey data ─────────────────────────────────── */
const JOURNEY = [
  {
    code: 'A1',
    nameKey: 'levels.1.name' as const,
    descKey: 'levels.1.desc' as const,
    from: 'from-emerald-400',
    to: 'to-teal-600',
    ring: 'ring-emerald-300/50',
    glow: 'shadow-emerald-500/30',
  },
  {
    code: 'A2',
    nameKey: 'levels.2.name' as const,
    descKey: 'levels.2.desc' as const,
    from: 'from-sky-400',
    to: 'to-indigo-600',
    ring: 'ring-sky-300/50',
    glow: 'shadow-sky-500/30',
  },
  {
    code: 'B1',
    nameKey: 'levels.3.name' as const,
    descKey: 'levels.3.desc' as const,
    from: 'from-teal-400',
    to: 'to-cyan-600',
    ring: 'ring-teal-300/50',
    glow: 'shadow-teal-500/30',
  },
  {
    code: 'B2',
    nameKey: 'levels.4.name' as const,
    descKey: 'levels.4.desc' as const,
    from: 'from-amber-400',
    to: 'to-orange-600',
    ring: 'ring-amber-300/50',
    glow: 'shadow-amber-500/30',
  },
  {
    code: 'C1',
    nameKey: 'levels.5.name' as const,
    descKey: 'levels.5.desc' as const,
    from: 'from-yellow-400',
    to: 'to-amber-600',
    ring: 'ring-yellow-300/50',
    glow: 'shadow-yellow-500/30',
  },
] as const

/* ─── Method pillars ─────────────────────────────────────── */
const METHOD = [
  { num: '01', icon: Target, titleKey: 'about.method.1.title' as const, descKey: 'about.method.1.desc' as const },
  { num: '02', icon: Timer, titleKey: 'about.method.2.title' as const, descKey: 'about.method.2.desc' as const },
  { num: '03', icon: ArrowsDownUp, titleKey: 'about.method.3.title' as const, descKey: 'about.method.3.desc' as const },
  { num: '04', icon: ChalkboardTeacher, titleKey: 'about.method.4.title' as const, descKey: 'about.method.4.desc' as const },
] as const

/* ─── Stats ──────────────────────────────────────────────── */
const STATS = [
  { value: '5', label: 'مستويات', labelEn: 'Levels' },
  { value: '+60', label: 'درس فيديو', labelEn: 'Video lessons' },
  { value: '~10', label: 'دقايق / درس', labelEn: 'Min per lesson' },
  { value: 'A1→C1', label: 'المسار كامل', labelEn: 'Full path' },
] as const

/* ═══════════════════════════════════════════════════════════
   Component
═══════════════════════════════════════════════════════════ */
export default function AboutPage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight

  return (
    <div className="overflow-x-clip">

      {/* ══════════════════ 1 · HERO ══════════════════ */}
      <section className="relative isolate overflow-hidden">

        {/* Animated background blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 start-[-8rem] -z-10 h-[30rem] w-[30rem] animate-blob rounded-full bg-brand-400/25 blur-3xl dark:bg-brand-600/20"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 end-[-8rem] -z-10 h-[26rem] w-[26rem] animate-blob rounded-full bg-accent-400/20 blur-3xl [animation-delay:-5s]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[-6rem] start-1/3 -z-10 h-[22rem] w-[22rem] animate-blob rounded-full bg-brand-300/15 blur-3xl [animation-delay:-10s]"
        />

        {/* Grid overlay */}
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />

        {/* Aurora overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-brand-50/40 via-transparent to-transparent dark:from-brand-950/30"
        />

        <div className="container-app relative py-14 md:py-24">

          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-semibold text-ink-500">
            <Link to="/" className="inline-flex items-center gap-1 transition hover:text-brand-600">
              <House size={13} weight="fill" />
              {t('courses.crumbHome')}
            </Link>
            <ArrowRightIcon size={11} className="text-ink-300 rtl:rotate-180" />
            <span className="text-ink-700">{t('about.crumb')}</span>
          </nav>

          <div className="mx-auto max-w-3xl text-center">
            {/* Badge */}
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/60 bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700 shadow-sm dark:bg-brand-950/50">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-brand-500" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                {t('about.badge')}
              </span>
            </Reveal>

            {/* H1 */}
            <Reveal delay={80}>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.15] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
                {t('about.title1')}
                <br />
                <span className="text-gradient animate-gradient">{t('about.title2')}</span>
              </h1>
            </Reveal>

            {/* Subtitle */}
            <Reveal delay={160}>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-700 sm:text-lg">
                {t('about.subtitle')}
              </p>
            </Reveal>

            {/* CTAs */}
            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/courses"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-700"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 animate-shine bg-white/25"
                  />
                  <PlayCircle size={20} weight="fill" />
                  {t('about.ctaCourses')}
                  <Arrow size={16} className="transition group-hover:translate-x-0.5" />
                </Link>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 text-sm font-bold text-ink-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700"
                >
                  <WhatsappLogo size={20} weight="fill" className="text-green-500" />
                  {t('cta.whatsapp')}
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════ 2 · STORY ══════════════════ */}
      <section className="py-14 md:py-20">
        <div className="container-app">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">

            {/* Image side */}
            <Reveal>
              <div className="relative">
                {/* Glow */}
                <div
                  aria-hidden
                  className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-400/40 via-accent-400/30 to-brand-600/35 blur-2xl"
                />
                {/* Image with Ken Burns */}
                <div className="relative overflow-hidden rounded-3xl border border-line shadow-2xl shadow-brand-900/20">
                  <img
                    src={assetUrl('images/showcase.jpg')}
                    alt={t('about.story.title')}
                    loading="lazy"
                    className="h-full w-full object-cover animate-kenburns"
                  />
                  {/* Gradient overlay */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"
                  />
                </div>
                {/* Floating badge */}
                <span className="absolute bottom-4 start-4 inline-flex animate-floaty items-center gap-2 rounded-2xl border border-line bg-surface/90 px-4 py-2 text-xs font-bold text-ink-700 shadow-lg backdrop-blur">
                  <PlayCircle size={16} weight="fill" className="text-brand-600" />
                  {t('about.story.imageBadge')}
                </span>
              </div>
            </Reveal>

            {/* Text side */}
            <Reveal delay={120}>
              <span className="inline-flex rounded-full border border-brand-300/60 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:bg-brand-950/50">
                {t('about.story.badge')}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                {t('about.story.title')}
              </h2>
              <p className="mt-4 leading-relaxed text-ink-500">{t('about.story.p1')}</p>
              <p className="mt-3 leading-relaxed text-ink-500">{t('about.story.p2')}</p>

              <ul className="mt-7 space-y-3">
                {(
                  [
                    'about.story.point1',
                    'about.story.point2',
                    'about.story.point3',
                  ] as const
                ).map((key, i) => (
                  <li
                    key={key}
                    className="flex items-center gap-3 text-sm font-semibold text-ink-700"
                    style={{ transitionDelay: `${i * 80}ms` }}
                  >
                    <CheckCircle
                      size={20}
                      weight="fill"
                      className="shrink-0 text-brand-500"
                    />
                    {t(key)}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════ 3 · METHOD ══════════════════ */}
      <section className="py-14 md:py-20">
        <div className="container-app">
          {/* Background blob */}
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-12 shadow-xl shadow-brand-900/5 sm:px-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-20 end-[-5rem] h-72 w-72 animate-blob rounded-full bg-brand-400/15 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 start-[-3rem] h-64 w-64 animate-blob rounded-full bg-accent-400/15 blur-3xl [animation-delay:-8s]"
            />

            <div className="relative">
              <Reveal className="mx-auto max-w-2xl text-center">
                <span className="inline-flex rounded-full border border-brand-300/60 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:bg-brand-950/50">
                  {t('about.method.badge')}
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                  {t('about.method.title')}
                </h2>
                <p className="mt-3 text-ink-500">{t('about.method.subtitle')}</p>
              </Reveal>

              <div className="mt-12 grid gap-5 sm:grid-cols-2">
                {METHOD.map((item, index) => (
                  <Reveal key={item.num} delay={index * 90}>
                    <div className="group h-full rounded-2xl border border-line bg-surface-2/60 p-6 shadow-sm transition hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/10">
                      <div className="flex items-start gap-4">
                        {/* Number circle */}
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-600 text-sm font-extrabold text-white shadow-md transition group-hover:scale-110">
                          {item.num}
                        </span>
                        {/* Icon */}
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-surface text-brand-600 shadow-sm transition group-hover:scale-105">
                          <item.icon size={22} weight="duotone" />
                        </span>
                      </div>
                      <h3 className="mt-5 text-base font-extrabold text-ink-900">
                        {t(item.titleKey)}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-500">
                        {t(item.descKey)}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ 4 · JOURNEY ══════════════════ */}
      <section className="py-14 md:py-20">
        <div className="container-app">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-brand-300/60 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:bg-brand-950/50">
              {t('about.journey.badge')}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              {t('about.journey.title')}
            </h2>
            <p className="mt-3 text-ink-500">{t('about.journey.subtitle')}</p>
          </Reveal>

          {/* Timeline — horizontal scroll on mobile, full row on desktop */}
          <div className="relative mt-14">
            {/* Connecting line — desktop only */}
            <div
              aria-hidden
              className="absolute start-[10%] end-[10%] top-[2.5rem] hidden h-0.5 bg-gradient-to-r from-emerald-400 via-sky-400 via-teal-400 via-amber-400 to-yellow-400 opacity-40 md:block"
            />

            <div className="flex gap-4 overflow-x-auto pb-4 md:overflow-visible md:pb-0 md:grid md:grid-cols-5">
              {JOURNEY.map((stop, index) => (
                <Reveal key={stop.code} delay={index * 100} className="min-w-[9rem] md:min-w-0">
                  <div className="flex flex-col items-center text-center">
                    {/* Level code circle */}
                    <span
                      className={`relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br ${stop.from} ${stop.to} text-xl font-extrabold text-white shadow-xl ${stop.glow} ring-4 ${stop.ring} transition hover:scale-110`}
                    >
                      {stop.code}
                      {/* Pulse ring */}
                      <span
                        aria-hidden
                        className={`absolute h-20 w-20 animate-ring rounded-full bg-gradient-to-br ${stop.from} ${stop.to} opacity-40`}
                      />
                    </span>

                    {/* Level name */}
                    <h3 className="mt-4 text-sm font-extrabold text-ink-900">
                      {t(stop.nameKey)}
                    </h3>

                    {/* Level desc */}
                    <p className="mt-1.5 max-w-[9rem] text-xs leading-relaxed text-ink-500">
                      {t(stop.descKey)}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ 5 · GUIDE / TEACHER ══════════════════ */}
      <section className="py-14 md:py-20">
        <div className="container-app">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">

            {/* Text side */}
            <Reveal>
              <span className="inline-flex rounded-full border border-brand-300/60 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:bg-brand-950/50">
                {t('about.guide.badge')}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                {t('about.guide.title')}
              </h2>
              <p className="mt-4 leading-relaxed text-ink-500">{t('about.guide.desc')}</p>

              <ul className="mt-6 space-y-3">
                {(
                  [
                    'about.guide.point1',
                    'about.guide.point2',
                    'about.guide.point3',
                  ] as const
                ).map(key => (
                  <li
                    key={key}
                    className="flex items-center gap-3 text-sm font-semibold text-ink-700"
                  >
                    <CheckCircle
                      size={20}
                      weight="fill"
                      className="shrink-0 text-brand-500"
                    />
                    {t(key)}
                  </li>
                ))}
              </ul>

              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="mt-7 group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-700"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 animate-shine bg-white/25"
                />
                <WhatsappLogo size={20} weight="fill" />
                {t('about.guide.cta')}
              </a>
            </Reveal>

            {/* Decorative visual: mock level progress card */}
            <Reveal delay={120}>
              <div className="relative mx-auto w-full max-w-sm">
                {/* Glow */}
                <div
                  aria-hidden
                  className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-400/35 via-accent-400/25 to-brand-600/30 blur-2xl"
                />

                {/* Floating chips */}
                <div className="absolute -top-4 end-2 z-10 hidden animate-floaty-slow sm:block">
                  <span className="inline-flex items-center gap-1.5 rounded-2xl border border-line bg-surface px-3.5 py-2 text-xs font-bold text-ink-700 shadow-lg">
                    <CheckCircle size={14} weight="fill" className="text-brand-500" />
                    {t('about.story.point3')}
                  </span>
                </div>
                <div className="absolute -bottom-4 start-2 z-10 hidden animate-floaty sm:block [animation-delay:-3s]">
                  <span className="inline-flex items-center gap-1.5 rounded-2xl border border-line bg-surface px-3.5 py-2 text-xs font-bold text-ink-700 shadow-lg">
                    <Play size={14} weight="fill" className="text-brand-600" />
                    +60 {lang === 'ar' ? 'درس' : 'lessons'}
                  </span>
                </div>

                {/* Card */}
                <div className="rounded-3xl border border-line bg-surface p-5 shadow-2xl shadow-brand-900/10">
                  {/* Card header */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-ink-900">
                      {lang === 'ar' ? 'مساري' : 'My path'}
                    </span>
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                      {lang === 'ar' ? 'جاري' : 'In progress'}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-ink-300/30">
                    <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-brand-500 to-accent-500 transition-all" />
                  </div>
                  <p className="mt-1.5 text-right text-xs font-bold text-ink-500 ltr:text-left">
                    3 / 5 {lang === 'ar' ? 'مستويات' : 'levels'}
                  </p>

                  {/* Level badges */}
                  <ul className="mt-5 space-y-2.5">
                    {JOURNEY.map((stop, i) => {
                      const unlocked = i < 3
                      return (
                        <li
                          key={stop.code}
                          className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-brand-300"
                        >
                          <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${stop.from} ${stop.to} text-xs font-extrabold text-white shadow`}
                          >
                            {stop.code}
                          </span>
                          <span className="flex-1 text-sm font-semibold text-ink-700">
                            {t(stop.nameKey)}
                          </span>
                          {unlocked ? (
                            <CheckCircle size={16} weight="fill" className="text-brand-500" />
                          ) : (
                            <LockKey size={16} weight="duotone" className="text-ink-400" />
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════ 6 · VALUES / STATS ══════════════════ */}
      <section className="bg-surface-2/50 py-14 md:py-20">
        <div className="container-app">
          {/* Background blob */}
          <div className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-16 end-0 h-56 w-56 animate-blob rounded-full bg-brand-400/10 blur-3xl [animation-delay:-4s]"
            />

            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="inline-flex rounded-full border border-brand-300/60 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:bg-brand-950/50">
                {t('about.values.badge')}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                {t('about.values.title')}
              </h2>
            </Reveal>

            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {STATS.map((stat, index) => (
                <Reveal key={stat.value} delay={index * 90}>
                  <div className="group rounded-2xl border border-line bg-surface p-6 text-center shadow-sm transition hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/10">
                    <div className="text-3xl font-extrabold text-gradient animate-gradient sm:text-4xl">
                      {stat.value}
                    </div>
                    <p className="mt-2 text-xs font-bold text-ink-500 sm:text-sm">
                      {lang === 'ar' ? stat.label : stat.labelEn}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ 7 · FINAL CTA ══════════════════ */}
      <section className="py-14 pb-20 md:py-20 md:pb-24">
        <div className="container-app">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-accent-800 px-8 py-16 text-center text-white shadow-2xl shadow-brand-900/30 sm:px-14">
              {/* Blobs */}
              <div
                aria-hidden
                className="pointer-events-none absolute -top-16 -end-10 h-64 w-64 animate-blob rounded-full bg-white/10 blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-20 start-0 h-56 w-56 animate-blob rounded-full bg-accent-400/20 blur-2xl [animation-delay:-7s]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 animate-aurora rounded-full bg-brand-400/10 blur-3xl"
              />

              <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t('about.ctaTitle')}
              </h2>

              <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
                >
                  <WhatsappLogo size={20} weight="fill" />
                  {t('cta.whatsapp')}
                </a>
                <Link
                  to="/courses"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/40 px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 animate-shine bg-white/15"
                  />
                  <PlayCircle size={20} weight="fill" />
                  {t('nav.courses')}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

    </div>
  )
}
