import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle,
  Copy,
  Key,
  MagnifyingGlass,
  Plus,
  Prohibit,
  SignIn,
  Users,
  X,
} from '@phosphor-icons/react'
import { ApiError } from '@/lib/api'
import {
  createStudent,
  listStudents,
  resetStudentPassword,
  resetStudentSessions,
  updateStudent,
  type AdminStudent,
} from '@/lib/admin-api'
import { useT } from '@/i18n'

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink-900 outline-none transition placeholder:font-normal placeholder:text-ink-500/70 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-600/25'

const btnGhost =
  'inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-bold text-ink-700 transition hover:border-brand-400 hover:text-brand-700 disabled:opacity-60'

const PAGE_SIZE = 20

/* لوحة إدارة الطلاب: إنشاء، بحث، تفعيل/إيقاف، إعادة باسورد، تصفير جلسات،
   والانتقال لصفحة الصلاحيات. */
export default function AdminStudentsPage() {
  const t = useT()
  const queryClient = useQueryClient()

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showCreate, setShowCreate] = useState(false)
  const [notice, setNotice] = useState<{ message: string; password?: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  // تأخير بسيط للبحث عشان ما نبعتش طلب مع كل حرف.
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(id)
  }, [searchInput])

  const studentsQuery = useQuery({
    queryKey: ['admin', 'students', search, page],
    queryFn: () => listStudents({ search: search || undefined, page, pageSize: PAGE_SIZE }),
  })

  const students = studentsQuery.data?.students ?? []
  const total = studentsQuery.data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin', 'students'] })

  const createMutation = useMutation({
    mutationFn: createStudent,
    onSuccess: data => {
      setShowCreate(false)
      setNotice({ message: t('admin.students.created'), password: data.temporaryPassword })
      refresh()
    },
    onError: err => setError(err instanceof ApiError ? err.message : t('admin.students.error')),
  })

  const statusMutation = useMutation({
    mutationFn: (student: AdminStudent) =>
      updateStudent(student.id, { status: student.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' }),
    onSuccess: refresh,
    onError: err => setError(err instanceof ApiError ? err.message : t('admin.students.error')),
  })

  const resetPasswordMutation = useMutation({
    mutationFn: (id: string) => resetStudentPassword(id),
    onSuccess: data => {
      setNotice({ message: t('admin.students.resetPassword'), password: data.temporaryPassword })
      refresh()
    },
    onError: err => setError(err instanceof ApiError ? err.message : t('admin.students.error')),
  })

  const resetSessionsMutation = useMutation({
    mutationFn: (id: string) => resetStudentSessions(id),
    onSuccess: () => {
      setNotice({ message: t('admin.students.sessionsReset') })
      refresh()
    },
    onError: err => setError(err instanceof ApiError ? err.message : t('admin.students.error')),
  })

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '').trim()
    createMutation.mutate({
      name: String(form.get('name') ?? '').trim(),
      loginId: String(form.get('loginId') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim() || undefined,
      password: password || undefined,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
            {t('admin.students.title')}
          </h1>
          <p className="mt-1 text-ink-500">{t('admin.students.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowCreate(value => !value)
            setError(null)
          }}
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          {showCreate ? <X size={18} /> : <Plus size={18} weight="bold" />}
          {showCreate ? t('admin.students.cancel') : t('admin.students.add')}
        </button>
      </div>

      {/* بانر الباسورد المؤقت / التنبيهات */}
      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4">
          <div className="flex items-center gap-2 text-sm font-bold text-brand-800">
            <CheckCircle size={20} weight="fill" className="text-brand-600" />
            {notice.message}
          </div>
          {notice.password && (
            <div className="flex items-center gap-2">
              <code
                dir="ltr"
                className="rounded-lg border border-brand-300 bg-surface px-3 py-1.5 text-sm font-bold text-ink-900"
              >
                {notice.password}
              </code>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(notice.password ?? '')}
                className={btnGhost}
              >
                <Copy size={14} />
                {t('admin.students.password')}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-ink-500 transition hover:text-ink-900"
            aria-label={t('admin.students.cancel')}
          >
            <X size={18} />
          </button>
        </div>
      )}
      {notice?.password && (
        <p className="text-xs font-semibold text-ink-500">{t('admin.students.tempPasswordNote')}</p>
      )}

      {/* فورم إنشاء طالب */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <h2 className="text-base font-extrabold text-ink-900">{t('admin.students.addTitle')}</h2>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-ink-700">
              {t('admin.students.name')}
            </label>
            <input name="name" className={inputClass} required minLength={2} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-ink-700">
              {t('admin.students.loginId')}
            </label>
            <input name="loginId" dir="ltr" className={inputClass} required minLength={3} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-ink-700">
              {t('admin.students.phone')}
            </label>
            <input name="phone" dir="ltr" className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-ink-700">
              {t('admin.students.password')}
            </label>
            <input name="password" dir="ltr" className={inputClass} />
            <p className="mt-1.5 text-xs text-ink-500">{t('admin.students.passwordHint')}</p>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {createMutation.isPending ? t('admin.students.creating') : t('admin.students.create')}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      {/* البحث */}
      <div className="relative">
        <MagnifyingGlass
          size={18}
          className="pointer-events-none absolute inset-y-0 start-3.5 my-auto text-ink-500"
        />
        <input
          value={searchInput}
          onChange={event => setSearchInput(event.target.value)}
          placeholder={t('admin.students.searchPlaceholder')}
          className={`${inputClass} ps-10`}
        />
      </div>

      {/* القائمة */}
      {studentsQuery.isLoading && <p className="text-ink-500">{t('admin.students.loading')}</p>}
      {studentsQuery.isError && (
        <p className="rounded-2xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-5 py-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {t('admin.students.error')}
        </p>
      )}
      {studentsQuery.isSuccess && students.length === 0 && (
        <div className="rounded-2xl border border-dashed border-brand-300 bg-surface p-8 text-center">
          <Users size={38} weight="duotone" className="mx-auto text-brand-500" />
          <p className="mt-3 text-sm font-semibold text-ink-500">{t('admin.students.empty')}</p>
        </div>
      )}

      {students.length > 0 && (
        <ul className="space-y-3">
          {students.map(student => (
            <li
              key={student.id}
              className="rounded-2xl border border-line bg-surface p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-ink-900">{student.name}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        student.status === 'ACTIVE'
                          ? 'bg-brand-50 text-brand-700'
                          : 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {student.status === 'ACTIVE'
                        ? t('admin.students.active')
                        : t('admin.students.inactive')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        student.online ? 'bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-300' : 'bg-ink-300/30 text-ink-500'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          student.online ? 'bg-green-500' : 'bg-ink-500/50'
                        }`}
                      />
                      {student.online ? t('admin.students.online') : t('admin.students.offline')}
                    </span>
                    {student.mustChangePassword && (
                      <span className="rounded-full bg-sand-50 px-2.5 py-0.5 text-[11px] font-bold text-sand-500">
                        {t('admin.students.tempBadge')}
                      </span>
                    )}
                  </div>
                  <p dir="ltr" className="mt-1.5 text-start text-xs font-semibold text-ink-500">
                    {student.loginId}
                    {student.phone ? ` · ${student.phone}` : ''}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-ink-500">
                    {student.levelGrantCount} {t('admin.students.levelShort')} ·{' '}
                    {student.videoGrantCount} {t('admin.students.videoShort')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/admin/students/${student.id}`} className={btnGhost}>
                    <Key size={14} />
                    {t('admin.students.grants')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => resetPasswordMutation.mutate(student.id)}
                    disabled={resetPasswordMutation.isPending}
                    className={btnGhost}
                  >
                    <Key size={14} />
                    {t('admin.students.resetPassword')}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetSessionsMutation.mutate(student.id)}
                    disabled={resetSessionsMutation.isPending}
                    className={btnGhost}
                  >
                    <SignIn size={14} />
                    {t('admin.students.resetSessions')}
                  </button>
                  <button
                    type="button"
                    onClick={() => statusMutation.mutate(student)}
                    disabled={statusMutation.isPending}
                    className={btnGhost}
                  >
                    {student.status === 'ACTIVE' ? <Prohibit size={14} /> : <CheckCircle size={14} />}
                    {student.status === 'ACTIVE'
                      ? t('admin.students.deactivate')
                      : t('admin.students.activate')}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* ترقيم الصفحات */}
      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-ink-500">
            {t('admin.students.total')}: {total} · {t('admin.students.page')} {page}/{totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage(value => Math.max(1, value - 1))}
              disabled={page <= 1}
              className={btnGhost}
            >
              {t('admin.students.prev')}
            </button>
            <button
              type="button"
              onClick={() => setPage(value => Math.min(totalPages, value + 1))}
              disabled={page >= totalPages}
              className={btnGhost}
            >
              {t('admin.students.next')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
