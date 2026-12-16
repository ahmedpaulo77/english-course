import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { LockKey } from '@phosphor-icons/react'
import { ApiError } from '@/lib/api'
import { changePassword } from '@/lib/auth-api'
import { useAuthStore } from '@/store/auth'
import { useT } from '@/i18n'

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink-900 outline-none transition placeholder:font-normal placeholder:text-ink-500/70 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-600/25'

export default function ChangePasswordPage() {
  const t = useT()
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
  const forced = user?.mustChangePassword ?? false

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setError(null)

    // تحقق سريع قبل ما نبعت للخادم.
    if (next.length < 8) {
      setError(t('auth.newPasswordHint'))
      return
    }
    if (next !== confirm) {
      setError(t('auth.passwordsNoMatch'))
      return
    }

    setBusy(true)
    try {
      await changePassword(current, next)
      navigate('/app', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('auth.error.generic'))
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-7 shadow-xl shadow-brand-900/5">
      <div className="text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <LockKey size={24} weight="duotone" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-ink-900">{t('auth.changeTitle')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          {forced ? t('auth.changeSubtitle') : t('auth.changeSubtitleOptional')}
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('auth.currentPassword')}
          </label>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            dir="ltr"
            className={inputClass}
            value={current}
            onChange={event => setCurrent(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="newPassword" className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('auth.newPassword')}
          </label>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            dir="ltr"
            className={inputClass}
            value={next}
            onChange={event => setNext(event.target.value)}
            required
          />
          <p className="mt-1.5 text-xs text-ink-500">{t('auth.newPasswordHint')}</p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('auth.confirmPassword')}
          </label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            dir="ltr"
            className={inputClass}
            value={confirm}
            onChange={event => setConfirm(event.target.value)}
            required
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LockKey size={18} weight="bold" />
          {busy ? t('auth.changing') : t('auth.changeBtn')}
        </button>
      </form>
    </div>
  )
}
