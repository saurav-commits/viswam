import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for route protection and global logic.
 * Note: Headers are now managed via next.config.ts for better reliability.
 */
export function middleware(request: NextRequest) {
  // Return the default response. 
  // Deep authentication and authorization checks are performed in Client Components 
  // using the useUser() and useDoc() hooks to maintain a responsive UI.
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dashboard/profile/:path*',
    '/dashboard/courses/:path*/purchase',
  ],
};
