import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const NOINDEX_PREFIXES = ['/dashboard', '/booking-success', '/admin'];
const NOINDEX_EXACT = ['/tours'];

const FILTER_QUERY_KEYS = [
  'search',
  'q',
  'category',
  'budget',
  'destination',
  'type',
  'offer',
  'location',
  'theme',
  'duration',
  'rating',
  'name',
  'page',
];

const FILTERABLE_LISTING_PATHS = [
  '/holidays',
  '/hotels',
  '/group-tours',
  '/destinations',
  '/visa',
  '/cruise',
];

/**
 * Adds X-Robots-Tag headers so private/utility routes and search/filter query URLs
 * (such as /dashboard and /tours?search=Switzerland) are removed from search engines.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const response = NextResponse.next();

  const isPrivateOrUtility =
    NOINDEX_EXACT.includes(pathname) ||
    NOINDEX_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

  if (isPrivateOrUtility) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  }

  const isListingPath = FILTERABLE_LISTING_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const hasSearchOrFilterParams =
    isListingPath && FILTER_QUERY_KEYS.some((key) => searchParams.has(key));

  if (hasSearchOrFilterParams) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|woff2?)$).*)',
  ],
};
