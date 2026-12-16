import { useEffect } from 'react'
import { apiFetch } from '@/lib/api'

/* القلب النابض للجلسة (heartbeat).

   الجلسة في السيرفر بتخلص لوحدها بعد ~20 دقيقة من غير نشاط. لو الطالب
   سايب الصفحة مفتوحة بيتفرج، من غير النبضات دي الجلسة هتقفل عليه في النص.
   فبنبعت نبضة كل 3 دقايق، وكمان مرة أول ما الصفحة تفتح.

   ملاحظة: لو التوكن (access) انتهت صلاحيته، apiFetch بيجدّده تلقائياً. */
const HEARTBEAT_MS = 3 * 60 * 1000

export default function SessionHeartbeat() {
  useEffect(() => {
    let cancelled = false

    const ping = () => {
      apiFetch('/auth/heartbeat', { method: 'POST' }).catch(() => {
        // لو الجلسة انتهت فعلاً، apiFetch هيصفّر الحالة والحارس هيوديه للدخول.
      })
    }

    if (!cancelled) ping()
    const id = setInterval(ping, HEARTBEAT_MS)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  return null
}
