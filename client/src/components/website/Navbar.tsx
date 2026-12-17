import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { List, X } from '@phosphor-icons/react'
import Logo from '@/components/ui/Logo'
import LanguageToggle from '@/components/ui/LanguageToggle'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { useT } from '@/i18n'
import type { DictKey } from '@/i18n/dictionary'

const LINKS: { kind: 'route' | 'hash'; target: string; key: DictKey }[] = [
  { kind: 'hash', target: '#features', key: 'nav.features' },
  { kind: 'route', target: '/courses', key: 'nav.courses' },
  { kind: 'route', target: '/about', key: 'nav.about' },
  { kind: 'hash', target: '#faq', key: 'nav.faq' },
]

export default function Navbar() {
  const t = useT()
  const [open, setOpen] = useState(false)

  // لما تدوس على اللوجو: اقفل القايمة واطلع لفوق خالص.
  function handleHomeClick() {
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line/60 bg-surface/80 backdrop-blur-xl">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
      />
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Link to="/" className="shrink-0" onClick={handleHomeClick}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {LINKS.map(link =>
            link.kind === 'route' ? (
              <NavLink
                key={link.target}
                to={link.target}
                className={({ isActive }) =>
                  `nav-link text-sm font-semibold transition hover:text-brand-700 ${
                    isActive ? 'nav-link-active text-brand-700' : 'text-ink-700'
                  }`
                }
              >
                {t(link.key)}
              </NavLink>
            ) : (
              <Link
                key={link.target}
                to={{ pathname: '/', hash: link.target }}
                className="nav-link text-sm font-semibold text-ink-700 transition hover:text-brand-700"
              >
                {t(link.key)}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageToggle />
          <Link
            to="/login"
            className="group relative hidden overflow-hidden rounded-full bg-brand-600 px-5 py-2 text-sm font-bold text-white shadow-md shadow-brand-900/15 transition hover:-translate-y-0.5 hover:bg-brand-700 md:inline-flex"
          >
            <span aria-hidden className="pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 animate-shine bg-white/25" />
            {t('nav.login')}
          </Link>
          <button
            type="button"
            onClick={() => setOpen(value => !value)}
            aria-label="Menu"
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-700 transition hover:border-brand-300 hover:text-brand-700 md:hidden"
          >
            {open ? <X size={18} /> : <List size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line/70 bg-surface/95 backdrop-blur-xl md:hidden">
          <div className="container-app flex flex-col gap-1 py-3">
            {LINKS.map(link =>
              link.kind === 'route' ? (
                <NavLink
                  key={link.target}
                  to={link.target}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-ink-700 hover:bg-brand-50 hover:text-brand-700'
                    }`
                  }
                >
                  {t(link.key)}
                </NavLink>
              ) : (
                <Link
                  key={link.target}
                  to={{ pathname: '/', hash: link.target }}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
                >
                  {t(link.key)}
                </Link>
              ),
            )}
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-brand-600 px-4 py-2.5 text-center text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
            >
              {t('nav.login')}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
