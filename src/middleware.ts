import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { SESSION_COOKIE_NAME } from '@/lib/auth/constants';

const PUBLIC_PATHS = ['/login', '/register', '/logout', '/forgot-password', '/demo'];

/** Next.js metadata routes (no file extension). */
const METADATA_PATHS = ['/icon', '/apple-icon'];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isStaticOrMetadataPath(pathname: string) {
  return (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    METADATA_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ||
    pathname.includes('.')
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isStaticOrMetadataPath(pathname)) {
    return NextResponse.next();
  }

  if (isPublicPath(pathname)) {
    const session = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (session && (pathname === '/login' || pathname === '/register' || pathname === '/demo')) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  const session = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
};
