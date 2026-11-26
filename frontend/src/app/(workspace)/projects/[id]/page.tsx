'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import ProjectForm from '@/components/ProjectForm'
import TaskForm from '@/components/TaskForm'
import { ProjectPageSkeleton, TaskListSkeleton } from '@/components/Skeleton'
import TaskRow from '@/components/TaskRow'
import { FILTER_OPTIONS, SORT_OPTIONS } from '@/lib/statuses'
import { banner, btnDanger, btnGhost, btnPrimary, control, kicker, lede, panel } from '@/lib/styles'
import type { TaskCounts } from '@/lib/types'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { deleteProject, fetchProject, updateProject } from '@/store/slices/projectsSlice'
import { createTask, deleteTask, fetchTasks, updateTask } from '@/store/slices/tasksSlice'

export default function ProjectPage() {
  const params = useParams<{ id: string }>()
  const id = params.id
  const router = useRouter()
  const dispatch = useAppDispatch()
  const project = useAppSelector((state) => state.projects.current)
  const projectStatus = useAppSelector((state) => state.projects.currentStatus)
  const projectError = useAppSelector((state) => state.projects.currentError)
  const { items, counts, status, error } = useAppSelector((state) => state.tasks)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('dueDate-asc')
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const request = dispatch(fetchProject(id))
    return () => request.abort()
  }, [dispatch, id])

  useEffect(() => {
    const request = dispatch(fetchTasks({ projectId: id, status: filter, sort }))
    return () => request.abort()
  }, [dispatch, id, filter, sort, reloadKey])

  useEffect(() => {
    if ((!confirmDelete && !editing && !adding) || busy) return undefined
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setConfirmDelete(false)
      setEditing(false)
      setAdding(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [confirmDelete, editing, adding, busy])

  async function run(work: () => Promise<unknown>) {
    setBusy(true)
    setActionError('')
    try {
      await work()
      setReloadKey((value) => value + 1)
      return true
    } catch (workError) {
      const message = typeof workError === 'object' && workError && 'message' in workError ? String(workError.message) : 'Could not save that change.'
      setActionError(message)
      return false
    } finally {
      setBusy(false)
    }
  }

  if (projectStatus === 'failed') {
    return (
      <section className={panel}>
        <h1 className="text-3xl">Project unavailable</h1>
        <p className={`${banner} mt-3`} role="alert">{projectError}</p>
        <Link className={`${btnGhost} mt-4`} href="/dashboard">Back to projects</Link>
      </section>
    )
  }

  if (!project || project._id !== id) {
    return <ProjectPageSkeleton />
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={kicker}><Link href="/dashboard" className="text-accent">Projects</Link></p>
          <h1 className="mt-3 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.15] [overflow-wrap:anywhere]">{project.title}</h1>
          <p className={`${lede} mt-4 leading-relaxed`}>{project.description || 'No description yet.'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btnGhost} type="button" onClick={() => { setConfirmDelete(false); setEditing(true) }}>
            Edit project
          </button>
          <button className={btnGhost} type="button" onClick={() => { setEditing(false); setActionError(''); setConfirmDelete(true) }}>
            Delete project
          </button>
        </div>
      </div>

      {confirmDelete ? (
        <div
          className="fixed inset-0 z-20 grid place-items-center bg-[#1c1916]/40 p-4"
          onClick={() => { if (!busy) setConfirmDelete(false) }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="w-full max-w-md rounded-2xl border border-[#d9d0c3] bg-[#fffdf9] p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="delete-project-title" className="font-display text-2xl font-normal">Delete this project?</h2>
            <p className="mt-2 text-[#5c564e]">
              {project.title} and every task in it will be removed.
            </p>
            {actionError ? <p className={`${banner} mt-3`} role="alert">{actionError}</p> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className={btnDanger}
                type="button"
                disabled={busy}
                onClick={() => run(async () => {
                  await dispatch(deleteProject(project._id)).unwrap()
                  router.push('/dashboard')
                })}
              >
                {busy ? 'Deleting…' : 'Delete project'}
              </button>
              <button className={btnGhost} type="button" disabled={busy} onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editing ? (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[#1c1916]/40 p-4" onClick={() => setEditing(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-project-title"
            className="w-full max-w-lg rounded-2xl border border-[#d9d0c3] bg-[#fffdf9] p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="edit-project-title" className="font-display text-2xl font-normal">Edit project</h2>
            <ProjectForm
              autoFocus
              initial={{ title: project.title, description: project.description }}
              submitLabel="Save project"
              onCancel={() => setEditing(false)}
              onSubmit={async (values) => {
                await dispatch(updateProject({ id: project._id, updates: values })).unwrap()
                setEditing(false)
              }}
            />
          </div>
        </div>
      ) : null}

      <section className={`${panel} mb-4 grid gap-3 sm:grid-cols-4`}>
        {[
          ['Tasks', counts.total],
          ['To do', counts.todo],
          ['In progress', counts['in-progress']],
          ['Done', counts.done],
        ].map(([label, value]) => (
          <p key={label} className="rounded-2xl bg-[#f7f1e8] px-3 py-3">
            <span className="block text-sm text-muted">{label}</span>
            <strong className="font-display text-3xl">{value}</strong>
          </p>
        ))}
      </section>

      <section className={panel}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl">Tasks</h2>
          <button className={btnPrimary} type="button" onClick={() => setAdding(true)}>
            Add task
          </button>
        </div>

        {adding ? (
          <div className="fixed inset-0 z-20 grid place-items-center bg-[#1c1916]/40 p-4" onClick={() => setAdding(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-task-title"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#d9d0c3] bg-[#fffdf9] p-5"
              onClick={(event) => event.stopPropagation()}
            >
              <h2 id="add-task-title" className="font-display text-2xl font-normal">Add task</h2>
              <TaskForm
                resetOnSuccess
                submitLabel="Add task"
                onCancel={() => setAdding(false)}
                onSubmit={async (values) => {
                  await dispatch(createTask({ projectId: project._id, task: values })).unwrap()
                  setReloadKey((value) => value + 1)
                  setAdding(false)
                }}
              />
            </div>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((option) => {
            const count = option.value === 'all' ? counts.total : counts[option.value as keyof TaskCounts]
            const selected = filter === option.value
            return (
              <button
                key={option.value}
                type="button"
                className={`scroll-mt-[88px] rounded-full border px-3 py-1.5 text-sm font-bold ${selected ? 'border-ink bg-ink text-[#f6f1e8]' : 'border-line bg-white text-ink'}`}
                aria-pressed={selected}
                onClick={() => setFilter(option.value)}
              >
                {option.label} <span className="opacity-70">{count}</span>
              </button>
            )
          })}
          <label className="ml-auto flex items-center gap-2 text-sm font-bold">
            <span>Sort</span>
            <select className={`${control} w-auto`} value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>

        {actionError ? <p className={`${banner} mt-3`} role="alert">{actionError}</p> : null}
        {error ? <p className={`${banner} mt-3`} role="alert">{error}</p> : null}
        {status === 'loading' && items.length === 0 ? <TaskListSkeleton /> : null}
        {status !== 'loading' && items.length === 0 ? (
          <p className="mt-3 text-muted">{filter === 'all' ? 'No tasks yet. Add the first one.' : 'Nothing matches this filter.'}</p>
        ) : null}

        <div>
          {items.map((task) => (
            <TaskRow
              key={task._id}
              task={task}
              busy={busy}
              onStatus={(current, nextStatus) => run(() => dispatch(updateTask({ id: current._id, updates: { status: nextStatus } })).unwrap())}
              onSave={async (current, values) => {
                await run(() => dispatch(updateTask({ id: current._id, updates: values })).unwrap())
              }}
              onDelete={async (current) => {
                await run(() => dispatch(deleteTask(current._id)).unwrap())
              }}
            />
          ))}
        </div>
      </section>
    </>
  )
}
