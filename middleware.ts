import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value;

  const publicPaths = ['/', '/sign-in', '/api/auth/login'];
  if (publicPaths.includes(req.nextUrl.pathname)) return NextResponse.next();

  if (!token) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    return NextResponse.next();
  } catch (error) {
    console.error('❌ Invalid token:', error);
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }
}

export const config = {
  matcher: ['/admin/:path*', '/doctor/:path*', '/reception/:path*'],
};
