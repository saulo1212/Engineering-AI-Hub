import { type NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? 'eah_session';

/**
 * Optimistic route protection (UX only): redirects to /login when no session cookie
 * is present. The API remains the security boundary and validates every request.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE_NAME)) {
    return NextResponse.next();
  }
  const loginUrl = new URL('/login', request.url);
  const nextPath = request.nextUrl.pathname;
  if (nextPath !== '/') {
    loginUrl.searchParams.set('next', nextPath);
  }
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Everything except the login page, the API proxy, Next internals and static files.
  matcher: [
    '/((?!login|api/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
