import { apiFetch } from '@/lib/api'

/* دوال لوحة الأدمن (المدرسة): إدارة الطلاب، الصلاحيات، والفيديوهات.
   كل الدوال دي محتاجة جلسة أدمن — السيرفر بيرفض أي حد دوره مش ADMIN. */

export type StudentStatus = 'ACTIVE' | 'INACTIVE'

export interface AdminStudent {
  id: string
  loginId: string
  name: string
  phone: string | null
  status: StudentStatus
  mustChangePassword: boolean
  createdAt: string
  levelGrantCount: number
  videoGrantCount: number
  online: boolean
}

export interface StudentListResponse {
  students: AdminStudent[]
  total: number
  page: number
  pageSize: number
}

export interface AdminLevel {
  id: string
  slug: string
  titleAr: string
  titleEn: string
  order: number
  videoCount: number
}

export interface AdminVideo {
  id: string
  title: string
  bunnyGuid: string
  order: number
  source: string
  durationSeconds: number | null
  thumbnailUrl: string | null
  levelId: string
  level?: { id: string; titleAr: string; order: number }
}

export interface StudentDetailResponse {
  student: AdminStudent
  levelGrants: { id: string; slug: string; titleAr: string; order: number }[]
  videoGrants: { id: string; title: string; order: number; level: { id: string; titleAr: string; order: number } }[]
}

/* ── الطلاب ── */

export function listStudents(params: { search?: string; page?: number; pageSize?: number } = {}) {
  const query = new URLSearchParams()
  if (params.search) query.set('search', params.search)
  if (params.page) query.set('page', String(params.page))
  if (params.pageSize) query.set('pageSize', String(params.pageSize))
  const qs = query.toString()
  return apiFetch<StudentListResponse>(`/admin/students${qs ? `?${qs}` : ''}`)
}

export function createStudent(body: {
  name: string
  loginId: string
  phone?: string
  password?: string
}) {
  return apiFetch<{ student: AdminStudent; temporaryPassword: string }>('/admin/students', {
    method: 'POST',
    body,
  })
}

export function updateStudent(id: string, body: { name?: string; phone?: string | null; status?: StudentStatus }) {
  return apiFetch<{ student: AdminStudent }>(`/admin/students/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body,
  })
}

export function resetStudentPassword(id: string) {
  return apiFetch<{ ok: true; temporaryPassword: string }>(
    `/admin/students/${encodeURIComponent(id)}/reset-password`,
    { method: 'POST' },
  )
}

export function resetStudentSessions(id: string) {
  return apiFetch<{ ok: true; revoked: number }>(
    `/admin/students/${encodeURIComponent(id)}/reset-sessions`,
    { method: 'POST' },
  )
}

export function getStudent(id: string) {
  return apiFetch<StudentDetailResponse>(`/admin/students/${encodeURIComponent(id)}`)
}

export function setStudentGrants(id: string, body: { levelIds: string[]; videoIds: string[] }) {
  return apiFetch<{ ok: true; levelCount: number; videoCount: number }>(
    `/admin/students/${encodeURIComponent(id)}/grants`,
    { method: 'PUT', body },
  )
}

/* ── المستويات والفيديوهات ── */

export async function listAdminLevels() {
  const data = await apiFetch<{ levels: AdminLevel[] }>('/admin/levels')
  return data.levels
}

export async function listAdminVideos(params: { levelId?: string; search?: string } = {}) {
  const query = new URLSearchParams()
  if (params.levelId) query.set('levelId', params.levelId)
  if (params.search) query.set('search', params.search)
  const qs = query.toString()
  const data = await apiFetch<{ videos: AdminVideo[] }>(`/admin/videos${qs ? `?${qs}` : ''}`)
  return data.videos
}

export function createVideo(body: {
  title: string
  levelId: string
  bunnyGuid: string
  order?: number
}) {
  return apiFetch<{ video: AdminVideo }>('/admin/videos', { method: 'POST', body })
}

export function deleteVideo(id: string) {
  return apiFetch<{ ok: true }>(`/admin/videos/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
