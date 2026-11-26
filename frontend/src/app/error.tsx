'use client'

import { useEffect } from 'react'
import { banner, btnPrimary } from '@/lib/styles'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto grid min-h-[60vh] w-[min(640px,calc(100%-32px))] content-center gap-3 text-center">
      <h1 className="text-4xl">Something went wrong</h1>
      <p className={banner} role="alert">The page hit an unexpected error. You can try again.</p>
      <div>
        <button className={btnPrimary} type="button" onClick={reset}>Try again</button>
      </div>
    </main>
  )
}
