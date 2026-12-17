import { ArrowLeft, ArrowRight, WhatsappLogo } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import Reveal from '@/components/ui/Reveal'
import { useLangStore, useT } from '@/i18n'
import type { DictKey } from '@/i18n/dictionary'
import { whatsappLink } from '@/lib/brand'
import { assetUrl } from '@/lib/assets'

/* بانر الدعوة الأخيرة — مشترك بين الرئيسية والكورسات وعن المنصة. */
export default function CtaBanner({
  titleKey = 'cta.title',
  subtitleKey = 'cta.subtitle',
  secondaryTo = '/courses',
  secondaryKey = 'about.ctaCourses',
}: {
  titleKey?: DictKey
  subtitleKey?: DictKey
  secondaryTo?: string
  secondaryKey?: DictKey
}) {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight

  return (
    <section className="pb-20 pt-6 md:pb-24">
      <div className="container-app">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#052925] px-6 py-16 text-center text-white shadow-2xl shadow-emerald-950/30 sm:px-14 sm:py-20">
            <img
              aria-hidden
              src={assetUrl('images/showcase.jpg')}
              alt=""
              loading="lazy"
              className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover opacity-30"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#04211d]/95 via-[#07403a]/85 to-[#04211d]/95"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -top-24 start-1/4 -z-10 h-72 w-72 animate-aurora rounded-full bg-amber-300/20 blur-3xl"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-24 end-10 -z-10 h-72 w-72 animate-aurora rounded-full bg-teal-300/20 blur-3xl [animation-delay:-7s]"
            />

            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-amber-100 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ring rounded-full bg-amber-300" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
              </span>
              {t('cta.badge')}
            </span>

            <h2 className="relative mx-auto mt-5 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl md:text-5xl">
              {t(titleKey)}
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl leading-relaxed text-white/80">
              {t(subtitleKey)}
            </p>

            <div className="relative mt-9 flex flex-wrap items-center justify-center gap-3">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-[#f6e7c8] px-7 py-3.5 text-sm font-extrabold text-[#0b3b35] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-amber-100"
              >
                <WhatsappLogo size={20} weight="fill" />
                {t('cta.whatsapp')}
              </a>
              <Link
                to={secondaryTo}
                className="group inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/5 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"
              >
                {t(secondaryKey)}
                <Arrow size={16} className="transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
