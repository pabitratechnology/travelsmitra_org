import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = request.cookies.get('tm_role')?.value;

  if (pathname.startsWith('/dashboard/admin')) {
    const allowed = ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS_MANAGER', 'SALES_EXECUTIVE'];
    if (!role || !allowed.includes(role)) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  if (pathname.startsWith('/dashboard/partner')) {
    if (role !== 'HOTEL_PARTNER' && role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
