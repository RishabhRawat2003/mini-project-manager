import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '@/lib/api'
import type { ApiFailure, Task, TaskCounts, TaskStatus } from '@/lib/types'
import { withApi } from '../withApi'

function blankCounts(): TaskCounts {
  return { todo: 0, 'in-progress': 0, done: 0, total: 0 }
}

interface TaskQuery {
  projectId: string
  status: string
  sort: string
}

interface TaskList {
  tasks: Task[]
  counts: TaskCounts
  projectId: string
  status: string
  sort: string
}

export const fetchTasks = createAsyncThunk<TaskList, TaskQuery, { rejectValue: ApiFailure }>(
  'tasks/fetch',
  withApi(async ({ projectId, status, sort }, signal) => {
    const params = new URLSearchParams({ status, sort })
    const data = await api<{ tasks: Task[]; counts: TaskCounts }>(`/api/projects/${projectId}/tasks?${params}`, { signal })
    return { tasks: data.tasks, counts: data.counts, projectId, status, sort }
  })
)

export const createTask = createAsyncThunk<
  Task,
  { projectId: string; task: { title: string; description: string; status: TaskStatus; dueDate: string } },
  { rejectValue: ApiFailure }
>(
  'tasks/create',
  withApi(async ({ projectId, task }) => {
    const data = await api<{ task: Task }>(`/api/projects/${projectId}/tasks`, { method: 'POST', body: task })
    return data.task
  })
)

export const updateTask = createAsyncThunk<
  Task,
  { id: string; updates: Partial<Pick<Task, 'title' | 'description' | 'status' | 'dueDate'>> },
  { rejectValue: ApiFailure }
>(
  'tasks/update',
  withApi(async ({ id, updates }) => {
    const data = await api<{ task: Task }>(`/api/tasks/${id}`, { method: 'PATCH', body: updates })
    return data.task
  })
)

export const deleteTask = createAsyncThunk<string, string, { rejectValue: ApiFailure }>(
  'tasks/delete',
  withApi(async (id) => {
    await api(`/api/tasks/${id}`, { method: 'DELETE' })
    return id
  })
)

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: [] as Task[],
    counts: blankCounts(),
    projectId: null as string | null,
    queryKey: '',
    status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
    error: null as string | null,
  },
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchTasks.pending, (state, action) => {
        const { projectId, status, sort } = action.meta.arg
        const nextKey = `${projectId}|${status}|${sort}`
        state.status = 'loading'
        state.error = null
        if (state.projectId && state.projectId !== projectId) {
          state.items = []
          state.counts = blankCounts()
        } else if (state.queryKey !== nextKey) {
          state.items = []
        }
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.tasks
        state.counts = action.payload.counts
        state.projectId = action.payload.projectId
        state.queryKey = `${action.payload.projectId}|${action.payload.status}|${action.payload.sort}`
        state.error = null
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload?.message || 'Could not load tasks.'
      })
  },
})

export default tasksSlice.reducer
