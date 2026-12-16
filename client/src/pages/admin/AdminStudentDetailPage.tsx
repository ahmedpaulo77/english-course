import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, CheckCircle, FilmSlate, Stack, WarningCircle } from '@phosphor-icons/react'
import { ApiError } from '@/lib/api'
import {
  getStudent,
  listAdminLevels,
  listAdminVideos,
  setStudentGrants,
} from '@/lib/admin-api'
import { useLangStore, useT } from '@/i18n'

/* صفحة صلاحيات الطالب.

   الطالب بياخد صلاحية بطريقتين:
   - مستوى كامل (كل فيديوهات المستوى)، أو
   - فيديو معيّن بالذات.
   لما نحفظ، السيرفر بيستبدل صلاحيات الطالب القديمة باللي إحنا مختارينه. */
export default function AdminStudentDetailPage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const queryClient = useQueryClient()
  const { id = '' } = useParams()

  const [levelIds, setLevelIds] = useState<Set<string>>(new Set())
  const [videoIds, setVideoIds] = useState<Set<string>>(new Set())
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const detailQuery = useQuery({
    queryKey: ['admin', 'student', id],
    queryFn: () => getStudent(id),
    enabled: id.length > 0,
  })
  const levelsQuery = useQuery({ queryKey: ['admin', 'levels'], queryFn: listAdminLevels })
  const videosQuery = useQuery({ queryKey: ['admin', 'videos', 'all'], queryFn: () => listAdminVideos() })

  // أول ما بيانات الطالب توصل، نعبّي الاختيارات الحالية.
  useEffect(() => {
    if (detailQuery.data) {
      setLevelIds(new Set(detailQuery.data.levelGrants.map(g => g.id)))
      setVideoIds(new Set(detailQuery.data.videoGrants.map(g => g.id)))
    }
  }, [detailQuery.data])

  const saveMutation = useMutation({
    mutationFn: () => setStudentGrants(id, { levelIds: [...levelIds], videoIds: [...videoIds] }),
    onSuccess: () => {
      setError(null)
      setMessage(t('admin.grants.saved'))
      queryClient.invalidateQueries({ queryKey: ['admin', 'students'] })
    },
    onError: err => {
      setMessage(null)
      setError(err instanceof ApiError ? err.message : t('admin.grants.error'))
    },
  })

  const levelTitle = (level: { titleAr: string; titleEn?: string }) =>
    lang === 'en' && level.titleEn ? level.titleEn : level.titleAr

  // نجمّع الفيديوهات تحت كل مستوى عشان العرض يبقى مرتّب.
  const videosByLevel = useMemo(() => {
    const map = new Map<string, { id: string; title: string; order: number }[]>()
    for (const video of videosQuery.data ?? []) {
      const list = map.get(video.levelId) ?? []
      list.push({ id: video.id, title: video.title, order: video.order })
      map.set(video.levelId, list)
    }
    return map
  }, [videosQuery.data])

  function toggle(set: Set<string>, value: string) {
    const next = new Set(set)
    if (next.has(value)) next.delete(value)
    else next.add(value)
    return next
  }

  const Back = lang === 'ar' ? ArrowRight : ArrowLeft
  const loading = detailQuery.isLoading || levelsQuery.isLoading || videosQuery.isLoading

  return (
    <div className="space-y-6">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-500 transition hover:text-brand-700"
      >
        <Back size={16} />
        {t('admin.detail.back')}
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
          {t('admin.detail.title')}
        </h1>
        {detailQuery.data && (
          <p className="mt-1 font-semibold text-ink-500">
            {detailQuery.data.student.name} ·{' '}
            <span dir="ltr">{detailQuery.data.student.loginId}</span>
          </p>
        )}
      </div>

      {detailQuery.isError && (
        <p className="rounded-2xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-5 py-4 text-sm font-semibold text-red-700 dark:text-red-300">
          <WarningCircle size={18} weight="fill" className="me-1 inline" />
          {t('admin.students.error')}
        </p>
      )}

      {loading && <p className="text-ink-500">{t('admin.detail.loading')}</p>}

      {!loading && detailQuery.isSuccess && (
        <>
          {/* المستويات */}
          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2">
              <Stack size={20} weight="duotone" className="text-brand-600" />
              <h2 className="text-base font-extrabold text-ink-900">{t('admin.grants.levelsTitle')}</h2>
            </div>
            <p className="mt-1 text-xs font-semibold text-ink-500">{t('admin.grants.levelHint')}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {(levelsQuery.data ?? []).map(level => (
                <label
                  key={level.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-3 transition hover:border-brand-300"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-brand-600"
                    checked={levelIds.has(level.id)}
                    onChange={() => setLevelIds(set => toggle(set, level.id))}
                  />
                  <span className="flex-1 text-sm font-bold text-ink-900">
                    {levelTitle(level)}
                  </span>
                  <span className="text-xs font-semibold text-ink-500">
                    {level.videoCount} {t('admin.students.videoShort')}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* الفيديوهات المفردة */}
          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2">
              <FilmSlate size={20} weight="duotone" className="text-brand-600" />
              <h2 className="text-base font-extrabold text-ink-900">
                {t('admin.grants.videosTitle')}
              </h2>
            </div>
            <div className="mt-4 space-y-4">
              {(levelsQuery.data ?? []).map(level => {
                const videos = videosByLevel.get(level.id) ?? []
                if (videos.length === 0) return null
                return (
                  <div key={level.id}>
                    <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-ink-500">
                      {levelTitle(level)}
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {videos.map(video => (
                        <label
                          key={video.id}
                          className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-2.5 transition hover:border-brand-300"
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-brand-600"
                            checked={videoIds.has(video.id)}
                            onChange={() => setVideoIds(set => toggle(set, video.id))}
                          />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink-700">
                            {video.order}. {video.title}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {message && (
            <p className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-bold text-brand-800">
              <CheckCircle size={18} weight="fill" className="text-brand-600" />
              {message}
            </p>
          )}
          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300">
              {error}
            </p>
          )}

          <div className="sticky bottom-4">
            <button
              type="button"
              onClick={() => {
                setMessage(null)
                saveMutation.mutate()
              }}
              disabled={saveMutation.isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
            >
              {saveMutation.isPending ? t('admin.grants.saving') : t('admin.grants.save')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
