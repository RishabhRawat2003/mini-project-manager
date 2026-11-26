import jwt from 'jsonwebtoken'

export const TOKEN_COOKIE = 'token'
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function secret(): string {
  const value = process.env.JWT_SECRET
  if (!value || value.length < 16) throw new Error('JWT_SECRET is not set')
  return value
}

export function signToken(user: { _id: unknown; email: string }): string {
  return jwt.sign({ email: user.email }, secret(), {
    subject: String(user._id),
    expiresIn: '7d',
  })
}

export function verifyToken(token: string): jwt.JwtPayload {
  const payload = jwt.verify(token, secret())
  if (typeof payload === 'string') throw new Error('Invalid token')
  return payload
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: WEEK_MS,
  }
}
