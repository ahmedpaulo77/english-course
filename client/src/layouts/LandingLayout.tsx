import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '@/components/website/Navbar'
import Footer from '@/components/website/Footer'

/** شريط تقدّم القراءة أعلى الصفحة (رفيع وأنيق). */
function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent">
      <div
        className="h-full origin-left bg-gradient-to-r from-brand-500 via-amber-300 to-brand-500 transition-[width] duration-150 ease-out rtl:origin-right"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  )
}

/** عند تغيير الصفحة: يرجع لفوق، أو يعمل scroll للـ hash لو موجود. */
function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
      return () => window.clearTimeout(timer)
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

/** تخطيط الصفحات العامة (الموقع التعريفي). */
export default function LandingLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <ScrollProgress />
      <ScrollManager />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
