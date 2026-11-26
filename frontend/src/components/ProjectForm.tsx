'use client'

import { useState } from 'react'
import { asMessage } from '@/lib/errors'
import { banner, btnGhost, btnPrimary, control, field } from '@/lib/styles'

interface ProjectDraft {
  title: string
  description: string
}

export default function ProjectForm({
  initial = { title: '', description: '' },
  submitLabel,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
  autoFocus = false,
}: {
  initial?: ProjectDraft
  submitLabel: string
  onSubmit: (values: ProjectDraft) => Promise<void>
  onCancel?: () => void
  resetOnSuccess?: boolean
  autoFocus?: boolean
}) {
  const [title, setTitle] = useState(initial.title || '')
  const [description, setDescription] = useState(initial.description || '')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextTitle = title.trim()
    const nextDescription = description.trim()
    if (nextTitle.length < 1 || nextTitle.length > 120) {
      setError('Title must be between 1 and 120 characters.')
      return
    }
    if (nextDescription.length > 2000) {
      setError('Description must be under 2000 characters.')
      return
    }

    setPending(true)
    setError('')
    try {
      await onSubmit({ title: nextTitle, description: nextDescription })
      if (resetOnSuccess) {
        setTitle('')
        setDescription('')
      }
    } catch (submitError) {
      setError(asMessage(submitError, 'Could not save the project.'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="mt-3.5 grid gap-3" onSubmit={handleSubmit}>
      <label className={field}>
        <span>Title</span>
        <input className={`${control} placeholder:text-[#a3988c]`} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Project name" maxLength={120} required autoFocus={autoFocus} autoComplete="off" />
      </label>
      <label className={field}>
        <span>Description</span>
        <textarea className={`${control} min-h-[84px] resize-y placeholder:text-[#a3988c]`} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={3} placeholder="What is this project for?" />
      </label>
      {error ? <p className={banner} role="alert">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button className={btnPrimary} type="submit" disabled={pending}>{pending ? 'Saving…' : submitLabel}</button>
        {onCancel ? (
          <button className={btnGhost} type="button" onClick={onCancel} disabled={pending}>Cancel</button>
        ) : null}
      </div>
    </form>
  )
}
