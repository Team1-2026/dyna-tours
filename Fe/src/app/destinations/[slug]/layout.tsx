import type { Metadata } from 'next';
import React from 'react';
import { buildSeoMetadata, fetchPublicJson, stripHtmlText } from '@/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug;

  if (!slug) {
    return buildSeoMetadata(null, {
      title: 'Destination Guide | Dyna Tours',
      description: 'Explore scenic attractions, luxury hotel accommodations, and tour packages with Dyna Tours.',
    });
  }

  const destination = await fetchPublicJson<any>(`/destinations/${encodeURIComponent(slug)}`);
  if (destination && destination.name) {
    const overviewText = stripHtmlText(destination.overview);
    return buildSeoMetadata(destination, {
      title: `${destination.name} Travel Guide & Tour Packages | Dyna Tours`,
      description: overviewText
        ? `${overviewText.substring(0, 157)}...`
        : `Explore scenic attractions, luxury hotel accommodations, and specially curated packages in ${destination.name} with Dyna Tours.`,
      fallbackImage: destination.banner_image,
    });
  }

  const name = slug.charAt(0).toUpperCase() + slug.slice(1);
  return buildSeoMetadata(null, {
    title: `${name} Vacation Packages & Stays | Dyna Tours`,
    description: `Explore custom tour itineraries and luxury hotel stays in ${name}. Plan your perfect vacation with Dyna Tours.`,
  });
}

export default function DestinationLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
