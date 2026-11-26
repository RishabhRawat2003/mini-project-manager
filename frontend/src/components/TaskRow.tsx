'use client'

import { useEffect, useState } from 'react'
import { formatDue, isOverdue } from '@/lib/dates'
import { STATUS_OPTIONS } from '@/lib/statuses'
import { btnDanger, btnGhost, control } from '@/lib/styles'
import type { Task, TaskStatus } from '@/lib/types'
import TaskForm, { type TaskDraft } from './TaskForm'

export default function TaskRow({
  task,
  busy,
  onStatus,
  onSave,
  onDelete,
}: {
  task: Task
  busy: boolean
  onStatus: (task: Task, status: TaskStatus) => Promise<boolean>
  onSave: (task: Task, values: TaskDraft) => Promise<void>
  onDelete: (task: Task) => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [savingStatus, setSavingStatus] = useState<TaskStatus | null>(null)
  const overdue = isOverdue(task.dueDate, task.status)
  const shownStatus = savingStatus ?? task.status

  useEffect(() => {
    if (savingStatus && task.status === savingStatus) setSavingStatus(null)
  }, [savingStatus, task.status])

  async function changeStatus(nextStatus: TaskStatus) {
    if (nextStatus === shownStatus || savingStatus) return
    setSavingStatus(nextStatus)
    const saved = await onStatus(task, nextStatus)
    if (!saved) setSavingStatus(null)
  }

  useEffect(() => {
    if ((!editing && !confirming) || busy) return undefined
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setEditing(false)
      setConfirming(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing, confirming, busy])

  return (
    <article className="grid items-start gap-4 border-t border-line py-4 first:border-t-0 md:grid-cols-[minmax(0,1fr)_auto]">
      <div>
        <h3 className="text-[1.08rem] [overflow-wrap:anywhere]">{task.title}</h3>
        {task.description ? <p className="text-muted">{task.description}</p> : null}
        <p className={`mt-1.5 text-sm ${overdue ? 'font-bold text-danger' : ''}`}>
          {overdue ? `Overdue · ${formatDue(task.dueDate)}` : formatDue(task.dueDate)}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
        <label className="inline-flex items-center gap-2">
          <span className="sr-only">Status for {task.title}</span>
          <select
            className={`${control} w-auto min-w-[150px]`}
            value={shownStatus}
            disabled={busy || savingStatus !== null}
            aria-busy={savingStatus !== null}
            onChange={(event) => changeStatus(event.target.value as TaskStatus)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          {savingStatus ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-[#5c564e]" role="status">
              <span className="size-3.5 animate-spin rounded-full border-2 border-[#d9d0c3] border-t-[#1c1916]" aria-hidden="true" />
              Saving…
            </span>
          ) : null}
        </label>
        <button className={btnGhost} type="button" disabled={busy} onClick={() => { setConfirming(false); setEditing(true) }}>
          Edit
        </button>
        <button className={btnGhost} type="button" disabled={busy} onClick={() => { setEditing(false); setConfirming(true) }}>
          Delete
        </button>
      </div>
      {editing ? (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[#1c1916]/40 p-4" onClick={() => setEditing(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`edit-task-${task._id}`}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#d9d0c3] bg-[#fffdf9] p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={`edit-task-${task._id}`} className="font-display text-2xl font-normal">Edit task</h2>
            <TaskForm
              initial={{ title: task.title, description: task.description, status: task.status, dueDate: task.dueDate || '' }}
              submitLabel="Save task"
              onCancel={() => setEditing(false)}
              onSubmit={async (values) => {
                await onSave(task, values)
                setEditing(false)
              }}
            />
          </div>
        </div>
      ) : null}
      {confirming ? (
        <div
          className="fixed inset-0 z-20 grid place-items-center bg-[#1c1916]/40 p-4"
          onClick={() => { if (!busy) setConfirming(false) }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`delete-task-${task._id}`}
            className="w-full max-w-md rounded-2xl border border-[#d9d0c3] bg-[#fffdf9] p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={`delete-task-${task._id}`} className="font-display text-2xl font-normal">Delete this task?</h2>
            <p className="mt-2 text-[#5c564e]">{task.title} will be removed.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className={btnDanger}
                type="button"
                disabled={busy}
                onClick={async () => {
                  await onDelete(task)
                  setConfirming(false)
                }}
              >
                {busy ? 'Deleting…' : 'Delete task'}
              </button>
              <button className={btnGhost} type="button" disabled={busy} onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  )
}
