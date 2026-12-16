/* ════════════════════════════════════════
   متجر الوضع (فاتح/داكن)
   محفوظ في localStorage فيفضل بعد إعادة التحميل.
════════════════════════════════════════ */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'light' | 'dark'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggle: () => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    set => ({
      theme: 'dark',
      setTheme: theme => set({ theme }),
      toggle: () => set(state => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
    }),
    { name: 'courses-theme' },
  ),
)
