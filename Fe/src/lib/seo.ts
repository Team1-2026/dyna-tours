import type { Metadata } from 'next';
import { getBaseUrl, getImageUrl } from '@/lib/api';
import { toursData } from '@/data/toursData';

export interface SeoSource {
  meta_title?: string | null;
  meta_description?: string | null;
  meta_keywords?: string | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
  canonical_url?: string | null;
}

export function stripHtmlText(html?: string | null): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

export function buildSeoMetadata(
  source: SeoSource | null | undefined,
  defaults: {
    title: string;
    description: string;
    keywords?: string | string[];
    fallbackImage?: string | null;
  }
): Metadata {
  const title = source?.meta_title?.trim() || defaults.title;
  const description = source?.meta_description?.trim() || defaults.description;
  const canonical = source?.canonical_url?.trim() || undefined;
  const keywords = source?.meta_keywords?.trim() || defaults.keywords;
  const rawOgImage = source?.og_image?.trim() || defaults.fallbackImage || '';
  const ogImageUrl = rawOgImage ? getImageUrl(rawOgImage) : undefined;

  return {
    title,
    description,
    keywords,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      title: source?.og_title?.trim() || title,
      description: source?.og_description?.trim() || description,
      type: 'website',
      images: ogImageUrl ? [{ url: ogImageUrl }] : undefined,
    },
  };
}

export async function fetchPublicJson<T>(endpoint: string): Promise<T | null> {
  try {
    const res = await fetch(`${getBaseUrl()}${endpoint}`, {
      next: { revalidate: 60 },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getPackageMetadata(id?: string): Promise<Metadata> {
  const fallbackMeta: Metadata = {
    title: 'Luxury Tour Details | Dyna Tours',
    description: 'Explore bespoke travel itineraries and premium holiday packages with Dyna Tours.',
  };

  if (!id) return fallbackMeta;

  const pkg = await fetchPublicJson<any>(`/tour-packages/${encodeURIComponent(id)}`);
  if (pkg && (pkg.title || pkg.name || pkg.id)) {
    const packageTitle = pkg.title || pkg.name || 'Holiday Package';
    const rawDesc =
      stripHtmlText(pkg.description) ||
      stripHtmlText(typeof pkg.overview === 'object' ? pkg.overview?.description : pkg.overview) ||
      `Embark on the ${packageTitle} with Dyna Tours. Experience luxury itineraries, expert guides, and curated travel arrangements.`;

    return buildSeoMetadata(pkg, {
      title: `${packageTitle} | Dyna Tours`,
      description: rawDesc.length > 160 ? `${rawDesc.substring(0, 157)}...` : rawDesc,
      fallbackImage: pkg.banner_image || pkg.image,
    });
  }

  const fallbackTour = toursData.find((t) => t.id === id || (t as any).slug === id);
  if (fallbackTour) {
    const title = `${fallbackTour.title} (${fallbackTour.duration}) | Dyna Tours`;
    const description = fallbackTour.description
      ? `${fallbackTour.description.substring(0, 157)}...`
      : `Embark on the ${fallbackTour.title} with Dyna Tours. Experience luxury itineraries, expert guides, and curated travel arrangements.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'website',
        images: [{ url: fallbackTour.image }],
      },
    };
  }

  return fallbackMeta;
}

export async function getGroupTourPageMetadata(): Promise<Metadata> {
  const pageData = await fetchPublicJson<any>('/group-tours/page');
  return buildSeoMetadata(pageData, {
    title: pageData?.title ? `${pageData.title} | Dyna Tours India` : 'Fixed Departure Group Tours | Dyna Tours India',
    description:
      stripHtmlText(pageData?.tagline) ||
      stripHtmlText(pageData?.overview_description) ||
      'Join our fully guided domestic & international group tours with experienced tour managers.',
    fallbackImage: pageData?.banner_image,
  });
}

export async function getGroupTourDetailMetadata(id?: string): Promise<Metadata> {
  const fallbackMeta: Metadata = {
    title: 'Group Tour Package | Dyna Tours India',
    description: 'Explore our curated fixed departure group tours with flights, hotels, meals, and experienced tour managers.',
  };

  if (!id) return fallbackMeta;

  let tour = await fetchPublicJson<any>(`/group-tours/${encodeURIComponent(id)}`);
  if (!tour || !tour.name) {
    const allTours = await fetchPublicJson<any[]>('/group-tours');
    if (Array.isArray(allTours)) {
      tour = allTours.find(
        (t) => String(t.id) === String(id) || (t.url_slug && String(t.url_slug) === String(id))
      );
    }
  }

  if (tour && tour.name) {
    const durationSuffix = tour.duration ? ` (${tour.duration})` : '';
    const fallbackDesc =
      stripHtmlText(tour.banner_tagline) ||
      `Join our ${tour.name} group tour${tour.destination ? ` to ${tour.destination}` : ''} with Dyna Tours India.`;
    return buildSeoMetadata(tour, {
      title: `${tour.name}${durationSuffix} | Group Tours | Dyna Tours`,
      description: fallbackDesc.length > 160 ? `${fallbackDesc.substring(0, 157)}...` : fallbackDesc,
      fallbackImage: tour.banner_image || tour.image,
    });
  }

  return fallbackMeta;
}
