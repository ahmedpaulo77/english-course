import { apiFetch } from '@/lib/api'
import { getDeviceId } from '@/lib/device'
import { useAuthStore, type AuthUser } from '@/store/auth'

/* دوال المصادقة: دخول، خروج، تغيير باسورد، وجلب بيانات المستخدم. */

interface SessionResponse {
  user: AuthUser
  accessToken: string
  refreshToken: string
}

export async function login(loginId: string, password: string): Promise<AuthUser> {
  const session = await apiFetch<SessionResponse>('/auth/login', {
    method: 'POST',
    auth: false,
    // deviceId بيميّز الجهاز عشان قاعدة "جهاز واحد" تشتغل صح.
    body: { loginId, password, deviceId: getDeviceId() },
  })
  useAuthStore.getState().setSession(session)
  return session.user
}

export async function logout(): Promise<void> {
  const { refreshToken, clear } = useAuthStore.getState()
  try {
    if (refreshToken) {
      await apiFetch('/auth/logout', { method: 'POST', auth: false, body: { refreshToken } })
    }
  } catch {
    // لو الخروج فشل لأي سبب، بنكمّل ونصفّر الجلسة محلياً برضه.
  }
  clear()
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiFetch('/auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  })
  // بعد التغيير، مبقاش فيه باسورد مؤقت.
  const user = useAuthStore.getState().user
  if (user) useAuthStore.getState().setUser({ ...user, mustChangePassword: false })
}

export async function fetchMe(): Promise<AuthUser> {
  const { user } = await apiFetch<{ user: AuthUser }>('/auth/me')
  useAuthStore.getState().setUser(user)
  return user
}
