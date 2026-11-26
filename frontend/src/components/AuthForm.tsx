'use client'

import Link from 'next/link'
import { useState } from 'react'
import { asMessage } from '@/lib/errors'
import { banner, btnPrimary, control, field, kicker, lede, panel } from '@/lib/styles'
import { useAppDispatch } from '@/store/hooks'
import { login, signup } from '@/store/slices/authSlice'
import Brand from './Brand'

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const isSignup = mode === 'signup'
  const dispatch = useAppDispatch()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (isSignup && (name.trim().length < 2 || name.trim().length > 80)) {
      setError('Name must be between 2 and 80 characters.')
      return
    }
    if (password.length < 6 || password.length > 72) {
      setError('Password must be between 6 and 72 characters.')
      return
    }

    setPending(true)
    try {
      const action = isSignup
        ? signup({ name: name.trim(), email: email.trim(), password })
        : login({ email: email.trim(), password })
      await dispatch(action).unwrap()
      window.location.assign('/dashboard')
    } catch (submitError) {
      setError(asMessage(submitError, 'Could not sign you in.'))
      setPending(false)
    }
  }

  return (
    <div className="mx-auto grid min-h-screen w-[min(460px,calc(100%-32px))] content-center py-8">
      <Brand />
      <div className={`${panel} mt-4`}>
        <p className={kicker}>{isSignup ? 'Create account' : 'Welcome back'}</p>
        <h1 className="mt-2 text-[clamp(2rem,3vw,2.8rem)] leading-tight">{isSignup ? 'Start a workspace' : 'Sign in'}</h1>
        <p className={`${lede} mt-2`}>
          {isSignup ? 'Use an email and password. Your projects stay on this account.' : 'Use the email and password for your account.'}
        </p>
        <form className="mt-4 grid gap-3" onSubmit={onSubmit}>
          {isSignup ? (
            <label className={field}>
              <span>Name</span>
              <input className={`${control} placeholder:text-[#a3988c]`} name="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" minLength={2} maxLength={80} required />
            </label>
          ) : null}
          <label className={field}>
            <span>Email</span>
            <input className={`${control} placeholder:text-[#a3988c]`} name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label className={field}>
            <span>Password</span>
            <span className="relative block">
              <input
                className={`${control} pr-11 placeholder:text-[#a3988c]`}
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                minLength={6}
                maxLength={72}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-[#5c564e]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M10.5 10.7A2.2 2.2 0 0 0 12 14.2c.4 0 .7-.1 1-.3M9.9 5.4A10 10 0 0 1 12 5c5.2 0 8.8 4.2 10 7-1 2.3-3.2 5-6.4 6.3M6.1 6.8C4 8.2 2.6 10.3 2 12c1.2 2.8 4.8 7 10 7 1.2 0 2.3-.2 3.3-.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.8" />
                    <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                )}
              </button>
            </span>
          </label>
          {error ? <p className={banner} role="alert">{error}</p> : null}
          <button className={btnPrimary} type="submit" disabled={pending}>
            {pending ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="mt-4 text-muted">
          {isSignup ? 'Already have an account? ' : 'New here? '}
          <Link href={isSignup ? '/login' : '/signup'} className="font-bold text-accent">
            {isSignup ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </div>
    </div>
  )
}
