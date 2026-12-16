import { Moon, Sun } from '@phosphor-icons/react'
import { useThemeStore } from '@/store/theme'

/** زر تبديل الوضع بين الفاتح والداكن. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useThemeStore(state => state.theme)
  const toggle = useThemeStore(state => state.toggle)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
      title={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
      className={`relative grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-ink-300/70 bg-surface text-ink-700 transition hover:border-brand-400 hover:text-brand-700 ${className}`}
    >
      <Sun
        size={18}
        weight="bold"
        className={`absolute transition-all duration-500 ${
          isDark ? 'translate-y-6 rotate-90 opacity-0' : 'translate-y-0 rotate-0 opacity-100'
        }`}
      />
      <Moon
        size={18}
        weight="bold"
        className={`absolute transition-all duration-500 ${
          isDark ? 'translate-y-0 rotate-0 opacity-100' : '-translate-y-6 -rotate-90 opacity-0'
        }`}
      />
    </button>
  )
}
