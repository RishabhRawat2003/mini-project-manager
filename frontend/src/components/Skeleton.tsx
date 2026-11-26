function Bone({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`block rounded bg-[#e6dfd3] motion-safe:animate-pulse ${className}`} />
}

function ProjectRows() {
  return (
    <>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="grid gap-2 border-b border-[#d9d0c3] py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-8">
          <div>
            <Bone className={`h-7 ${row % 2 === 0 ? 'w-52' : 'w-40'}`} />
            <Bone className="mt-2 h-4 w-72 max-w-full" />
          </div>
          <Bone className="h-4 w-24" />
        </div>
      ))}
    </>
  )
}

function TaskRows() {
  return (
    <>
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="grid items-start gap-4 border-t border-[#d9d0c3] py-4 first:border-t-0 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <Bone className={`h-6 ${row % 2 === 0 ? 'w-56' : 'w-40'}`} />
            <Bone className="mt-2 h-4 w-72 max-w-full" />
            <Bone className="mt-2 h-4 w-28" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Bone className="h-10 w-36" />
            <Bone className="h-10 w-16" />
            <Bone className="h-10 w-16" />
          </div>
        </div>
      ))}
    </>
  )
}

export function WorkspaceSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only">Loading</p>
      <header className="border-b border-[#1c1916]/10">
        <div className="mx-auto flex min-h-[72px] w-[min(1080px,calc(100%-32px))] items-center gap-5">
          <Bone className="h-8 w-24" />
          <Bone className="h-4 w-16" />
          <div className="ml-auto flex items-center gap-3">
            <span className="grid gap-1.5">
              <Bone className="h-4 w-24" />
              <Bone className="h-3 w-36" />
            </span>
            <Bone className="h-4 w-16" />
          </div>
        </div>
      </header>
      <main className="mx-auto w-[min(1080px,calc(100%-32px))] pb-16 pt-6">
        <div className="mb-2 flex flex-wrap items-end justify-between gap-4 border-b border-[#d9d0c3] pb-5">
          <div>
            <Bone className="h-12 w-64 max-w-full" />
            <Bone className="mt-3 h-4 w-96 max-w-full" />
          </div>
          <Bone className="h-10 w-28" />
        </div>
        <ProjectRows />
      </main>
    </div>
  )
}

export function ProjectListSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only">Loading projects</p>
      <ProjectRows />
    </div>
  )
}

export function ProjectPageSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only">Loading project</p>
      <Bone className="h-3 w-20" />
      <Bone className="mt-3 h-12 w-72 max-w-full" />
      <Bone className="mt-3 h-4 w-96 max-w-full" />
      <div className="mb-4 mt-6 grid gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((cell) => (
          <Bone key={cell} className="h-[76px] rounded-2xl" />
        ))}
      </div>
      <section className="rounded-[22px] border border-[#d9d0c3] bg-white p-[18px]">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Bone className="h-8 w-20" />
          <Bone className="h-10 w-24" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Bone className="h-8 w-16 rounded-full" />
          <Bone className="h-8 w-20 rounded-full" />
          <Bone className="h-8 w-28 rounded-full" />
          <Bone className="h-8 w-16 rounded-full" />
        </div>
        <div className="mt-3">
          <TaskRows />
        </div>
      </section>
    </div>
  )
}

export function TaskListSkeleton() {
  return (
    <div className="mt-3" aria-busy="true">
      <p className="sr-only">Loading tasks</p>
      <TaskRows />
    </div>
  )
}
