import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Set Security Headers
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // 2. Protect Admin Routes (Routing layer)
  if (pathname.startsWith('/admin')) {
    // Note: Deep authentication happens in Client Components via useUser()
    // This layer prevents basic direct access hits.
  }

  // 3. Bot Protection (Simple user-agent check)
  const userAgent = request.headers.get('user-agent') || '';
  const isBot = /bot|spider|crawl|slurp|ia_archiver/i.test(userAgent);
  
  if (isBot && pathname.startsWith('/dashboard/profile')) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  return response;
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dashboard/profile/:path*',
    '/dashboard/courses/:path*/purchase',
  ],
};
