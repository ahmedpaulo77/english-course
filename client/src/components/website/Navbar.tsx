import { useState } from 'react'
import { Link } from 'react-router-dom'
import { List, X } from '@phosphor-icons/react'
import Logo from '@/components/ui/Logo'
import LanguageToggle from '@/components/ui/LanguageToggle'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { useT } from '@/i18n'
import type { DictKey } from '@/i18n/dictionary'

const NAV_LINKS: { href: string; key: DictKey }[] = [
  { href: '#features', key: 'nav.features' },
  { href: '#levels', key: 'nav.levels' },
  { href: '#how', key: 'nav.how' },
  { href: '#faq', key: 'nav.faq' },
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
    <header className="sticky top-0 z-50 border-b border-line/70 bg-surface/80 backdrop-blur-xl">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Link to="/" className="shrink-0" onClick={handleHomeClick}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map(link => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-ink-700 transition hover:text-brand-700"
            >
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageToggle />
          <Link
            to="/login"
            className="hidden rounded-full bg-brand-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 md:inline-flex"
          >
            {t('nav.login')}
          </Link>
          <button
            type="button"
            onClick={() => setOpen(value => !value)}
            aria-label="Menu"
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-700 transition hover:text-brand-700 md:hidden"
          >
            {open ? <X size={18} /> : <List size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line/70 bg-surface md:hidden">
          <div className="container-app flex flex-col gap-1 py-3">
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
              >
                {t(link.key)}
              </a>
            ))}
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-full bg-brand-600 px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-700"
            >
              {t('nav.login')}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
