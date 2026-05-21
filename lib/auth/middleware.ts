import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSession } from './session'

const protectedPaths = ['/profile', '/rooms']
const authPaths = ['/login', '/register']

export async function authMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const session = await getSession()

  // Redirect to login if accessing protected route without session
  if (protectedPaths.some(path => pathname.startsWith(path)) && !session) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Redirect to home if accessing auth route with session
  if (authPaths.includes(pathname) && session) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) {
    throw new Error('Unauthorized')
  }
  return session
}
