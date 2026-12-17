import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle,
  Clock,
  ListNumbers,
  NumberCircleOne,
  NumberCircleThree,
  NumberCircleTwo,
  Stack,
  VideoCamera,
  WhatsappLogo,
  X,
  GraduationCap,
  Target,
  Lightning,
  Star,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import Reveal from '@/components/ui/Reveal'
import { useT, useLangStore } from '@/i18n'
import { whatsappLink } from '@/lib/brand'
import { assetUrl } from '@/lib/assets'
import { PUBLIC_LEVELS, type PublicLevel } from '@/lib/levels'
import { useAuthStore } from '@/store/auth'

/* ── helpers ────────────────────────────────────────────────────────────── */

function accentTextClass(accent: string): string {
  const match = accent.match(/from-([a-z]+)-/)
  if (!match) return 'text-brand-600'
  return `text-${match[1]}-500`
}

function accentPillClass(accent: string): string {
  const match = accent.match(/from-([a-z]+)-/)
  if (!match) return 'bg-brand-50 text-brand-700'
  const colour = match[1]
  const map: Record<string, string> = {
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    sky:     'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
    teal:    'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
    amber:   'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    yellow:  'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
  }
  return map[colour] ?? 'bg-brand-50 text-brand-700'
}

/* ── level extra data (bilingual) ───────────────────────────────────────── */

type LevelDetail = {
  whatYouLearn: { ar: string[]; en: string[] }
  skills:       { ar: string[]; en: string[] }
  lessonsCount: number
  duration:     { ar: string; en: string }
  whoIsItFor:   { ar: string; en: string }
}

const LEVEL_DETAILS: Record<string, LevelDetail> = {
  A1: {
    lessonsCount: 12,
    duration:   { ar: '~2 ساعة',   en: '~2 hours' },
    whoIsItFor: {
      ar: 'مناسب لو عندك صفر معرفة بالإنجليزي أو بدأت قبل كده وعايز تبدأ صح.',
      en: 'Perfect if you have zero English knowledge or tried before and want a solid fresh start.',
    },
    whatYouLearn: {
      ar: ['التحية والتعريف بنفسك', 'الأرقام من 1 لـ 100', 'الألوان والأشياء اليومية', 'الجمل البسيطة (أنا، أنت، هو...)', 'السؤال والجواب بشكل مبسط'],
      en: ['Greetings & introducing yourself', 'Numbers from 1 to 100', 'Colours & everyday objects', 'Simple sentences (I, you, he…)', 'Basic questions & answers'],
    },
    skills: {
      ar: ['استماع', 'نطق', 'مفردات أساسية'],
      en: ['Listening', 'Pronunciation', 'Core vocabulary'],
    },
  },
  A2: {
    lessonsCount: 14,
    duration:   { ar: '~2.5 ساعة', en: '~2.5 hours' },
    whoIsItFor: {
      ar: 'مناسب لو تعرف الأساسيات وعايز تبني عليها وتتكلم في مواقف يومية.',
      en: 'Great if you know the basics and want to build on them for everyday conversations.',
    },
    whatYouLearn: {
      ar: ['الأزمنة البسيطة (ماضي، حاضر، مستقبل)', 'وصف الأماكن والأشخاص', 'المحادثات اليومية (في المحل، المواصلات...)', 'السؤال عن الوقت والأسعار', 'مفردات المنزل والعائلة والعمل'],
      en: ['Simple tenses (past, present, future)', 'Describing places & people', 'Everyday conversations (shops, transport…)', 'Asking about time & prices', 'Home, family & work vocabulary'],
    },
    skills: {
      ar: ['محادثة', 'قواعد أساسية', 'مفردات'],
      en: ['Conversation', 'Basic grammar', 'Vocabulary'],
    },
  },
  B1: {
    lessonsCount: 15,
    duration:   { ar: '~2.5 ساعة', en: '~2.5 hours' },
    whoIsItFor: {
      ar: 'مناسب لو بتفهم وبتتكلم شوية وعايز تزود طلاقتك وتدخل مواقف حقيقية.',
      en: 'Ideal if you can understand and speak a little and want to boost fluency in real situations.',
    },
    whatYouLearn: {
      ar: ['التعبير عن الآراء والمشاعر', 'سرد القصص والأحداث الماضية', 'مواضيع السفر والعمل والدراسة', 'قواعد أعمق (الشرط، المبني للمجهول...)', 'الاستماع لمتحدثين بسرعة طبيعية'],
      en: ['Expressing opinions & feelings', 'Narrating past events & stories', 'Travel, work & study topics', 'Deeper grammar (conditionals, passive…)', 'Listening to natural-speed speakers'],
    },
    skills: {
      ar: ['طلاقة', 'قواعد متوسطة', 'استماع'],
      en: ['Fluency', 'Intermediate grammar', 'Listening'],
    },
  },
  B2: {
    lessonsCount: 15,
    duration:   { ar: '~2.5 ساعة', en: '~2.5 hours' },
    whoIsItFor: {
      ar: 'مناسب لو بتتكلم بثقة وعايز تدخل في نقاشات وتعبّر عن أفكار معقدة.',
      en: 'Right for you if you speak confidently and want to engage in discussions and complex ideas.',
    },
    whatYouLearn: {
      ar: ['النقاش والإقناع والجدال بأدب', 'العرض والتقديم (Presentations)', 'الكتابة الرسمية وغير الرسمية', 'تعبيرات وإيديومز شائعة', 'مواضيع أكاديمية وثقافية'],
      en: ['Discussion, persuasion & polite debate', 'Presentations & public speaking', 'Formal & informal writing', 'Common idioms & expressions', 'Academic & cultural topics'],
    },
    skills: {
      ar: ['نقاش', 'كتابة', 'تعبيرات'],
      en: ['Discussion', 'Writing', 'Expressions'],
    },
  },
  C1: {
    lessonsCount: 13,
    duration:   { ar: '~2.5 ساعة', en: '~2.5 hours' },
    whoIsItFor: {
      ar: 'مناسب لو مستواك عالي وعايز تبقى طليق زي المتحدث الأصلي في أي موقف.',
      en: 'For advanced learners who want native-like fluency in any situation.',
    },
    whatYouLearn: {
      ar: ['اللغة المهنية والأكاديمية', 'تعبيرات أصلية ومتقدمة (Idioms & Collocations)', 'Public Speaking وإلقاء الخطاب', 'الكتابة الإبداعية والاحترافية', 'فهم اللهجات والأساليب المختلفة'],
      en: ['Professional & academic English', 'Advanced idioms & collocations', 'Public speaking & presentations', 'Creative & professional writing', 'Understanding accents & styles'],
    },
    skills: {
      ar: ['إتقان', 'لغة مهنية', 'تعبير كامل'],
      en: ['Mastery', 'Professional language', 'Full expression'],
    },
  },
}

