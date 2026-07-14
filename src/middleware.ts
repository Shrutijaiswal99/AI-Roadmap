import { NextRequest, NextResponse } from 'next/server';

function decodeJwt(token: string) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch (e) {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('auth_token')?.value;

  // Paths that require authentication
  const isProtectedRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/roadmap');
  
  // Paths for guest-only pages
  const isGuestRoute = pathname === '/login' || pathname === '/register';

  if (isProtectedRoute) {
    if (!token) {
      // Redirect to login if no session token is present
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }

    const user = decodeJwt(token);
    if (!user) {
      // Clear invalid token cookie and redirect
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      const response = NextResponse.redirect(url);
      response.cookies.delete('auth_token');
      return response;
    }

    // Role-based authorization gates
    if (pathname.startsWith('/dashboard/teacher') && user.role !== 'TEACHER') {
      const url = req.nextUrl.clone();
      url.pathname = '/dashboard/student';
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith('/dashboard/student') && user.role !== 'STUDENT') {
      const url = req.nextUrl.clone();
      url.pathname = '/dashboard/teacher';
      return NextResponse.redirect(url);
    }
  }

  if (isGuestRoute) {
    if (token) {
      const user = decodeJwt(token);
      if (user) {
        // Already logged in, redirect to correct dashboard
        const url = req.nextUrl.clone();
        url.pathname = user.role === 'TEACHER' ? '/dashboard/teacher' : '/dashboard/student';
        return NextResponse.redirect(url);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/roadmap/:path*', '/login', '/register'],
};
