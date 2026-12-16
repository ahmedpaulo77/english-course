/* ════════════════════════════════════════
   i18n بسيط: متجر اللغة + دالة الترجمة t()
   اللغة محفوظة في localStorage فتفضل بعد إعادة التحميل.
════════════════════════════════════════ */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ar, en, type DictKey } from './dictionary'

export type Lang = 'ar' | 'en'

const dictionaries = { ar, en } as const

interface LangState {
  lang: Lang
  setLang: (lang: Lang) => void
  toggle: () => void
}

export const useLangStore = create<LangState>()(
  persist(
    set => ({
      lang: 'ar',
      setLang: lang => set({ lang }),
      toggle: () => set(state => ({ lang: state.lang === 'ar' ? 'en' : 'ar' })),
    }),
    { name: 'courses-lang' },
  ),
)

/** يعيد دالة ترجمة تعتمد على اللغة الحالية. */
export function useT() {
  const lang = useLangStore(state => state.lang)
  const dict = dictionaries[lang]
  return (key: DictKey) => dict[key] ?? key
}
