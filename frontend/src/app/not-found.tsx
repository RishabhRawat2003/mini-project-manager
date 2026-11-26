import Link from 'next/link'
import { btnPrimary } from '@/lib/styles'

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[60vh] w-[min(640px,calc(100%-32px))] content-center gap-3 text-center">
      <h1 className="text-4xl">Page not found</h1>
      <p className="text-muted">That address does not match a page in Mini PM.</p>
      <div>
        <Link className={btnPrimary} href="/">Back home</Link>
      </div>
    </main>
  )
}
