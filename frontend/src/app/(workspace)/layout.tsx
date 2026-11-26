'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import AppHeader from '@/components/AppHeader'
import { WorkspaceSkeleton } from '@/components/Skeleton'
import { banner, btnPrimary } from '@/lib/styles'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { fetchCurrentUser, retrySession } from '@/store/slices/authSlice'

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const pathname = usePathname()
  const { user, checked, loading, error } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (checked) return undefined
    const request = dispatch(fetchCurrentUser())
    return () => request.abort()
  }, [checked, dispatch])

  useEffect(() => {
    if (!checked || loading) return
    if (!user && (!error || error.status === 401)) router.replace('/login')
  }, [checked, loading, user, error, router, pathname])

  if (!checked || loading) {
    return <WorkspaceSkeleton />
  }

  if (!user) {
    if (error && error.status !== 401) {
      return (
        <main className="mx-auto grid min-h-[50vh] w-[min(640px,calc(100%-32px))] content-center gap-3">
          <p className={banner} role="alert">{error.message}</p>
          <div>
            <button className={btnPrimary} type="button" onClick={() => dispatch(retrySession())}>Try again</button>
          </div>
        </main>
      )
    }
    return <WorkspaceSkeleton />
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto w-[min(1080px,calc(100%-32px))] pb-16 pt-6">{children}</main>
    </>
  )
}
