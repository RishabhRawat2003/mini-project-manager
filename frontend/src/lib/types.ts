export type TaskStatus = 'todo' | 'in-progress' | 'done'

export interface User {
  id: string
  name: string
  email: string
}

export interface Project {
  _id: string
  title: string
  description: string
  createdAt: string
  updatedAt: string
  taskCount?: number
  doneCount?: number
}

export interface Task {
  _id: string
  project: string
  title: string
  description: string
  status: TaskStatus
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TaskCounts {
  todo: number
  'in-progress': number
  done: number
  total: number
}

export interface ApiFailure {
  message: string
  status: number
}
