import type { AsyncThunkPayloadCreator } from '@reduxjs/toolkit'
import type { ApiFailure } from '@/lib/types'

export function withApi<Arg, Result>(
  callback: (arg: Arg, signal: AbortSignal) => Promise<Result>
): AsyncThunkPayloadCreator<Result, Arg, { rejectValue: ApiFailure }> {
  return async (arg, thunkAPI) => {
    try {
      return await callback(arg, thunkAPI.signal)
    } catch (error) {
      if ((error as { name?: string })?.name === 'AbortError') throw error
      const known = error as { message?: string; status?: number }
      return thunkAPI.rejectWithValue({
        message: known.message || 'Something went wrong.',
        status: known.status || 0,
      })
    }
  }
}
