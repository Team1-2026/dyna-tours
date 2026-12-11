import type { Metadata } from 'next';
import React from 'react';
import { buildSeoMetadata, DEFAULT_OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = buildSeoMetadata(null, {
  title: 'Explore Destinations | Domestic & International Travel Guides | Dyna Tours',
  description: 'Discover curated domestic and international destinations with luxury hotels, attractions, and bespoke tour packages from Dyna Tours India.',
  keywords: ['travel destinations', 'domestic destinations', 'international holidays', 'Kerala tourism', 'Dyna Tours'],
  fallbackImage: DEFAULT_OG_IMAGE,
});

export default function DestinationsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
