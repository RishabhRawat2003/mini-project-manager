import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '@/lib/api'
import type { ApiFailure, User } from '@/lib/types'
import { withApi } from '../withApi'

interface AuthResponse {
  user: User
  token?: string
}

export const fetchCurrentUser = createAsyncThunk<AuthResponse, void, { rejectValue: ApiFailure }>(
  'auth/me',
  withApi(async () => api<AuthResponse>('/api/auth/me'))
)

export const login = createAsyncThunk<AuthResponse, { email: string; password: string }, { rejectValue: ApiFailure }>(
  'auth/login',
  withApi(async (body) => api<AuthResponse>('/api/auth/login', { method: 'POST', body }))
)

export const signup = createAsyncThunk<
  AuthResponse,
  { name: string; email: string; password: string },
  { rejectValue: ApiFailure }
>('auth/signup', withApi(async (body) => api<AuthResponse>('/api/auth/signup', { method: 'POST', body })))

export const logout = createAsyncThunk<{ ok: boolean }, void, { rejectValue: ApiFailure }>(
  'auth/logout',
  withApi(async () => api<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }))
)

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null as User | null,
    loading: false,
    checked: false,
    error: null as ApiFailure | null,
  },
  reducers: {
    retrySession(state) {
      state.checked = false
      state.error = null
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false
        state.checked = true
        state.user = action.payload.user
        state.error = null
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.loading = false
        state.checked = true
        state.user = null
        state.error = action.payload || { message: 'Could not load your account.', status: 0 }
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.error = null
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.user = action.payload.user
        state.error = null
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.error = null
      })
  },
})

export const { retrySession } = authSlice.actions
export default authSlice.reducer
