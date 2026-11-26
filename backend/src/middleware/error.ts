import type { NextFunction, Request, Response } from 'express'
import { isDatabaseError } from '../db'
import { TOKEN_COOKIE, cookieOptions } from '../lib/jwt'
import { AppError } from '../lib/serialize'

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError('Not found.', 404))
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof AppError && error.status === 401 && error.clearCookie) {
    res.clearCookie(TOKEN_COOKIE, { ...cookieOptions(), maxAge: 0 })
    return res.status(401).json({ message: error.message })
  }
  if (error instanceof AppError) {
    return res.status(error.status).json({ message: error.message })
  }

  const known = error as { status?: number; name?: string; code?: number; message?: string }
  if (known?.name === 'CastError') return res.status(404).json({ message: 'Not found.' })
  if (known?.name === 'ValidationError') return res.status(400).json({ message: 'Invalid data.' })
  if (known?.status && known.message) return res.status(known.status).json({ message: known.message })

  console.error(error)

  if (String(known?.message || '').includes('JWT_SECRET')) {
    return res.status(500).json({ message: 'Server auth is not configured. Set JWT_SECRET.' })
  }
  if (isDatabaseError(error)) {
    return res.status(500).json({ message: 'Database is unavailable. Check that MongoDB is running and MONGODB_URI is set.' })
  }
  return res.status(500).json({ message: 'Something went wrong. Please try again.' })
}
