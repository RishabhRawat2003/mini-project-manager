export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
] as const

export const STATUS_VALUES = STATUS_OPTIONS.map((option) => option.value)

export type TaskStatus = (typeof STATUS_VALUES)[number]

export const SORT_OPTIONS = [
  { value: 'dueDate-asc', label: 'Due date, soonest' },
  { value: 'dueDate-desc', label: 'Due date, latest' },
  { value: 'title-asc', label: 'Title, A–Z' },
] as const

export type TaskSort = (typeof SORT_OPTIONS)[number]['value']
