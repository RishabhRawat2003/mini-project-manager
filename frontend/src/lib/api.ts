export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  const { method = 'GET', body, signal } = options
  let response: Response
  try {
    response = await fetch(path, {
      method,
      signal,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if ((error as { name?: string })?.name === 'AbortError') throw error
    throw new ApiError('Network error. Check your connection and try again.', 0)
  }

  const data = (await response.json().catch(() => ({}))) as { message?: string }
  if (!response.ok) {
    const authAttempt = path.startsWith('/api/auth/login') || path.startsWith('/api/auth/signup')
    if (response.status === 401 && !authAttempt && typeof window !== 'undefined') {
      window.location.assign('/login')
    }
    throw new ApiError(data.message || 'Something went wrong.', response.status)
  }
  return data as T
}
