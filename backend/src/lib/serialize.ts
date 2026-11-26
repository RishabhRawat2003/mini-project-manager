export class AppError extends Error {
  status: number
  clearCookie: boolean

  constructor(message: string, status: number, clearCookie = false) {
    super(message)
    this.status = status
    this.clearCookie = clearCookie
  }
}

export function publicUser(user: { _id: unknown; name: string; email: string }) {
  return { id: String(user._id), name: user.name, email: user.email }
}

export function serializeProject(project: { _id: unknown; title: string; description?: string; createdAt: Date; updatedAt: Date }) {
  return {
    _id: String(project._id),
    title: project.title,
    description: project.description || '',
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  }
}

export function serializeTask(task: {
  _id: unknown
  project: unknown
  title: string
  description?: string
  status: string
  dueDate?: string | null
  createdAt: Date
  updatedAt: Date
}) {
  return {
    _id: String(task._id),
    project: String(task.project),
    title: task.title,
    description: task.description || '',
    status: task.status,
    dueDate: task.dueDate || null,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  }
}
