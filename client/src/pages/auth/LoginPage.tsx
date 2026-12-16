import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeSlash, SignIn } from '@phosphor-icons/react'
import { ApiError } from '@/lib/api'
import { login } from '@/lib/auth-api'
import { useAuthStore } from '@/store/auth'
import { useT } from '@/i18n'

const inputClass =
  'w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink-900 outline-none transition placeholder:font-normal placeholder:text-ink-500/70 focus:border-brand-400 focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-600/25'

/* فين نودّي المستخدم بعد الدخول:
   - لو لسه على باسورد مؤقت => صفحة تغيير الباسورد.
   - لو أدمن => لوحة الطلاب.
   - غير كده (طالب) => درساته. */
function homeFor(user: { role: 'ADMIN' | 'STUDENT'; mustChangePassword: boolean }) {
  if (user.mustChangePassword) return '/change-password'
  return user.role === 'ADMIN' ? '/admin' : '/app/catalog'
}

export default function LoginPage() {
  const t = useT()
  const navigate = useNavigate()
  const currentUser = useAuthStore(state => state.user)

  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // لو داخل بالفعل، مانعرضش الفورم تاني.
  if (currentUser) {
    return <Navigate to={homeFor(currentUser)} replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setError(null)
    setBusy(true)
    try {
      const user = await login(loginId.trim(), password)
      navigate(homeFor(user), { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('auth.error.generic'))
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-7 shadow-xl shadow-brand-900/5">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-ink-900">{t('auth.loginTitle')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">{t('auth.loginSubtitle')}</p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="loginId" className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('auth.loginIdLabel')}
          </label>
          <input
            id="loginId"
            type="text"
            autoComplete="username"
            dir="ltr"
            className={inputClass}
            placeholder={t('auth.loginIdPlaceholder')}
            value={loginId}
            onChange={event => setLoginId(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-ink-700">
            {t('auth.passwordLabel')}
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              dir="ltr"
              className={`${inputClass} pe-12`}
              placeholder={t('auth.passwordPlaceholder')}
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(value => !value)}
              aria-label={t('auth.passwordLabel')}
              className="absolute inset-y-0 end-0 grid w-12 place-items-center text-ink-500 transition hover:text-brand-700"
            >
              {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
          </div>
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
          <SignIn size={18} weight="bold" />
          {busy ? t('auth.loggingIn') : t('auth.loginBtn')}
        </button>
      </form>
    </div>
  )
}
