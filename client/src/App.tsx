import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useLangStore } from '@/i18n'
import { useThemeStore } from '@/store/theme'
import LandingLayout from '@/layouts/LandingLayout'
import AuthLayout from '@/layouts/AuthLayout'
import AppLayout from '@/layouts/AppLayout'
import RequireAuth from '@/components/auth/RequireAuth'
import RequireRole from '@/components/auth/RequireRole'
import HomePage from '@/pages/website/HomePage'
import CoursesPage from '@/pages/website/CoursesPage'
import AboutPage from '@/pages/website/AboutPage'
import LoginPage from '@/pages/auth/LoginPage'
import ChangePasswordPage from '@/pages/auth/ChangePasswordPage'
import DashboardHome from '@/pages/app/DashboardHome'
import CatalogPage from '@/pages/app/CatalogPage'
import LevelPage from '@/pages/app/LevelPage'
import VideoWatchPage from '@/pages/app/VideoWatchPage'
import AdminStudentsPage from '@/pages/admin/AdminStudentsPage'
import AdminStudentDetailPage from '@/pages/admin/AdminStudentDetailPage'
import AdminVideosPage from '@/pages/admin/AdminVideosPage'
import NotFound from '@/pages/NotFound'

/** يضبط اتجاه الصفحة واللغة على مستوى <html> حسب اللغة المختارة. */
function LanguageEffect() {
  const lang = useLangStore(state => state.lang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  return null
}

/** يضبط الوضع (فاتح/داكن) على مستوى <html> بإضافة الكلاس dark. */
function ThemeEffect() {
  const theme = useThemeStore(state => state.theme)
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
  }, [theme])
  return null
}

export default function App() {
  return (
    <>
      <LanguageEffect />
      <ThemeEffect />
      <Routes>
        {/* الصفحة التعريفية العامة */}
        <Route element={<LandingLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Route>

        {/* الدخول */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* المسارات المحمية: محتاجة جلسة صالحة */}
        <Route element={<RequireAuth />}>
          <Route element={<AuthLayout />}>
            <Route path="/change-password" element={<ChangePasswordPage />} />
          </Route>

          {/* مساحة الطالب (ومساحة المستخدم عامةً) */}
          <Route element={<AppLayout />}>
            <Route path="/app" element={<DashboardHome />} />
            <Route path="/app/catalog" element={<CatalogPage />} />
            <Route path="/app/levels/:levelId" element={<LevelPage />} />
            <Route path="/app/watch/:id" element={<VideoWatchPage />} />
          </Route>

          {/* لوحة الأدمن: للأدمن فقط */}
          <Route element={<RequireRole allow={['ADMIN']} />}>
            <Route element={<AppLayout />}>
              <Route path="/admin" element={<AdminStudentsPage />} />
              <Route path="/admin/students/:id" element={<AdminStudentDetailPage />} />
              <Route path="/admin/videos" element={<AdminVideosPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
