import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ACCESS_TOKEN } from '@/lib/config';
import {
  getAuthRedirectPath,
  getGuestOnlyRedirectPath,
  getRequestRole,
} from '@/lib/auth/proxy-auth';

/**
 * Edge gate: cookie presence (SOPET-M-13). Role from unsigned JWT is UX-only
 * for guest-only redirects; protected routes do not authorize by decoded role.
 */
export function proxy(request: NextRequest) {
  const accessToken =
    request.cookies.get(ACCESS_TOKEN)?.value ??
    request.cookies.get(`__Host-${ACCESS_TOKEN}`)?.value;
  const role = getRequestRole(accessToken);
  const redirectPath =
    getAuthRedirectPath(request.nextUrl.pathname, role, accessToken) ??
    getGuestOnlyRedirectPath(request.nextUrl.pathname, role, accessToken);

  if (redirectPath) {
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/select-portal', '/admin/:path*', '/vendor/:path*', '/register', '/register/:path*'],
};
