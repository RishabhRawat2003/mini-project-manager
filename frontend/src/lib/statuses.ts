export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
] as const

export const FILTER_OPTIONS = [{ value: 'all', label: 'All' }, ...STATUS_OPTIONS]

export const SORT_OPTIONS = [
  { value: 'dueDate-asc', label: 'Due date, soonest' },
  { value: 'dueDate-desc', label: 'Due date, latest' },
  { value: 'title-asc', label: 'Title, A–Z' },
] as const
