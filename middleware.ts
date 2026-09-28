import NextAuth from 'next-auth';
import { authConfig } from '@/lib/auth.config';

// NextAuth v5 middleware using edge-safe config (no Prisma, no Node.js APIs)
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Skip static files, Next.js internals, and the auth API routes
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
};
