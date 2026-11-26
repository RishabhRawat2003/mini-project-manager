import { NextResponse, type NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

async function hasValidSession(token: string | undefined): Promise<boolean> {
  if (!token || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) return false
  try {
    await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET))
    return true
  } catch {
    return false
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('token')?.value
  const valid = await hasValidSession(token)
  const isProtected = pathname === '/dashboard' || pathname.startsWith('/dashboard/') || pathname.startsWith('/projects/')
  const isGuestPage = pathname === '/login' || pathname === '/signup'

  if (isProtected && !valid) {
    const response = NextResponse.redirect(new URL('/login', request.url))
    if (token) response.cookies.set('token', '', { httpOnly: true, path: '/', maxAge: 0 })
    return response
  }

  if (isGuestPage && valid) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard', '/dashboard/:path*', '/projects/:path*', '/login', '/signup'],
}
