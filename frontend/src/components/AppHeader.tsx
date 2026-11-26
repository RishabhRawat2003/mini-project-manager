'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { asMessage } from '@/lib/errors'
import { btnGhost, btnPrimary } from '@/lib/styles'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { logout } from '@/store/slices/authSlice'
import Brand from './Brand'

export default function AppHeader() {
  const pathname = usePathname()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const [pending, setPending] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!confirming || pending) return undefined
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setConfirming(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [confirming, pending])

  async function onLogout() {
    setPending(true)
    setError('')
    try {
      await dispatch(logout()).unwrap()
      window.location.assign('/')
    } catch (logoutError) {
      setError(asMessage(logoutError, 'Could not sign out.'))
      setPending(false)
    }
  }

  return (
    <>
    <header className="sticky top-0 z-10 border-b border-ink/10 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-[72px] w-[min(1080px,calc(100%-32px))] flex-wrap items-center gap-5">
        <Brand href="/dashboard" />
        <nav aria-label="Workspace" className="flex gap-4">
          <Link
            href="/dashboard"
            aria-current={pathname === '/dashboard' ? 'page' : undefined}
            className="py-1.5 text-sm font-semibold no-underline"
          >
            Projects
          </Link>
        </nav>
        <div className="ml-auto flex w-full items-center justify-between gap-3 sm:w-auto">
          <p className="grid text-left sm:text-right">
            <span className="font-bold">{user?.name}</span>
            <span className="max-w-[220px] truncate text-sm text-muted">{user?.email}</span>
          </p>
          <button className="text-sm font-semibold" type="button" onClick={() => { setError(''); setConfirming(true) }}>
            Sign out
          </button>
        </div>
      </div>
    </header>
    {confirming ? (
      <div
        className="fixed inset-0 z-20 grid place-items-center bg-[#1c1916]/40 p-4"
        onClick={() => { if (!pending) setConfirming(false) }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sign-out-title"
          className="w-full max-w-md rounded-2xl border border-[#d9d0c3] bg-[#fffdf9] p-5"
          onClick={(event) => event.stopPropagation()}
        >
          <h2 id="sign-out-title" className="font-display text-2xl font-normal">Sign out?</h2>
          <p className="mt-2 text-[#5c564e]">You will need to sign in again to see your projects.</p>
          {error ? <p className="mt-3 rounded-xl bg-[#fde8e6] px-3 py-2.5 text-[#7f1d1d]" role="alert">{error}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={btnPrimary} type="button" disabled={pending} onClick={onLogout}>
              {pending ? 'Signing out…' : 'Sign out'}
            </button>
            <button className={btnGhost} type="button" disabled={pending} onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    ) : null}
    </>
  )
}
