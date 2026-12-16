import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, IdentificationBadge, Phone, PlayCircle, UserCircle } from '@phosphor-icons/react'
import { useAuthStore } from '@/store/auth'
import { useLangStore, useT } from '@/i18n'

/* أول صفحة بعد الدخول.
   بتعرض بيانات الحساب، وزر سريع للانتقال للدروس. */
export default function DashboardHome() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const user = useAuthStore(state => state.user)

  if (!user) return null

  const isAdmin = user.role === 'ADMIN'
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight

  const rows = [
    { icon: IdentificationBadge, label: t('app.loginId'), value: user.loginId },
    { icon: Phone, label: t('app.phone'), value: user.phone ?? '—' },
    {
      icon: UserCircle,
      label: t('app.role'),
      value: user.role === 'ADMIN' ? t('role.admin') : t('role.student'),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
          {t('app.welcome')}، {isAdmin ? t('admin.displayName') : user.name}
        </h1>
        <p className="mt-1 text-ink-500">{t('app.accountSubtitle')}</p>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-base font-extrabold text-ink-900">{t('app.account')}</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          {rows.map(row => (
            <div
              key={row.label}
              className="flex items-center gap-3 rounded-xl bg-brand-50/60 px-4 py-3"
            >
              <row.icon size={20} weight="duotone" className="shrink-0 text-brand-600" />
              <div className="min-w-0">
                <dt className="text-xs font-semibold text-ink-500">{row.label}</dt>
                <dd className="truncate text-sm font-bold text-ink-900">{row.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-base font-extrabold text-ink-900">{t('app.nextStepTitle')}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">{t('app.nextStepDesc')}</p>
        <Link
          to={isAdmin ? '/admin' : '/app/catalog'}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          <PlayCircle size={18} weight="fill" />
          {isAdmin ? t('nav.adminStudents') : t('app.startLearning')}
          <Arrow size={16} />
        </Link>
      </section>
    </div>
  )
}

