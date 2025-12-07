import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Get the pathname of the request
  const path = request.nextUrl.pathname
  const devBypass = process.env.NEXT_PUBLIC_DEV_ALLOW_ANON === 'true'
  
  // Define protected routes
  const protectedRoutes = [
    '/dashboard',
    '/identities',
    '/agents',
    '/payments',
    '/settings'
  ]
  
  // Check if the current path is protected
  const isProtectedRoute = protectedRoutes.some(route => 
    path.startsWith(route)
  )
  
  // Get auth token from cookies
  const authToken = request.cookies.get('sb-access-token')?.value
  
  // Redirect to login if accessing protected route without auth
  if (!devBypass && isProtectedRoute && !authToken) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }
  
  // Redirect to dashboard if accessing auth pages while authenticated
  if (!devBypass && (path === '/auth/login' || path === '/auth/register') && authToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
