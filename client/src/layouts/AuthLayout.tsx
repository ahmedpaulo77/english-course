import { Link, Outlet, useNavigate } from 'react-router-dom'
import { House, SignOut } from '@phosphor-icons/react'
import Logo from '@/components/ui/Logo'
import LanguageToggle from '@/components/ui/LanguageToggle'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { logout } from '@/lib/auth-api'
import { useAuthStore } from '@/store/auth'
import { useT } from '@/i18n'

/* تخطيط بسيط لصفحات الدخول وتغيير الباسورد: بطاقة في وسط الشاشة.
   زرار الخروج بيظهر بس لو فيه مستخدم مسجّل (صفحة تغيير الباسورد)،
   عشان الطالب لو نسا الباسورد يقدر يخرج ويرجع يدخل من الأول. */
export default function AuthLayout() {
  const t = useT()
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -end-24 h-96 w-96 animate-blob rounded-full bg-brand-300/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -start-24 h-96 w-96 animate-blob rounded-full bg-accent-400/25 blur-3xl [animation-delay:-6s]"
      />

      <header className="container-app relative flex h-16 items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-bold text-ink-700 transition hover:border-brand-400 hover:text-brand-700"
            >
              <SignOut size={16} />
              <span className="hidden sm:inline">{t('auth.logout')}</span>
            </button>
          )}
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </header>

      <main className="relative flex flex-1 items-start justify-center px-5 pb-16 pt-6 sm:items-center sm:pt-0">
        <div className="w-full max-w-md">
          <Outlet />
          <Link
            to="/"
            className="mt-6 flex items-center justify-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700"
          >
            <House size={16} />
            {t('auth.backHome')}
          </Link>
        </div>
      </main>
    </div>
  )
}
