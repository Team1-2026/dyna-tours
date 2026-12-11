import type { Metadata } from 'next';
import React from 'react';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata: Metadata = buildSeoMetadata(null, {
  title: 'Discover Luxury Hotels & Vacation Stays | Dyna Tours',
  description: 'Search and book handpicked 5-star resorts, boutique hotels, and premium retreats. Compare amenities, rooms, and special holiday deals with Dyna Tours.',
  keywords: ['luxury hotels', '5-star resorts', 'vacation stays', 'boutique hotels', 'hotel booking', 'Munnar resort', 'Blanket hotel'],
  fallbackImage: '/images/hotels_banner.jpg',
});

export default function HotelsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
