import type { Metadata } from 'next';
import React from 'react';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata: Metadata = buildSeoMetadata(null, {
  title: 'Holiday Packages | Domestic & International Tours | Dyna Tours',
  description: 'Explore premium guided tours across the globe. Compare adventure travel packages, cultural journeys, and luxury honeymoons with local experts.',
  keywords: ['travel packages', 'guided tours', 'luxury vacation', 'adventure tours', 'honeymoon packages', 'swiss alps', 'kyoto tour', 'amalfi coast'],
  fallbackImage: '/images/holidays_banner.jpg',
});

export default function ToursLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
