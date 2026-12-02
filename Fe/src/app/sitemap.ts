import type { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/api';

export const revalidate = 3600;

const SITE_URL = 'https://www.dynatours.com';

async function fetchSlugs(endpoint: string): Promise<string[]> {
  try {
    const res = await fetch(`${getBaseUrl()}${endpoint}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data
      .map((item: any) => {
        const raw = item?.url_slug || item?.slug || item?.id;
        return raw !== undefined && raw !== null ? String(raw).trim() : '';
      })
      .filter((val: string) => val.length > 0);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPaths = [
    '',
    '/destinations',
    '/holidays',
    '/holidays/domestic-tour-packages',
    '/holidays/international-tour-packages',
    '/holidays/kerala-tour-packages',
    '/holidays/honeymoon-tour-packages',
    '/holidays/day-excursions',
    '/holidays/luxury-tour-packages',
    '/hotels',
    '/group-tours',
    '/visa',
    '/cruise',
    '/flights',
    '/about',
    '/contact-us',
    '/faqs',
    '/privacy-policy',
    '/terms-and-conditions',
  ];

  const [destinationSlugs, visaSlugs, hotelSlugs, groupTourSlugs, cruiseSlugs] = await Promise.all([
    fetchSlugs('/destinations'),
    fetchSlugs('/visas'),
    fetchSlugs('/hotels'),
    fetchSlugs('/group-tours'),
    fetchSlugs('/cruises'),
  ]);

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1.0 : 0.8,
  }));

  const dynamicGroups: Array<{ prefix: string; slugs: string[]; priority: number }> = [
    { prefix: '/destinations/', slugs: destinationSlugs, priority: 0.7 },
    { prefix: '/visa/', slugs: visaSlugs, priority: 0.7 },
    { prefix: '/hotels/', slugs: hotelSlugs, priority: 0.7 },
    { prefix: '/group-tours/', slugs: groupTourSlugs, priority: 0.7 },
    { prefix: '/cruise/', slugs: cruiseSlugs, priority: 0.7 },
  ];

  for (const group of dynamicGroups) {
    for (const slug of group.slugs) {
      entries.push({
        url: `${SITE_URL}${group.prefix}${encodeURIComponent(slug)}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: group.priority,
      });
    }
  }

  return entries;
}
