import { WhatsappLogo } from '@phosphor-icons/react'
import Logo from '@/components/ui/Logo'
import { useT } from '@/i18n'
import { BRAND, whatsappLink } from '@/lib/brand'

export default function Footer() {
  const t = useT()

  return (
    <footer className="border-t border-line/70 bg-surface">
      <div className="container-app grid gap-8 py-12 md:grid-cols-3">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-ink-500">{t('brand.tagline')}</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-ink-900">{t('footer.contact')}</h3>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink-700 transition hover:text-brand-700"
          >
            <WhatsappLogo size={18} weight="fill" className="text-brand-600" />
            WhatsApp
          </a>
          <p className="text-sm text-ink-500">{BRAND.email}</p>
        </div>

        <div className="space-y-3 md:text-end">
          <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
            {t('footer.members')}
          </span>
        </div>
      </div>

      <div className="border-t border-line/70">
        <div className="container-app flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-500 sm:flex-row">
          <span>
            © {new Date().getFullYear()} {BRAND.name}. {t('footer.rights')}
          </span>
        </div>
      </div>
    </footer>
  )
}
