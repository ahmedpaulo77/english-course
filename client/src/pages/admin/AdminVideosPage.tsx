import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle, FilmSlate, MagnifyingGlass, Plus, Trash } from '@phosphor-icons/react'
import { ApiError } from '@/lib/api'
import { createVideo, deleteVideo, listAdminLevels, listAdminVideos } from '@/lib/admin-api'
import { useLangStore, useT } from '@/i18n'

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink-900 outline-none transition placeholder:font-normal placeholder:text-ink-500/70 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-600/25'

/* صفحة إدارة الفيديوهات.

   الفيديوهات بتترفع يدوي من لوحة Bunny، وهنا بنسجّل بياناتها بس:
   العنوان + المستوى + الترتيب + رقم الفيديو (GUID). السيرفر مش بيمسك
   ملف الفيديو نفسه. */
export default function AdminVideosPage() {
  const t = useT()
  const lang = useLangStore(state => state.lang)
  const queryClient = useQueryClient()

  const [filterLevelId, setFilterLevelId] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const levelsQuery = useQuery({ queryKey: ['admin', 'levels'], queryFn: listAdminLevels })
  const videosQuery = useQuery({
    queryKey: ['admin', 'videos', filterLevelId, search],
    queryFn: () => listAdminVideos({ levelId: filterLevelId || undefined, search: search || undefined }),
  })

  const levels = levelsQuery.data ?? []
  const videos = videosQuery.data ?? []

  const levelTitle = (level?: { titleAr: string; titleEn?: string }) =>
    level ? (lang === 'en' && level.titleEn ? level.titleEn : level.titleAr) : ''

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin', 'videos'] })

  const createMutation = useMutation({
    mutationFn: createVideo,
    onSuccess: () => {
      setError(null)
      setMessage(t('admin.videos.added'))
      refresh()
    },
    onError: err => {
      setMessage(null)
      setError(err instanceof ApiError ? err.message : t('admin.videos.error'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteVideo,
    onSuccess: () => {
      setMessage(t('admin.videos.deleted'))
      refresh()
    },
    onError: err => setError(err instanceof ApiError ? err.message : t('admin.videos.error')),
  })

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage(null)
    setError(null)
    const form = event.currentTarget
    const formData = new FormData(form)
    const orderRaw = String(formData.get('order') ?? '').trim()
    createMutation.mutate(
      {
        title: String(formData.get('title') ?? '').trim(),
        levelId: String(formData.get('levelId') ?? ''),
        bunnyGuid: String(formData.get('bunnyGuid') ?? '').trim(),
        order: orderRaw ? Number(orderRaw) : undefined,
      },
      { onSuccess: () => form.reset() },
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">{t('admin.videos.title')}</h1>
        <p className="mt-1 text-ink-500">{t('admin.videos.subtitle')}</p>
      </div>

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

      {/* فورم إضافة فيديو */}
      <form
        onSubmit={handleAdd}
        className="grid gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <h2 className="text-base font-extrabold text-ink-900">{t('admin.videos.addTitle')}</h2>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('admin.videos.videoTitle')}
          </label>
          <input name="title" className={inputClass} required minLength={2} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('admin.videos.level')}
          </label>
          <select name="levelId" className={inputClass} required defaultValue="">
            <option value="" disabled>
              {t('admin.videos.level')}
            </option>
            {levels.map(level => (
              <option key={level.id} value={level.id}>
                {levelTitle(level)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('admin.videos.order')}
          </label>
          <input name="order" type="number" min={1} dir="ltr" className={inputClass} />
          <p className="mt-1.5 text-xs text-ink-500">{t('admin.videos.orderHint')}</p>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('admin.videos.bunnyGuid')}
          </label>
          <input name="bunnyGuid" dir="ltr" className={inputClass} required />
          <p className="mt-1.5 text-xs text-ink-500">{t('admin.videos.bunnyGuidHint')}</p>
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            <Plus size={18} weight="bold" />
            {createMutation.isPending ? t('admin.videos.adding') : t('admin.videos.add')}
          </button>
        </div>
      </form>

      {/* الفلاتر */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <MagnifyingGlass
            size={18}
            className="pointer-events-none absolute inset-y-0 start-3.5 my-auto text-ink-500"
          />
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder={t('admin.videos.searchPlaceholder')}
            className={`${inputClass} ps-10`}
          />
        </div>
        <select
          value={filterLevelId}
          onChange={event => setFilterLevelId(event.target.value)}
          className={`${inputClass} w-auto`}
        >
          <option value="">{t('admin.videos.allLevels')}</option>
          {levels.map(level => (
            <option key={level.id} value={level.id}>
              {levelTitle(level)}
            </option>
          ))}
        </select>
      </div>

      {/* القائمة */}
      {videosQuery.isLoading && <p className="text-ink-500">{t('admin.videos.loading')}</p>}
      {videosQuery.isError && (
        <p className="rounded-2xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-5 py-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {t('admin.videos.error')}
        </p>
      )}
      {videosQuery.isSuccess && videos.length === 0 && (
        <div className="rounded-2xl border border-dashed border-brand-300 bg-surface p-8 text-center">
          <FilmSlate size={38} weight="duotone" className="mx-auto text-brand-500" />
          <p className="mt-3 text-sm font-semibold text-ink-500">{t('admin.videos.empty')}</p>
        </div>
      )}

      {videos.length > 0 && (
        <ul className="space-y-2">
          {videos.map(video => (
            <li
              key={video.id}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-sm font-extrabold text-brand-700">
                {video.order}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink-900">{video.title}</p>
                <p className="truncate text-xs font-semibold text-ink-500">
                  {levelTitle(video.level)} · <span dir="ltr">{video.bunnyGuid}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t('admin.videos.confirmDelete'))) deleteMutation.mutate(video.id)
                }}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-surface px-3 py-1.5 text-xs font-bold text-red-600 dark:text-red-300 transition hover:bg-red-50 dark:hover:bg-red-500/10 disabled:opacity-60"
              >
                <Trash size={14} />
                {t('admin.videos.delete')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
