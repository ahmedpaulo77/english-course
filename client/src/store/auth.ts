import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/* حالة الدخول: المستخدم + التوكنات.
   بنحفظها في المتصفح عشان الجلسة تفضل شغالة بعد تحديث الصفحة. */

export type Role = 'ADMIN' | 'STUDENT'

export interface AuthUser {
  id: string
  loginId: string
  name: string
  phone: string | null
  role: Role
  mustChangePassword: boolean
}

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  setSession: (session: { user: AuthUser; accessToken: string; refreshToken: string }) => void
  setUser: (user: AuthUser) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: session =>
        set({
          user: session.user,
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
        }),
      setUser: user => set({ user }),
      clear: () => set({ user: null, accessToken: null, refreshToken: null }),
    }),
    { name: 'courses-auth' },
  ),
)
