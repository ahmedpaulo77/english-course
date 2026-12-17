import { ArrowLeft, ArrowRight, Check, Play } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { useLangStore, useT } from '@/i18n'
import { assetUrl } from '@/lib/assets'
import type { PublicLevel } from '@/lib/levels'
import { useAuthStore } from '@/store/auth'

/* كارت المستوى: مستخدم في الرئيسية وصفحة الكورسات.
   الكارت كله لينك — لو مسجّل دخول يروح /app/catalog وإلا يروح /login.
   المحتوى الفعلي للدروس يفضل جوه /app. */
export default function LevelCard({ level }: { level: PublicLevel }) {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const user = useAuthStore(state => state.user)
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight
  const target = user ? '/app/catalog' : '/login'

  return (
    <Link
      to={target}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line/80 bg-surface shadow-sm transition-all duration-500 ease-out hover:-translate-y-2 hover:border-brand-300 hover:shadow-2xl ${level.glow}`}
    >
      {/* الغلاف */}
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-[#052925]">
        <img
          src={assetUrl(level.image)}
          alt={`${t(level.nameKey)} — ${level.code}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#031b18]/95 via-[#031b18]/25 to-[#031b18]/10"
        />
        <span aria-hidden className="card-shine" />

        {/* شارة الكود + رقم المستوى */}
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-br ${level.accent} px-3.5 py-2 text-sm font-black text-white shadow-lg ring-1 ring-white/25 transition duration-500 group-hover:scale-105`}
          >
            {level.code}
          </span>
          <span className="glass rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide text-white/90">
            {t('courses.levelLabel')} {String(level.order).padStart(2, '0')} / 05
          </span>
        </div>

        {/* اسم المستوى فوق الصورة */}
        <div className="absolute inset-x-5 bottom-4 pe-16">
          <p className="text-[11px] font-bold tracking-wide text-amber-200/90">
            {t(level.tagKey)}
          </p>
          <h3 className="mt-0.5 text-2xl font-black tracking-tight text-white">
            {t(level.nameKey)}
          </h3>
        </div>

        {/* زر التشغيل العائم */}
        <span
          aria-hidden
          className="absolute bottom-4 end-4 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-[#0b3b35] shadow-xl transition duration-500 group-hover:scale-110 group-hover:bg-[#f6e7c8]"
        >
          <Play size={18} weight="fill" />
        </span>
      </div>

      {/* المحتوى */}
      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-ink-500">{t(level.descKey)}</p>

        <ul className="flex flex-wrap gap-2">
          {level.chips.map(chip => (
            <li
              key={chip}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2/60 px-3 py-1 text-[11px] font-bold text-ink-700 transition group-hover:border-brand-300/70"
            >
              <Check size={12} weight="bold" className="text-brand-600" />
              {t(chip)}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/70 pt-4">
          <span className="text-xs font-bold text-ink-500">
            10–15 {t('courses.lessonCount')}
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-extrabold text-brand-700 transition-all duration-300 group-hover:gap-3">
            {t('courses.cardCta')}
            <Arrow size={16} weight="bold" />
          </span>
        </div>
      </div>
    </Link>
  )
}
