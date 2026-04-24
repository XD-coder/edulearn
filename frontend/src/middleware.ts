import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const path = request.nextUrl.pathname;

  // Protected routes check — we rely on client-side auth guard for actual enforcement
  // This is a lightweight redirect for unauthenticated users hitting protected routes
  const protectedPaths = ['/student', '/instructor'];
  const isProtected = protectedPaths.some(p => path.startsWith(p));

  // We can't easily check localStorage from middleware, so we let the client-side AuthGuard handle it
  // This middleware is kept minimal for potential future cookie-based auth
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
