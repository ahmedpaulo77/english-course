import { Navigate, Outlet, useLocation } from 'react-router-dom'
import SessionHeartbeat from '@/components/auth/SessionHeartbeat'
import { useAuthStore } from '@/store/auth'

/* حارس المسارات المحمية:
   - لو مفيش جلسة => نرجّعه لصفحة الدخول.
   - لو لسه على باسورد مؤقت => نحصره في صفحة تغيير الباسورد.
   - بنشغّل كمان القلب النابض عشان الجلسة تفضل شغالة أثناء الاستخدام. */
export default function RequireAuth() {
  const user = useAuthStore(state => state.user)
  const accessToken = useAuthStore(state => state.accessToken)
  const location = useLocation()

  if (!user || !accessToken) {
    return <Navigate to="/login" replace />
  }

  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />
  }

  return (
    <>
      <SessionHeartbeat />
      <Outlet />
    </>
  )
}
