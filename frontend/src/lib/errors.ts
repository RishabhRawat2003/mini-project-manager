export function asMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (!error) return fallback
  if (typeof error === 'string') return error
  if (typeof error === 'object' && error && 'message' in error && typeof error.message === 'string' && error.message) {
    return error.message
  }
  return fallback
}
