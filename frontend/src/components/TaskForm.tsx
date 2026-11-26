'use client'

import { useState } from 'react'
import { asMessage } from '@/lib/errors'
import { STATUS_OPTIONS } from '@/lib/statuses'
import { banner, btnGhost, btnPrimary, control, field } from '@/lib/styles'
import type { TaskStatus } from '@/lib/types'

export interface TaskDraft {
  title: string
  description: string
  status: TaskStatus
  dueDate: string
}

export default function TaskForm({
  initial = { title: '', description: '', status: 'todo', dueDate: '' },
  submitLabel,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
}: {
  initial?: TaskDraft
  submitLabel: string
  onSubmit: (values: TaskDraft) => Promise<void>
  onCancel?: () => void
  resetOnSuccess?: boolean
}) {
  const [title, setTitle] = useState(initial.title || '')
  const [description, setDescription] = useState(initial.description || '')
  const [status, setStatus] = useState<TaskStatus>(initial.status || 'todo')
  const [dueDate, setDueDate] = useState(initial.dueDate || '')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextTitle = title.trim()
    const nextDescription = description.trim()
    if (nextTitle.length < 1 || nextTitle.length > 140) {
      setError('Title must be between 1 and 140 characters.')
      return
    }
    if (nextDescription.length > 2000) {
      setError('Description must be under 2000 characters.')
      return
    }

    setPending(true)
    setError('')
    try {
      await onSubmit({ title: nextTitle, description: nextDescription, status, dueDate })
      if (resetOnSuccess) {
        setTitle('')
        setDescription('')
        setStatus('todo')
        setDueDate('')
      }
    } catch (submitError) {
      setError(asMessage(submitError, 'Could not save the task.'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="mt-3.5 grid gap-3" onSubmit={handleSubmit}>
      <label className={field}>
        <span>Title</span>
        <input className={`${control} placeholder:text-[#a3988c]`} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Task name" maxLength={140} required autoComplete="off" />
      </label>
      <label className={field}>
        <span>Description</span>
        <textarea className={`${control} min-h-[84px] resize-y placeholder:text-[#a3988c]`} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={2} placeholder="Optional details" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={field}>
          <span>Status</span>
          <select className={control} value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <label className={field}>
          <span>Due date</span>
          <input className={control} type="date" value={dueDate || ''} onChange={(event) => setDueDate(event.target.value)} />
        </label>
      </div>
      {error ? <p className={banner} role="alert">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button className={btnPrimary} type="submit" disabled={pending}>{pending ? 'Saving…' : submitLabel}</button>
        {onCancel ? (
          <button className={btnGhost} type="button" onClick={onCancel} disabled={pending}>Cancel</button>
        ) : null}
      </div>
    </form>
  )
}
