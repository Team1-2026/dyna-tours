import type { Metadata } from 'next';
import React from 'react';
import { buildSeoMetadata, fetchPublicJson, stripHtmlText } from '@/lib/seo';

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const id = resolvedParams?.id;

  if (!id) {
    return buildSeoMetadata(null, {
      title: 'Hotel Booking | Dyna Tours',
      description: 'Stay in ultimate comfort. Plan your perfect vacation with Dyna Tours.',
      fallbackImage: '/images/hotels_banner.jpg',
    });
  }

  const hotel = await fetchPublicJson<any>(`/hotels/${encodeURIComponent(id)}`);
  if (hotel && hotel.name) {
    const firstGalleryUrl =
      Array.isArray(hotel.gallery) && hotel.gallery.length > 0
        ? (typeof hotel.gallery[0] === 'string' ? hotel.gallery[0] : hotel.gallery[0]?.url || '')
        : '';
    const shortDesc = stripHtmlText(hotel.short_description);

    return buildSeoMetadata(hotel, {
      title: `Book ${hotel.name} | ${hotel.category} Hotel in ${hotel.location} | Dyna Tours`,
      description: shortDesc
        ? `${shortDesc.substring(0, 157)}...`
        : `Book your luxury stay at ${hotel.name} in ${hotel.location}. View rooms, rates, amenities, and nearby attractions.`,
      fallbackImage: hotel.banner_image || firstGalleryUrl || '/images/hotels_banner.jpg',
    });
  }

  const name = id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return buildSeoMetadata(null, {
    title: `Book ${name} | Luxury Accommodations | Dyna Tours`,
    description: `Stay in ultimate comfort at ${name}. Discover amenities, room categories, and booking enquiries with Dyna Tours.`,
    fallbackImage: '/images/hotels_banner.jpg',
  });
}

export default function HotelLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
