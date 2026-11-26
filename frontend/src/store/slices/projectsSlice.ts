import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '@/lib/api'
import type { ApiFailure, Project } from '@/lib/types'
import { withApi } from '../withApi'

export const fetchProjects = createAsyncThunk<Project[], void, { rejectValue: ApiFailure }>(
  'projects/fetchAll',
  withApi(async () => {
    const data = await api<{ projects: Project[] }>('/api/projects')
    return data.projects
  })
)

export const fetchProject = createAsyncThunk<Project, string, { rejectValue: ApiFailure }>(
  'projects/fetchOne',
  withApi(async (id, signal) => {
    const data = await api<{ project: Project }>(`/api/projects/${id}`, { signal })
    return data.project
  })
)

export const createProject = createAsyncThunk<Project, { title: string; description: string }, { rejectValue: ApiFailure }>(
  'projects/create',
  withApi(async (body) => {
    const data = await api<{ project: Project }>('/api/projects', { method: 'POST', body })
    return data.project
  })
)

export const updateProject = createAsyncThunk<
  Project,
  { id: string; updates: { title: string; description: string } },
  { rejectValue: ApiFailure }
>(
  'projects/update',
  withApi(async ({ id, updates }) => {
    const data = await api<{ project: Project }>(`/api/projects/${id}`, { method: 'PATCH', body: updates })
    return data.project
  })
)

export const deleteProject = createAsyncThunk<string, string, { rejectValue: ApiFailure }>(
  'projects/delete',
  withApi(async (id) => {
    await api(`/api/projects/${id}`, { method: 'DELETE' })
    return id
  })
)

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    items: [] as Project[],
    status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
    error: null as string | null,
    current: null as Project | null,
    currentStatus: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
    currentError: null as string | null,
  },
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload?.message || 'Could not load projects.'
      })
      .addCase(fetchProject.pending, (state, action) => {
        state.currentStatus = 'loading'
        state.currentError = null
        if (state.current && state.current._id !== action.meta.arg) state.current = null
      })
      .addCase(fetchProject.fulfilled, (state, action) => {
        state.currentStatus = 'succeeded'
        state.current = action.payload
        state.currentError = null
      })
      .addCase(fetchProject.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.currentStatus = 'failed'
        state.current = null
        state.currentError = action.payload?.message || 'Could not load that project.'
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
        state.status = 'succeeded'
        state.error = null
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const next = action.payload
        state.items = state.items.map((item) =>
          item._id === next._id ? { ...next, taskCount: item.taskCount ?? 0, doneCount: item.doneCount ?? 0 } : item
        )
        if (state.current?._id === next._id) state.current = { ...state.current, ...next }
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item._id !== action.payload)
        if (state.current?._id === action.payload) state.current = null
      })
  },
})

export default projectsSlice.reducer
