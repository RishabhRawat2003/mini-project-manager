'use client'

import { useEffect, useState } from 'react'
import ProjectCard from '@/components/ProjectCard'
import { ProjectListSkeleton } from '@/components/Skeleton'
import ProjectForm from '@/components/ProjectForm'
import { banner, panel } from '@/lib/styles'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { createProject, fetchProjects } from '@/store/slices/projectsSlice'

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const { items, status, error } = useAppSelector((state) => state.projects)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    const request = dispatch(fetchProjects())
    return () => request.abort()
  }, [dispatch])

  useEffect(() => {
    if (!creating) return undefined
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setCreating(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [creating])

  return (
    <>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-4 border-b border-[#d9d0c3] pb-8">
        <div>
          <h1 className="text-[clamp(2.4rem,4vw,3.2rem)] font-normal leading-[1.15]">Your projects</h1>
          <p className="mt-4 max-w-xl leading-relaxed text-[#5c564e]">Each project holds its own tasks. Only you can see this list.</p>
        </div>
        <button className="rounded-lg bg-ink px-3.5 py-2 text-sm font-semibold text-[#f7f3ea]" type="button" onClick={() => setCreating(true)}>
          New project
        </button>
      </div>

      {creating ? (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[#1c1916]/40 p-4" onClick={() => setCreating(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-project-title"
            className="w-full max-w-lg rounded-2xl border border-[#d9d0c3] bg-[#fffdf9] p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="new-project-title" className="font-display text-2xl font-normal">New project</h2>
            <ProjectForm
              autoFocus
              resetOnSuccess
              submitLabel="Create project"
              onCancel={() => setCreating(false)}
              onSubmit={async (values) => {
                await dispatch(createProject(values)).unwrap()
                setCreating(false)
              }}
            />
          </div>
        </div>
      ) : null}

      {error ? <p className={`${banner} mb-4`} role="alert">{error}</p> : null}

      {status === 'loading' && items.length === 0 ? <ProjectListSkeleton /> : null}

      {status !== 'loading' && items.length === 0 && !creating ? (
        <section className={panel}>
          <h2 className="font-display text-2xl font-normal">No projects yet</h2>
          <p className="mt-2 text-[#5c564e]">Create the first one to start adding tasks.</p>
          <button className="mt-4 rounded-lg bg-ink px-3.5 py-2 text-sm font-semibold text-[#f7f3ea]" type="button" onClick={() => setCreating(true)}>New project</button>
        </section>
      ) : null}

      <div>
        {items.map((project) => (
          <ProjectCard key={project._id} project={project} />
        ))}
      </div>
    </>
  )
}
