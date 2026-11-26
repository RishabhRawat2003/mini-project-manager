import Link from 'next/link'
import type { Project } from '@/lib/types'

export default function ProjectCard({ project }: { project: Project }) {
  const total = project.taskCount || 0
  const done = project.doneCount || 0
  const progress = total === 0 ? 'No tasks yet' : `${done} of ${total} done`

  return (
    <Link
      href={`/projects/${project._id}`}
      className="grid gap-2 border-b border-[#d9d0c3] py-5 text-inherit no-underline sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8"
    >
      <span>
        <span className="block font-display text-[1.45rem] font-normal leading-tight">{project.title}</span>
        <span className="mt-1 block text-[#5c564e]">{project.description || 'No description yet.'}</span>
      </span>
      <span className="text-sm text-[#5c564e]">{progress}</span>
    </Link>
  )
}
