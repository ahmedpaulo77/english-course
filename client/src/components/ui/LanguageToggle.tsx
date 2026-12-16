import { Translate } from '@phosphor-icons/react'
import { useLangStore } from '@/i18n'

/** زر تبديل اللغة بين العربية والإنجليزية. */
export default function LanguageToggle({ className = '' }: { className?: string }) {
  const lang = useLangStore(state => state.lang)
  const toggle = useLangStore(state => state.toggle)

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Change language"
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-bold text-ink-700 transition hover:border-brand-400 hover:text-brand-700 ${className}`}
    >
      <Translate size={16} />
      {lang === 'ar' ? 'EN' : 'ع'}
    </button>
  )
}
