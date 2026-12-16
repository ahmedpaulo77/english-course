import { apiFetch } from '@/lib/api'

/* دوال الاتصال بواجهات المحتوى (المستويات والفيديوهات ورابط التشغيل).
   السيرفر مسؤول عن التحقق من الصلاحيات، فإحنا بنعرض بس اللي بيرجعلنا. */

export interface LevelSummary {
  id: string
  slug: string
  titleAr: string
  titleEn: string
  order: number
  /** الطالب عنده صلاحية المستوى كامل؟ */
  hasLevelGrant: boolean
  accessibleVideoCount: number
  totalVideoCount: number
}

export interface VideoLevelRef {
  id: string
  titleAr: string
  order: number
}

export interface VideoSummary {
  id: string
  title: string
  order: number
  durationSeconds: number | null
  thumbnailUrl: string | null
  level: VideoLevelRef
}

export interface PlaybackResponse {
  video: {
    id: string
    title: string
    order: number
    durationSeconds: number | null
    level: VideoLevelRef
  }
  playback: {
    provider: string
    embedUrl: string
    /** وقت انتهاء صلاحية الرابط (ISO) أو null لو التشغيل من غير توكن. */
    expiresAt: string | null
  }
}

/** المستويات اللي فيها فيديوهات متاحة للطالب. */
export async function fetchLevels(): Promise<LevelSummary[]> {
  const data = await apiFetch<{ levels: LevelSummary[] }>('/levels')
  return data.levels
}

/** الفيديوهات المتاحة، مع فلترة اختيارية بمستوى معيّن. */
export async function fetchVideos(levelId?: string): Promise<VideoSummary[]> {
  const query = levelId ? `?levelId=${encodeURIComponent(levelId)}` : ''
  const data = await apiFetch<{ videos: VideoSummary[] }>(`/videos${query}`)
  return data.videos
}

/** رابط التشغيل الموقّع لفيديو معيّن. */
export function fetchPlayback(videoId: string): Promise<PlaybackResponse> {
  return apiFetch<PlaybackResponse>(`/videos/${encodeURIComponent(videoId)}/playback`)
}

/** يحوّل عدد الثواني لصيغة mm:ss (مثال: 9:05 أو 1:02:30). */
export function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return '—'
  const total = Math.floor(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m)
  return h > 0 ? `${h}:${mm}:${String(s).padStart(2, '0')}` : `${mm}:${String(s).padStart(2, '0')}`
}
