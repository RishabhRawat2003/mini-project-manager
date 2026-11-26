import Link from 'next/link'
import Brand from '@/components/Brand'
import { btnGhost, btnPrimary, kicker, panel } from '@/lib/styles'

const features = [
  { title: 'Your projects only', text: 'Sign in and see the work that belongs to your account. Nothing is shared between users.' },
  { title: 'Tasks with a real status', text: 'Mark work to do, in progress, or done. Filter the list and sort it by due date.' },
  { title: 'Due dates you can scan', text: 'Overdue work is called out, and tasks without a date stay at the end of a date sort.' },
]

export default function HomePage() {
  return (
    <>
      <header className="mx-auto flex min-h-[72px] w-[min(1080px,calc(100%-32px))] items-center justify-between gap-4">
        <Brand />
        <div className="flex gap-2">
          <Link className={btnGhost} href="/login">Sign in</Link>
          <Link className={btnPrimary} href="/signup">Create account</Link>
        </div>
      </header>
      <main className="mx-auto w-[min(1080px,calc(100%-32px))] pb-16 pt-6">
        <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className={kicker}>Personal project manager</p>
            <h1 className="mt-2 text-[clamp(3rem,6vw,5.4rem)] leading-[0.95]">Keep your own work in one quiet place.</h1>
            <p className="mt-4 max-w-[38rem] text-lg text-muted">
              Create projects, add tasks, and move them from to-do to done. Each account only sees the projects it created.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link className={btnPrimary} href="/signup">Create account</Link>
              <Link className={btnGhost} href="/login">I already have one</Link>
            </div>
          </div>
          <div className={`${panel} grid gap-3`} aria-hidden="true">
            <div className="flex items-center justify-between">
              <strong>Study plan</strong>
              <span className="rounded-full bg-[#e7f5ee] px-2.5 py-1 text-[13px] font-bold text-good">3 of 5 done</span>
            </div>
            {['Outline chapter two', 'Review notes', 'Practice set'].map((title, index) => (
              <div key={title} className="flex justify-between gap-3 border-t border-line py-2.5">
                <span>{title}</span>
                <span className="text-sm text-muted">{['Due tomorrow', 'In progress', 'Done'][index]}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="mt-8 grid gap-3.5 md:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className={panel}>
              <h2 className="mb-2 text-2xl">{feature.title}</h2>
              <p className="text-muted">{feature.text}</p>
            </article>
          ))}
        </section>
      </main>
    </>
  )
}
