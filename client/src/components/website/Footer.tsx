import { ArrowUpRight, EnvelopeSimple, WhatsappLogo } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import Logo from '@/components/ui/Logo'
import { useT } from '@/i18n'
import { BRAND, whatsappLink } from '@/lib/brand'

export default function Footer() {
  const t = useT()

  const links = [
    { to: '/', label: t('courses.crumbHome') },
    { to: '/courses', label: t('nav.courses') },
    { to: '/about', label: t('nav.about') },
    { to: { pathname: '/', hash: '#faq' }, label: t('nav.faq') },
  ]

  return (
    <footer className="relative overflow-hidden bg-[#04211d] text-white/70">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 start-1/4 h-72 w-72 rounded-full bg-teal-400/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-10 h-64 w-64 rounded-full bg-amber-300/10 blur-3xl"
      />

      <div className="container-app relative grid gap-10 py-14 md:grid-cols-[1.2fr_0.8fr_1fr]">
        <div className="space-y-4">
          <div className="[&_*]:!text-white">
            <Logo />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-white/60">{t('brand.tagline')}</p>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/10 px-3.5 py-1.5 text-xs font-bold text-amber-100">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            {t('footer.members')}
          </span>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-white">{t('footer.links')}</h3>
          <ul className="space-y-2.5">
            {links.map(link => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/65 transition hover:text-amber-200"
                >
                  {link.label}
                  <ArrowUpRight
                    size={13}
                    className="opacity-0 transition group-hover:opacity-100 rtl:-scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-white">{t('footer.contact')}</h3>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer"
            className="flex w-fit items-center gap-2 text-sm font-semibold text-white/70 transition hover:text-amber-200"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-amber-200">
              <WhatsappLogo size={16} weight="fill" />
            </span>
            WhatsApp
          </a>
          <p className="flex items-center gap-2 text-sm text-white/60">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-amber-200">
              <EnvelopeSimple size={16} />
            </span>
            {BRAND.email}
          </p>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-app flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/45 sm:flex-row">
          <span>
            © {new Date().getFullYear()} {BRAND.name}. {t('footer.rights')}
          </span>
          <span className="font-semibold text-white/35">A1 → C1</span>
        </div>
      </div>
    </footer>
  )
}
