import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore, type Role } from '@/store/auth'

/* حارس حسب الدور: بيسمح بمسارات معيّنة لأدوار محدّدة بس.
   مثال: مسارات /admin لازم يكون المستخدم ADMIN. */
export default function RequireRole({ allow }: { allow: Role[] }) {
  const user = useAuthStore(state => state.user)

  if (!user) return <Navigate to="/login" replace />
  if (!allow.includes(user.role)) return <Navigate to="/app" replace />

  return <Outlet />
}
