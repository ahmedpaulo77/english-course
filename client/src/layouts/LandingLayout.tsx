import { Outlet } from 'react-router-dom'
import Navbar from '@/components/website/Navbar'
import Footer from '@/components/website/Footer'

/** تخطيط الصفحات العامة (الموقع التعريفي). */
export default function LandingLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
