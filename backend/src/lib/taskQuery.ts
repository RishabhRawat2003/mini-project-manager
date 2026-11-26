import { Types } from 'mongoose'
import { STATUS_VALUES, type TaskSort, type TaskStatus } from './statuses'

const SORTS: Record<TaskSort, { field: 'dueDate' | 'title'; direction: 1 | -1 }> = {
  'dueDate-asc': { field: 'dueDate', direction: 1 },
  'dueDate-desc': { field: 'dueDate', direction: -1 },
  'title-asc': { field: 'title', direction: 1 },
}

export interface TaskQueryInput {
  ownerId: Types.ObjectId | string
  projectId: Types.ObjectId | string
  status?: string
  sort?: string
}

export function buildTaskQuery(input: TaskQueryInput) {
  const match: Record<string, unknown> = { owner: input.ownerId, project: input.projectId }
  const normalized = !input.status || input.status === 'all' ? 'all' : input.status

  if (normalized !== 'all') {
    if (!STATUS_VALUES.includes(normalized as TaskStatus)) {
      const error = new Error('Status must be todo, in-progress, or done.')
      ;(error as Error & { status?: number }).status = 400
      throw error
    }
    match.status = normalized
  }

  const spec = SORTS[input.sort as TaskSort]
  if (!spec) {
    const error = new Error('Sort must be dueDate-asc, dueDate-desc, or title-asc.')
    ;(error as Error & { status?: number }).status = 400
    throw error
  }

  return { match, sort: spec }
}

export function buildTaskListPipeline(input: TaskQueryInput) {
  const { match, sort } = buildTaskQuery(input)
  const addFields =
    sort.field === 'title'
      ? { titleSort: { $toLower: '$title' } }
      : { dueSort: { $ifNull: ['$dueDate', sort.direction === 1 ? '9999-99-99' : '0000-00-00'] } }
  const sortStage =
    sort.field === 'title'
      ? { titleSort: sort.direction, createdAt: -1 }
      : { dueSort: sort.direction, createdAt: -1 }

  return [{ $match: match }, { $addFields: addFields }, { $sort: sortStage }, { $project: { dueSort: 0, titleSort: 0 } }]
}

export interface StatusCount {
  todo: number
  'in-progress': number
  done: number
  total: number
}

export function summarizeCounts(rows: Array<{ _id: string; count: number }>): StatusCount {
  const counts: StatusCount = { todo: 0, 'in-progress': 0, done: 0, total: 0 }
  for (const row of rows) {
    if (row._id === 'todo' || row._id === 'in-progress' || row._id === 'done') {
      counts[row._id] = row.count
      counts.total += row.count
    }
  }
  return counts
}
