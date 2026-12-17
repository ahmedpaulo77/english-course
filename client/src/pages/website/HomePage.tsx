import {
  ArrowLeft,
  ArrowRight,
  CaretDown,
  ChalkboardTeacher,
  CheckCircle,
  Clock,
  DeviceMobile,
  Lightning,
  LockKey,
  Play,
  PlayCircle,
  ShieldCheck,
  Sparkle,
  Stack,
  VideoCamera,
  WhatsappLogo,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import Reveal from '@/components/ui/Reveal'
import { useT, useLangStore } from '@/i18n'
import { whatsappLink } from '@/lib/brand'
import { assetUrl } from '@/lib/assets'
import { PUBLIC_LEVELS } from '@/lib/levels'

const FEATURES = [
  { icon: Stack, title: 'features.1.title', desc: 'features.1.desc' },
  { icon: Clock, title: 'features.2.title', desc: 'features.2.desc' },
  { icon: DeviceMobile, title: 'features.3.title', desc: 'features.3.desc' },
  { icon: ChalkboardTeacher, title: 'features.4.title', desc: 'features.4.desc' },
] as const

const CONTENT = [
  { icon: VideoCamera, title: 'content.1.title', desc: 'content.1.desc' },
  { icon: Stack, title: 'content.2.title', desc: 'content.2.desc' },
  { icon: Sparkle, title: 'content.3.title', desc: 'content.3.desc' },
  { icon: LockKey, title: 'content.4.title', desc: 'content.4.desc' },
] as const

const STATS = [
  { value: 'stats.1.value', label: 'stats.1.label' },
  { value: 'stats.2.value', label: 'stats.2.label' },
  { value: 'stats.3.value', label: 'stats.3.label' },
  { value: 'stats.4.value', label: 'stats.4.label' },
] as const

const TOPICS = [
  'topics.1',
  'topics.2',
  'topics.3',
  'topics.4',
  'topics.5',
  'topics.6',
  'topics.7',
  'topics.8',
] as const

const LEVELS = [1, 2, 3, 4, 5] as const
const LEVEL_CODES = ['A1', 'A2', 'B1', 'B2', 'C1'] as const

const FAQ = [
  { q: 'faq.1.q', a: 'faq.1.a' },
  { q: 'faq.2.q', a: 'faq.2.a' },
  { q: 'faq.3.q', a: 'faq.3.a' },
  { q: 'faq.5.q', a: 'faq.5.a' },
] as const

export default function HomePage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight

  return (
    <div className="overflow-x-clip">
      {/* ═══════════════════ HERO ═══════════════════ */}
      <section className="relative isolate overflow-hidden">
        {/* خلفية: صورة + شبكة + هالات متحركة */}
        <img
          aria-hidden
          src={assetUrl('images/hero-bg.jpg')}
          alt=""
          className="pointer-events-none absolute inset-0 -z-30 h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-20 bg-canvas/85 dark:bg-canvas/70"
        />
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 start-[-6rem] -z-10 h-[26rem] w-[26rem] animate-blob rounded-full bg-brand-400/30 blur-3xl dark:bg-brand-600/25"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 end-[-6rem] -z-10 h-[24rem] w-[24rem] animate-blob rounded-full bg-accent-400/25 blur-3xl [animation-delay:-6s]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[-8rem] start-1/3 -z-10 h-[22rem] w-[22rem] animate-blob rounded-full bg-sand-400/15 blur-3xl [animation-delay:-11s]"
        />

        <div className="container-app relative grid items-center gap-14 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          {/* النص */}
          <div className="space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/60 bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-brand-500" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              {t('hero.badge')}
            </span>

            <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              {t('hero.title1')}
              <br />
              <span className="text-gradient animate-gradient">{t('hero.title2')}</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-700 sm:text-lg">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-700"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 animate-shine bg-white/25"
                />
                <PlayCircle size={20} weight="fill" />
                {t('hero.ctaLogin')}
                <Arrow size={16} className="transition group-hover:translate-x-0.5" />
              </Link>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 text-sm font-bold text-ink-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700"
              >
                <WhatsappLogo size={20} weight="fill" className="text-brand-600" />
                {t('hero.ctaWhatsapp')}
              </a>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
              {(['hero.point1', 'hero.point2', 'hero.point3'] as const).map(key => (
                <li
                  key={key}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-ink-700"
                >
                  <CheckCircle size={18} weight="fill" className="text-brand-500" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>

          {/* بطاقة معاينة الدرس */}
          <div className="relative mx-auto w-full max-w-md">
            <div
              aria-hidden
              className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-400/40 to-accent-500/40 blur-2xl"
            />

            {/* شرائح عائمة */}
            <div className="absolute -top-5 end-2 z-10 hidden animate-floaty sm:block [animation-delay:-1.5s]">
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-line bg-surface px-3.5 py-2 text-xs font-bold text-ink-700 shadow-lg">
                <Clock size={14} weight="fill" className="text-brand-600" />
                10:00
              </span>
            </div>
            <div className="absolute -bottom-5 start-0 z-10 hidden animate-floaty sm:block [animation-delay:-4s]">
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-line bg-surface px-3.5 py-2 text-xs font-bold text-ink-700 shadow-lg">
                <ShieldCheck size={14} weight="fill" className="text-brand-600" />
                {t('features.3.title')}
              </span>
            </div>

            <div className="rounded-3xl border border-line bg-surface p-4 shadow-2xl shadow-brand-900/10">
              <div className="group/video relative grid aspect-video place-items-center overflow-hidden rounded-2xl">
                <img
                  src={assetUrl('images/level-b1.jpg')}
                  alt={t('content.1.title')}
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover/video:scale-105"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
                />
                <span className="relative grid h-16 w-16 place-items-center rounded-full bg-white/95 text-brand-700 shadow-xl">
                  <span
                    aria-hidden
                    className="absolute h-16 w-16 animate-ring rounded-full bg-white/50"
                  />
                  <Play size={26} weight="fill" />
                </span>
                <span className="absolute bottom-3 start-3 rounded-full bg-black/50 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                  {t('watch.lesson')} 12
                </span>
              </div>

              <div className="space-y-3 p-2 pt-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                    {t('levels.3.name')} · B1
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-500">
                    <Lightning size={13} weight="fill" className="text-sand-500" />
                    Level 3 / 5
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-ink-300/40">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-brand-500 to-accent-500" />
                </div>

                <ul className="space-y-2 pt-1">
                  {[1, 2, 3].map(item => (
                    <li
                      key={item}
                      className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                        <Play size={14} weight="fill" />
                      </span>
                      <span className="h-2.5 flex-1 rounded-full bg-ink-300/40" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ شريط المواضيع ═══════════════════ */}
      <section aria-hidden className="relative overflow-hidden border-y border-line/70 py-6">
        <div className="pointer-events-none absolute inset-y-0 start-0 z-10 w-24 bg-gradient-to-r from-canvas to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 end-0 z-10 w-24 bg-gradient-to-l from-canvas to-transparent" />
        <div className="flex w-max animate-marquee items-center gap-3">
          {[...TOPICS, ...TOPICS].map((key, index) => (
            <span
              key={`${key}-${index}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-5 py-2 text-sm font-bold text-ink-700"
            >
              <Sparkle size={14} weight="fill" className="text-brand-500" />
              {t(key)}
            </span>
          ))}
        </div>
      </section>

      {/* ═══════════════════ الأرقام ═══════════════════ */}
      <section className="py-14 md:py-16">
        <div className="container-app grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((stat, index) => (
            <Reveal key={stat.value} delay={index * 90}>
              <div className="rounded-2xl border border-line bg-surface p-5 text-center shadow-sm">
                <div className="text-3xl font-extrabold text-gradient sm:text-4xl">
                  {t(stat.value)}
                </div>
                <p className="mt-1.5 text-xs font-bold text-ink-500 sm:text-sm">{t(stat.label)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══════════════════ المميزات ═══════════════════ */}
      <section id="features" className="scroll-mt-24 py-14 md:py-20">
        <div className="container-app">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              {t('features.title')}
            </h2>
            <p className="mt-3 text-ink-500">{t('features.subtitle')}</p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 90}>
                <div className="group h-full rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/10">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-600 text-white shadow-md transition group-hover:scale-110">
                    <feature.icon size={24} weight="duotone" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-ink-900">{t(feature.title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{t(feature.desc)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ جوه المنصة ═══════════════════ */}
      <section className="py-14 md:py-20">
        <div className="container-app">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-7 shadow-xl shadow-brand-900/5 sm:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 end-[-4rem] h-72 w-72 animate-blob rounded-full bg-accent-400/20 blur-3xl"
            />
            <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <Reveal>
                <span className="inline-flex rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700">
                  {t('content.badge')}
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                  {t('content.title')}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-500">{t('content.subtitle')}</p>

                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-700"
                >
                  <WhatsappLogo size={19} weight="fill" />
                  {t('cta.whatsapp')}
                </a>
              </Reveal>

              <div className="grid gap-4 sm:grid-cols-2">
                {CONTENT.map((item, index) => (
                  <Reveal key={item.title} delay={index * 90}>
                    <div className="h-full rounded-2xl border border-line bg-surface-2/60 p-5 transition hover:border-brand-300">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-surface text-brand-600 shadow-sm">
                        <item.icon size={22} weight="duotone" />
                      </span>
                      <h3 className="mt-3.5 text-sm font-extrabold text-ink-900">
                        {t(item.title)}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{t(item.desc)}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ تجربة التعلّم (بصورة) ═══════════════════ */}
      <section className="py-14 md:py-20">
        <div className="container-app">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <Reveal>
              <div className="relative">
                <div
                  aria-hidden
                  className="absolute -inset-5 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-500/35 via-accent-500/30 to-brand-700/35 blur-2xl"
                />
                <img
                  src={assetUrl('images/showcase.jpg')}
                  alt={t('showcase.title')}
                  loading="lazy"
                  className="w-full rounded-3xl border border-line object-cover shadow-2xl shadow-brand-900/25"
                />
                <span className="absolute bottom-4 start-4 inline-flex animate-floaty items-center gap-2 rounded-2xl border border-line bg-surface/90 px-4 py-2 text-xs font-bold text-ink-700 shadow-lg backdrop-blur">
                  <PlayCircle size={16} weight="fill" className="text-brand-600" />
                  {t('stats.4.value')}
                </span>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <span className="inline-flex rounded-full border border-brand-300/60 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700">
                {t('showcase.badge')}
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
                {t('showcase.title')}
              </h2>
              <p className="mt-3 leading-relaxed text-ink-500">{t('showcase.subtitle')}</p>

              <ul className="mt-6 space-y-3">
                {(['showcase.point1', 'showcase.point2', 'showcase.point3'] as const).map(key => (
                  <li
                    key={key}
                    className="flex items-center gap-3 text-sm font-semibold text-ink-700"
                  >
                    <CheckCircle size={20} weight="fill" className="shrink-0 text-brand-500" />
                    {t(key)}
                  </li>
                ))}
              </ul>

              <Link
                to="/login"
                className="group mt-7 inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-700"
              >
                <PlayCircle size={20} weight="fill" />
                {t('showcase.cta')}
                <Arrow size={16} className="transition group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══════════════════ المستويات ═══════════════════ */}
      <section id="levels" className="scroll-mt-24 py-14 md:py-20">
        <div className="container-app">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              {t('levels.title')}
            </h2>
            <p className="mt-3 text-ink-500">{t('levels.previewSubtitle')}</p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {PUBLIC_LEVELS.map((level, index) => (
              <Reveal key={level.code} delay={index * 80}>
                <Link
                  to="/courses"
                  className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-2 hover:shadow-xl ${level.glow}`}
                >
                  {/* صورة الغلاف */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={assetUrl(level.image)}
                      alt={t(level.nameKey)}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 to-transparent"
                    />
                    {/* كود المستوى */}
                    <span
                      className={`absolute start-3 top-3 rounded-full bg-gradient-to-br ${level.accent} px-2.5 py-1 text-xs font-extrabold text-white shadow`}
                    >
                      {level.code}
                    </span>
                    {/* رقم المستوى */}
                    <span className="absolute bottom-2 end-3 text-xs font-bold text-white/70">
                      {String(level.order).padStart(2, '0')} / 05
                    </span>
                  </div>
                  {/* نص الكارت */}
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-base font-extrabold text-ink-900 group-hover:text-brand-700 transition">
                      {t(level.nameKey)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-500 flex-1">
                      {t(level.descKey)}
                    </p>
                  </div>
                  {/* شريط hover في الأعلى */}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r ${level.accent} transition-transform duration-500 group-hover:scale-x-100`}
                  />
                </Link>
              </Reveal>
            ))}
          </div>

          {/* زر "شوف كل الكورسات" */}
          <Reveal delay={120} className="mt-10 flex justify-center">
            <Link
              to="/courses"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-brand-300 bg-brand-50 px-7 py-3.5 text-sm font-bold text-brand-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-100 hover:shadow-md"
            >
              <Stack size={18} weight="duotone" />
              {t('levels.openAll')}
              {lang === 'ar' ? <ArrowLeft size={15} className="transition group-hover:-translate-x-0.5" /> : <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ═══════════════════ خطوات البداية ═══════════════════ */}
      <section id="how" className="scroll-mt-24 py-14 md:py-20">
        <div className="container-app">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              {t('how.title')}
            </h2>
            <p className="mt-3 text-ink-500">{t('how.subtitle')}</p>
          </Reveal>

          <div className="relative mt-12 grid gap-6 md:grid-cols-3">
            <div
              aria-hidden
              className="absolute inset-x-[16%] top-[2.35rem] hidden h-0.5 bg-gradient-to-r from-brand-200 via-accent-300 to-brand-200 md:block"
            />
            {([1, 2, 3] as const).map((step, index) => (
              <Reveal key={step} delay={index * 110} className="relative">
                <div className="h-full rounded-2xl border border-line bg-surface p-6 text-center shadow-sm transition hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-900/10">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-lg font-extrabold text-white shadow-lg ring-8 ring-canvas">
                    {step}
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-ink-900">
                    {t(`how.${step}.title` as const)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {t(`how.${step}.desc` as const)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ الأسئلة الشائعة ═══════════════════ */}
      <section id="faq" className="scroll-mt-24 py-14 md:py-20">
        <div className="container-app">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              {t('faq.title')}
            </h2>
            <p className="mt-3 text-ink-500">{t('faq.subtitle')}</p>
          </Reveal>

          <div className="mx-auto mt-10 max-w-3xl space-y-3">
            {FAQ.map((item, index) => (
              <Reveal key={item.q} delay={index * 60}>
                <details className="group rounded-2xl border border-line bg-surface p-5 shadow-sm transition open:shadow-lg open:shadow-brand-900/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start text-base font-extrabold text-ink-900">
                    {t(item.q)}
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition group-open:rotate-180">
                      <CaretDown size={16} weight="bold" />
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink-500">{t(item.a)}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ دعوة أخيرة ═══════════════════ */}
      <section id="contact" className="scroll-mt-24 pb-20">
        <div className="container-app">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-accent-800 px-8 py-16 text-center text-white shadow-2xl shadow-brand-900/25 sm:px-14">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-16 -end-10 h-60 w-60 animate-blob rounded-full bg-white/15 blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-20 start-0 h-56 w-56 animate-blob rounded-full bg-accent-400/25 blur-2xl [animation-delay:-7s]"
              />
              <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t('cta.title')}
              </h2>
              <p className="relative mx-auto mt-3 max-w-xl text-white/85">{t('cta.subtitle')}</p>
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
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  <PlayCircle size={20} weight="fill" />
                  {t('hero.ctaLogin')}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
