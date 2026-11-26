import { isCalendarDate } from './dates'
import { STATUS_VALUES, type TaskStatus } from './statuses'

export interface FieldErrors {
  errors: string[]
}

function asObject(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {}
  return body as Record<string, unknown>
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export interface SignupValue {
  name: string
  email: string
  password: string
}

export function validateSignup(body: unknown): { errors: string[]; value: SignupValue } {
  const source = asObject(body)
  const name = text(source.name)
  const email = text(source.email).toLowerCase()
  const password = typeof source.password === 'string' ? source.password : ''
  const errors: string[] = []

  if (name.length < 2 || name.length > 80) errors.push('Name must be between 2 and 80 characters.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Enter a valid email address.')
  if (password.length < 6 || password.length > 72) errors.push('Password must be between 6 and 72 characters.')

  return { errors, value: { name, email, password } }
}

export function validateLogin(body: unknown): { errors: string[]; value: { email: string; password: string } } {
  const source = asObject(body)
  const email = text(source.email).toLowerCase()
  const password = typeof source.password === 'string' ? source.password : ''
  const errors: string[] = []
  if (!email || !password) errors.push('Email and password are required.')
  return { errors, value: { email, password } }
}

export interface ProjectValue {
  title?: string
  description?: string
}

export function validateProject(body: unknown, options: { partial?: boolean } = {}): { errors: string[]; value: ProjectValue } {
  const source = asObject(body)
  const partial = Boolean(options.partial)
  const errors: string[] = []
  const value: ProjectValue = {}
  const has = (key: string) => Object.prototype.hasOwnProperty.call(source, key)

  if (!partial || has('title')) {
    const title = text(source.title)
    if (title.length < 1 || title.length > 120) errors.push('Title must be between 1 and 120 characters.')
    else value.title = title
  }

  if (!partial || has('description')) {
    const description = text(source.description)
    if (description.length > 2000) errors.push('Description must be under 2000 characters.')
    else value.description = description
  }

  return { errors, value }
}

function readDueDate(raw: unknown, errors: string[]): string | null | undefined {
  if (raw === null || raw === undefined || raw === '') return null
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!isCalendarDate(value)) {
    errors.push('Due date must be a real calendar date.')
    return undefined
  }
  return value
}

export interface TaskValue {
  title?: string
  description?: string
  status?: TaskStatus
  dueDate?: string | null
}

export function validateTask(body: unknown, options: { partial?: boolean } = {}): { errors: string[]; value: TaskValue } {
  const source = asObject(body)
  const partial = Boolean(options.partial)
  const errors: string[] = []
  const value: TaskValue = {}
  const has = (key: string) => Object.prototype.hasOwnProperty.call(source, key)

  if (!partial || has('title')) {
    const title = text(source.title)
    if (title.length < 1 || title.length > 140) errors.push('Title must be between 1 and 140 characters.')
    else value.title = title
  }

  if (!partial || has('description')) {
    const description = text(source.description)
    if (description.length > 2000) errors.push('Description must be under 2000 characters.')
    else value.description = description
  }

  if (!partial || has('status')) {
    const status = (source.status as string) || (partial ? '' : 'todo')
    if (!STATUS_VALUES.includes(status as TaskStatus)) errors.push('Status must be todo, in-progress, or done.')
    else value.status = status as TaskStatus
  }

  if (!partial || has('dueDate')) {
    const dueDate = readDueDate(source.dueDate, errors)
    if (dueDate !== undefined) value.dueDate = dueDate
  }

  return { errors, value }
}
