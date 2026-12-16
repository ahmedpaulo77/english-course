import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { SignOut } from '@phosphor-icons/react'
import Logo from '@/components/ui/Logo'
import LanguageToggle from '@/components/ui/LanguageToggle'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { logout } from '@/lib/auth-api'
import { useAuthStore } from '@/store/auth'
import { useT } from '@/i18n'
import type { DictKey } from '@/i18n/dictionary'

/* تخطيط مساحة المستخدم بعد الدخول: هيدر فيه التنقّل وبياناته وزر خروج.
   روابط التنقّل بتختلف حسب الدور (طالب / أدمن). */

const STUDENT_LINKS: { to: string; key: DictKey; end?: boolean }[] = [
  { to: '/app', key: 'nav.appHome', end: true },
  { to: '/app/catalog', key: 'nav.catalog' },
]

const ADMIN_LINKS: { to: string; key: DictKey; end?: boolean }[] = [
  { to: '/admin', key: 'nav.adminStudents', end: true },
  { to: '/admin/videos', key: 'nav.adminVideos' },
]

export default function AppLayout() {
  const t = useT()
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)

  const isAdmin = user?.role === 'ADMIN'
  const links = isAdmin ? ADMIN_LINKS : STUDENT_LINKS
  const homeLink = isAdmin ? '/admin' : '/app'

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-1.5 text-sm font-bold transition ${
      isActive ? 'bg-brand-600 text-white' : 'text-ink-700 hover:bg-brand-50 hover:text-brand-700'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/85 backdrop-blur-xl">
        <div className="container-app flex h-16 items-center justify-between gap-4">
          <Link
            to={homeLink}
            className="shrink-0"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map(link => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {t(link.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden text-sm font-bold text-ink-700 sm:inline">
                {isAdmin ? t('admin.displayName') : user.name}
              </span>
            )}
            <ThemeToggle />
            <LanguageToggle />
            <NavLink
              to="/change-password"
              className="hidden rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-bold text-ink-700 transition hover:border-brand-400 hover:text-brand-700 sm:inline-flex"
            >
              {t('auth.changeTitle')}
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-bold text-ink-700 transition hover:border-brand-400 hover:text-brand-700"
            >
              <SignOut size={16} />
              <span className="hidden sm:inline">{t('auth.logout')}</span>
            </button>
          </div>
        </div>

        {/* تنقّل الموبايل */}
        <nav className="container-app flex items-center gap-1 pb-2 md:hidden">
          {links.map(link => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {t(link.key)}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="container-app flex-1 py-8">
        <Outlet />
      </main>
    </div>
  )
}
