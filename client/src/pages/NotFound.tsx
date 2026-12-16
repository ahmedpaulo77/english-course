import { Link } from 'react-router-dom'
import { House } from '@phosphor-icons/react'
import { useT } from '@/i18n'

export default function NotFound() {
  const t = useT()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="text-6xl font-extrabold text-brand-200">404</span>
      <h1 className="text-2xl font-extrabold text-ink-900">{t('notfound.title')}</h1>
      <p className="max-w-sm text-ink-500">{t('notfound.desc')}</p>
      <Link
        to="/"
        className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
      >
        <House size={18} />
        {t('notfound.back')}
      </Link>
    </div>
  )
}