/* ── Level Modal ─────────────────────────────────────────────────────────── */

function LevelModal({
  level,
  onClose,
  cardCtaTo,
}: {
  level: PublicLevel
  onClose: () => void
  cardCtaTo: string
}) {
  const t = useT()
  const lang = useLangStore(s => s.lang)
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight
  const details = LEVEL_DETAILS[level.code]
  const pillAccent = accentPillClass(level.accent)

  /* نختار النسخة حسب اللغة */
  const whoIsItFor   = details.whoIsItFor[lang]
  const whatYouLearn = details.whatYouLearn[lang]
  const skills       = details.skills[lang]
  const duration     = details.duration[lang]

  /* labels ثنائية اللغة */
  const lbl = {
    lessonsLabel:  lang === 'ar' ? 'عدد الدروس'       : 'Lessons',
    durationLabel: lang === 'ar' ? 'المدة الكلية'      : 'Total duration',
    skillsLabel:   lang === 'ar' ? 'المهارات'          : 'Skills',
    whatLearn:     lang === 'ar' ? 'هتتعلم إيه؟'       : 'What you will learn',
    skillsTitle:   lang === 'ar' ? 'المهارات اللي هتكتسبها' : 'Skills you will gain',
    whoFor:        lang === 'ar' ? 'المستوى ده ليك لو...' : 'This level is for you if…',
    tapHint:       lang === 'ar' ? '← اضغط لتفاصيل المستوى' : 'Tap for level details →',
  }

  /* إقفال بـ Escape */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    /* ── backdrop ── */
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4"
      onClick={onClose}
    >
      {/* blur overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" aria-hidden />

      {/* ── modal panel ── */}
      <div
        className="relative z-10 w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-surface shadow-2xl animate-modal-in"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* ── hero image ── */}
        <div className="relative h-52 sm:h-64 overflow-hidden rounded-t-3xl">
          <img
            src={assetUrl(level.image)}
            alt={t(level.nameKey)}
            className="h-full w-full object-cover object-center"
          />
          {/* gradient */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
          />
          {/* top accent bar */}
          <div
            aria-hidden
            className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${level.accent}`}
          />

          {/* close button */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 end-4 grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60"
          >
            <X size={18} weight="bold" />
          </button>

          {/* level badge bottom */}
          <div className="absolute bottom-4 start-4 end-4 flex items-end justify-between">
            <div className="space-y-1">
              <span
                className={`inline-flex items-center rounded-xl bg-gradient-to-br ${level.accent} px-3.5 py-1 text-sm font-extrabold text-white shadow-lg`}
              >
                {level.code}
              </span>
              <h2 className="text-2xl font-extrabold text-white drop-shadow-md">
                {t(level.nameKey)}
              </h2>
            </div>
            <span className="rounded-xl bg-black/50 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
              {level.order} / 5
            </span>
          </div>
        </div>

        {/* ── body ── */}
        <div className="space-y-6 p-5 sm:p-6">

          {/* tag + desc */}
          <div>
            <p className={`text-xs font-bold mb-1 ${accentTextClass(level.accent)}`}>
              {t(level.tagKey)}
            </p>
            <p className="text-sm leading-relaxed text-ink-500">{t(level.descKey)}</p>
          </div>

          {/* stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: VideoCamera, label: lbl.lessonsLabel,  value: `${details.lessonsCount} ${lang === 'ar' ? 'درس' : 'lessons'}` },
              { icon: Clock,       label: lbl.durationLabel, value: duration },
              { icon: Lightning,   label: lbl.skillsLabel,   value: `${skills.length} ${lang === 'ar' ? 'مهارات' : 'skills'}` },
            ].map(stat => (
              <div
                key={stat.label}
                className="rounded-2xl border border-line bg-surface-2/60 p-3 text-center"
              >
                <stat.icon size={20} weight="duotone" className="mx-auto text-brand-500 mb-1" />
                <p className="text-xs font-bold text-ink-900">{stat.value}</p>
                <p className="text-[10px] text-ink-500 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* what you learn */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <ListNumbers size={16} weight="duotone" />
              </div>
              <h3 className="text-sm font-extrabold text-ink-900">{lbl.whatLearn}</h3>
            </div>
            <ul className="space-y-2">
              {whatYouLearn.map(item => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-700">
                  <CheckCircle
                    size={17}
                    weight="fill"
                    className={`mt-0.5 shrink-0 ${accentTextClass(level.accent)}`}
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* skills chips */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <Target size={16} weight="duotone" />
              </div>
              <h3 className="text-sm font-extrabold text-ink-900">{lbl.skillsTitle}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map(skill => (
                <span
                  key={skill}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${pillAccent}`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* who is it for */}
          <div className="rounded-2xl border border-brand-200/60 bg-brand-50/60 p-4 dark:bg-brand-900/20 dark:border-brand-700/40">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} weight="duotone" className="text-brand-600" />
              <h3 className="text-xs font-extrabold text-brand-700 dark:text-brand-300">{lbl.whoFor}</h3>
            </div>
            <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-400">
              {whoIsItFor}
            </p>
          </div>

          {/* chips (topics) */}
          <div className="flex flex-wrap gap-1.5">
            {level.chips.map(chipKey => (
              <span
                key={chipKey}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${pillAccent}`}
              >
                {t(chipKey)}
              </span>
            ))}
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Link
              to={cardCtaTo}
              onClick={onClose}
              className="group/btn relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-700"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 animate-shine bg-white/20"
              />
              <GraduationCap size={18} weight="duotone" />
              {t('courses.cardCta')}
              <Arrow size={14} className="transition group-hover/btn:translate-x-0.5" />
            </Link>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 py-3 text-sm font-bold text-ink-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700"
            >
              <WhatsappLogo size={18} weight="fill" className="text-brand-600" />
              {t('courses.whatsappCta')}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── main page ───────────────────────────────────────────────────────────── */

export default function CoursesPage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const user = useAuthStore(s => s.user)
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight
  const cardCtaTo = user ? '/app/catalog' : '/login'

  const [activeLevel, setActiveLevel] = useState<PublicLevel | null>(null)

  return (
    <div className="overflow-x-clip">

      {/* ── modal ── */}
      {activeLevel && (
        <LevelModal
          level={activeLevel}
          onClose={() => setActiveLevel(null)}
          cardCtaTo={cardCtaTo}
        />
      )}

      {/* ══════════════════ BREADCRUMB ══════════════════ */}
      <div className="container-app pt-6 pb-0">
        <nav aria-label="breadcrumb">
          <ol className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
            <li>
              <Link to="/" className="transition hover:text-brand-600">
                {t('courses.crumbHome')}
              </Link>
            </li>
            <li aria-hidden className="select-none opacity-50">/</li>
            <li className="text-ink-900">{t('courses.crumb')}</li>
          </ol>
        </nav>
      </div>

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="relative isolate overflow-hidden pt-10 pb-16 md:pt-14 md:pb-24">
        <div aria-hidden className="pointer-events-none absolute -top-28 start-[-8rem] -z-10 h-[28rem] w-[28rem] animate-blob rounded-full bg-brand-400/25 blur-3xl dark:bg-brand-600/20" />
        <div aria-hidden className="pointer-events-none absolute -top-20 end-[-8rem] -z-10 h-[24rem] w-[24rem] animate-blob rounded-full bg-accent-400/20 blur-3xl [animation-delay:-5s]" />
        <div aria-hidden className="pointer-events-none absolute bottom-[-6rem] start-1/2 -z-10 h-[20rem] w-[20rem] -translate-x-1/2 animate-blob rounded-full bg-sand-300/20 blur-3xl [animation-delay:-10s]" />
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />

        <div className="container-app relative text-center">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/60 bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-brand-500" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              {t('courses.badge')}
            </span>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.15] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              {t('courses.title1')}
              <br />
              <span className="text-gradient animate-gradient">{t('courses.title2')}</span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-500 sm:text-lg">
              {t('courses.subtitle')}
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {[
                { Icon: Stack,       key: 'courses.meta1' as const },
                { Icon: VideoCamera, key: 'courses.meta2' as const },
                { Icon: Clock,       key: 'courses.meta3' as const },
              ].map(({ Icon, key }) => (
                <span key={key} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-700 shadow-sm">
                  <Icon size={16} weight="duotone" className="text-brand-600" />
                  {t(key)}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════ LEVEL CARDS ══════════════════ */}
      <section className="pb-20 md:pb-28">
        <div className="container-app">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PUBLIC_LEVELS.map((level, index) => {
              const textAccent = accentTextClass(level.accent)
              const pillAccent = accentPillClass(level.accent)

              return (
                <Reveal
                  key={level.code}
                  delay={index * 80}
                  className={index === 4 ? 'lg:col-start-2' : ''}
                >
                  {/* الكارت بأكمله قابل للضغط */}
                  <article
                    onClick={() => setActiveLevel(level)}
                    className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-md transition duration-500 hover:-translate-y-3 hover:border-transparent hover:shadow-2xl ${level.glow}`}
                  >
                    {/* top accent bar */}
                    <span
                      aria-hidden
                      className={`absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 rounded-t-3xl bg-gradient-to-r ${level.accent} transition-transform duration-500 group-hover:scale-x-100`}
                    />

                    {/* image */}
                    <div className="relative overflow-hidden" style={{ height: '260px' }}>
                      <img
                        src={assetUrl(level.image)}
                        alt={t(level.nameKey)}
                        loading="lazy"
                        className="h-full w-full object-cover object-center transition duration-700 group-hover:scale-110"
                      />
                      {/* shimmer */}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                      />
                      {/* gradient */}
                      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                      {/* badges */}
                      <div className="absolute bottom-3 start-3 end-3 flex items-end justify-between">
                        <span className={`inline-flex items-center rounded-xl bg-gradient-to-br ${level.accent} px-3.5 py-1 text-sm font-extrabold text-white shadow-lg`}>
                          {level.code}
                        </span>
                        <span className="rounded-xl bg-black/50 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                          {level.order} / 5
                        </span>
                      </div>
                    </div>

                    {/* card body */}
                    <div className="flex flex-1 flex-col gap-3 p-5 pt-4">
                      <p className={`text-xs font-bold ${textAccent}`}>{t(level.tagKey)}</p>
                      <h2 className="text-lg font-extrabold leading-snug text-ink-900 transition group-hover:text-brand-700">
                        {t(level.nameKey)}
                      </h2>
                      <p className="text-sm leading-relaxed text-ink-500">{t(level.descKey)}</p>

                      <div className="flex flex-wrap gap-1.5">
                        {level.chips.map(chipKey => (
                          <span key={chipKey} className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition group-hover:scale-105 ${pillAccent}`}>
                            {t(chipKey)}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 pt-1 text-xs font-semibold text-ink-500">
                        <span className="inline-flex items-center gap-1">
                          <VideoCamera size={13} weight="duotone" className="text-brand-500" />
                          {t('courses.lessonCount')}
                        </span>
                        <span aria-hidden className="h-3 w-px bg-line" />
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} weight="duotone" className="text-brand-500" />
                          {t('courses.duration')}
                        </span>
                      </div>

                      <div className="flex-1" />

                      {/* "اضغط للتفاصيل" hint */}
                      <p className="text-center text-[11px] font-semibold text-ink-400 transition group-hover:text-brand-500">
                        {lang === 'ar' ? '← اضغط لتفاصيل المستوى' : 'Tap for level details →'}
                      </p>                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════ PATH ══════════════════ */}
      <section className="py-16 md:py-24">
        <div className="container-app">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-brand-300/60 bg-brand-50 px-4 py-1.5 text-xs font-bold text-brand-700">
              {t('courses.path.badge')}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
              {t('courses.path.title')}
            </h2>
            <p className="mt-3 leading-relaxed text-ink-500">{t('courses.path.subtitle')}</p>
          </Reveal>

          <div className="relative mt-14 grid gap-6 md:grid-cols-3">
            <div aria-hidden className="absolute inset-x-[16%] top-[2.35rem] hidden h-0.5 bg-gradient-to-r from-brand-200 via-accent-300 to-brand-200 md:block" />
            {([
              { step: 1, Icon: NumberCircleOne },
              { step: 2, Icon: NumberCircleTwo },
              { step: 3, Icon: NumberCircleThree },
            ] as const).map(({ step }, index) => (
              <Reveal key={step} delay={index * 110} className="relative">
                <div className="flex h-full flex-col items-center rounded-2xl border border-line bg-surface p-6 text-center shadow-sm transition hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-900/10">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-lg font-extrabold text-white shadow-lg ring-8 ring-canvas">
                    {step}
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-ink-900">
                    {t(`courses.path.${step}.title` as const)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {t(`courses.path.${step}.desc` as const)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={160} className="mt-10 text-center">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:-translate-y-0.5 hover:bg-brand-700"
            >
              <WhatsappLogo size={20} weight="fill" />
              {t('courses.path.cta')}
            </a>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════ HELP CTA ══════════════════ */}
      <section className="pb-20 md:pb-28">
        <div className="container-app">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-accent-800 px-8 py-16 text-center text-white shadow-2xl shadow-brand-900/25 sm:px-14">
              <div aria-hidden className="pointer-events-none absolute -top-16 -end-10 h-60 w-60 animate-blob rounded-full bg-white/15 blur-2xl" />
              <div aria-hidden className="pointer-events-none absolute -bottom-20 start-0 h-56 w-56 animate-blob rounded-full bg-accent-400/25 blur-2xl [animation-delay:-7s]" />

              <span className="relative inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-bold text-white/90 backdrop-blur-sm">
                <BookOpen size={14} weight="duotone" />
                {t('courses.help.badge')}
              </span>
              <h2 className="relative mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t('courses.help.title')}
              </h2>
              <p className="relative mx-auto mt-3 max-w-xl leading-relaxed text-white/80">
                {t('courses.help.desc')}
              </p>
              <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
                >
                  <WhatsappLogo size={20} weight="fill" />
                  {t('courses.help.cta')}
                </a>
              </div>
              <p className="relative mt-4 text-xs font-semibold text-white/60">
                {t('courses.help.note')}
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
