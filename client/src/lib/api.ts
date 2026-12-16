import { useAuthStore, type AuthUser } from '@/store/auth'

/* طبقة بسيطة فوق fetch بدل تكرار الكود في كل مكان:
   - بتحط رابط الـ API تلقائياً.
   - بتحط توكن الدخول في الهيدر.
   - لو التوكن انتهت صلاحيته (401) بتجدّده وتعيد الطلب مرة واحدة. */

/* رابط الـ API: في التطوير '/api' وبروكسي Vite بيحوّله للخادم على 3000.
   في الإنتاج بنحدّد VITE_API_BASE_URL (مثلاً https://api.example.com/api). */
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** هل نبعت توكن الدخول؟ (الدخول نفسه مش محتاج توكن). */
  auth?: boolean
}

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function send<T>(path: string, options: RequestOptions, allowRetry: boolean): Promise<T> {
  const { method = 'GET', body, auth = true } = options
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['content-type'] = 'application/json'
  if (auth) {
    const token = useAuthStore.getState().accessToken
    if (token) headers.authorization = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  // صلاحية التوكن خلصت؟ نجدّده ونجرّب الطلب مرة واحدة بس.
  if (res.status === 401 && auth && allowRetry && (await refreshSession())) {
    return send<T>(path, options, false)
  }

  const data = await parseBody(res)
  if (!res.ok) {
    const error = (data as { error?: { code?: string; message?: string; details?: unknown } } | null)?.error
    throw new ApiError(
      res.status,
      error?.code ?? 'ERROR',
      error?.message ?? 'حدث خطأ غير متوقع',
      error?.details,
    )
  }
  return data as T
}

/** نداء الـ API. */
export function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return send<T>(path, options, true)
}

/* لو أكتر من طلب رجع 401 في نفس الوقت، بنجدّد التوكن مرة واحدة بس ونخلي الباقي يستنى. */
let refreshPromise: Promise<boolean> | null = null

function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

async function doRefresh(): Promise<boolean> {
  const { refreshToken, setSession, clear } = useAuthStore.getState()
  if (!refreshToken) {
    clear()
    return false
  }
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (!res.ok) {
      clear()
      return false
    }
    const data = (await res.json()) as { user: AuthUser; accessToken: string; refreshToken: string }
    setSession(data)
    return true
  } catch {
    clear()
    return false
  }
}
