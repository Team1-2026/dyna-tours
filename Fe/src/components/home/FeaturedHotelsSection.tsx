'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MapPin, Hotel, ArrowRight } from 'lucide-react';
import ResolvedImage from '@/components/ResolvedImage';
import { formatPrice, getImageUrl, isPriceEnabled } from '@/lib/api';
import { Hotel as HotelType } from '@/lib/api';

interface FeaturedHotelsSectionProps {
  hotels: HotelType[];
}

export const FeaturedHotelsSection: React.FC<FeaturedHotelsSectionProps> = ({ hotels }) => {
  const [activeTab, setActiveTab] = useState<string>('All');

  const tabs = ['All', '5-Star', '4-Star', '3-Star'];

  const getHotelStarRating = (hotel: any): number => {
    if (hotel.star_rating !== undefined && hotel.star_rating !== null) {
      const parsed = parseInt(String(hotel.star_rating), 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    if (hotel.rating !== undefined && hotel.rating !== null) {
      const parsed = parseInt(String(hotel.rating), 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    if (hotel.stars !== undefined && hotel.stars !== null) {
      const parsed = parseInt(String(hotel.stars), 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    if (hotel.category && typeof hotel.category === 'string') {
      const match = hotel.category.match(/(\d+)/);
      if (match) return parseInt(match[1], 10);
    }
    return 5;
  };

  const getHotelCardImage = (hotel: any): string => {
    if (!hotel) return '/images/default_hotel.png';

    // 1. Check if gallery contains section === 'featured' image object (as configured in Hotel Page Admin)
    if (Array.isArray(hotel.gallery) && hotel.gallery.length > 0) {
      const featuredObj = hotel.gallery.find(
        (img: any) => typeof img === 'object' && img !== null && img.section === 'featured' && img.url
      );
      if (featuredObj && (featuredObj as any).url) {
        return getImageUrl((featuredObj as any).url);
      }
    }

    // 2. Check if banner image object exists in gallery
    if (Array.isArray(hotel.gallery) && hotel.gallery.length > 0) {
      const bannerObj = hotel.gallery.find(
        (img: any) => typeof img === 'object' && img !== null && img.section === 'banner' && img.url
      );
      if (bannerObj && (bannerObj as any).url) {
        return getImageUrl((bannerObj as any).url);
      }
    }

    // 3. Direct banner_image or featured_image on hotel
    if (hotel.banner_image && typeof hotel.banner_image === 'string') {
      return getImageUrl(hotel.banner_image);
    }
    if (hotel.featured_image && typeof hotel.featured_image === 'string') {
      return getImageUrl(hotel.featured_image);
    }

    // 4. Any first image in gallery
    if (Array.isArray(hotel.gallery) && hotel.gallery.length > 0) {
      const firstImg = hotel.gallery[0];
      const url = typeof firstImg === 'string' ? firstImg : firstImg?.url;
      if (url) return getImageUrl(url);
    }

    // 5. Check hotel room images
    if (Array.isArray(hotel.rooms) && hotel.rooms.length > 0) {
      for (const room of hotel.rooms) {
        if (room.image) return getImageUrl(room.image);
        if (Array.isArray(room.images) && room.images.length > 0 && room.images[0]) {
          return getImageUrl(room.images[0]);
        }
      }
    }

    // 6. Check hotel destination banner or gallery
    if (hotel.destination?.banner_image) {
      return getImageUrl(hotel.destination.banner_image);
    }
    if (Array.isArray(hotel.destination?.gallery) && hotel.destination.gallery.length > 0) {
      const destImg = hotel.destination.gallery[0];
      const url = typeof destImg === 'string' ? destImg : destImg?.url;
      if (url) return getImageUrl(url);
    }

    // 7. Contextual name matches for known hotels
    const nameLower = (hotel.name || '').toLowerCase();
    if (nameLower.includes('blanket')) return '/images/blanket_hotel_mist.jpg';

    return '/images/default_hotel.png';
  };

  const sourceHotels = hotels || [];

  if (!sourceHotels || sourceHotels.length === 0) {
    return null;
  }

  const filteredHotels = sourceHotels.filter((hotel: any) => {
    if (activeTab === 'All') return true;
    const rating = getHotelStarRating(hotel);
    if (activeTab === '5-Star' || activeTab === '5 Star') return rating === 5;
    if (activeTab === '4-Star' || activeTab === '4 Star') return rating === 4;
    if (activeTab === '3-Star' || activeTab === '3 Star') return rating === 3;
    return true;
  });

  const displayHotels = filteredHotels;

  return (
    <section className="bg-slate-50 py-20 text-slate-900 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-amber-800">
              STAY COMFORTABLY
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl text-slate-900">
              Featured Luxury Hotels & Resorts
            </h2>
          </div>

          {/* Star Rating Tabs */}
          <div 
            className="flex overflow-x-auto gap-2 pb-2 no-scrollbar"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/20'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Hotel Cards Grid */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className={displayHotels.length > 0 ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" : "w-full"}
          >
            {displayHotels.length > 0 ? (
              displayHotels.slice(0, 4).map((hotel: any, idx: number) => {
                const imgUrl = getHotelCardImage(hotel);
                const isShowPrice = isPriceEnabled(hotel.show_price);
                const rawPrice = hotel.price !== undefined && hotel.price !== null && hotel.price !== '' 
                  ? Number(hotel.price) 
                  : (hotel.starting_price !== undefined && hotel.starting_price !== null && hotel.starting_price !== '' ? Number(hotel.starting_price) : 0);
                const shouldShowPrice = isShowPrice && rawPrice > 0;
                const rating = getHotelStarRating(hotel);
                const location = hotel.city || hotel.location || hotel.destination?.name || 'Luxury Destination';
                const hotelSlug = hotel.url_slug || hotel.id;

                return (
                  <motion.div
                    key={hotel.id || idx}
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg"
                  >
                    {/* Image */}
                    <div className="relative h-60 w-full overflow-hidden">
                      <ResolvedImage
                        src={imgUrl}
                        alt={hotel.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                      {/* Rating Tag */}
                      <div className="absolute top-4 left-4 flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-xs font-bold text-amber-400 border border-white/10">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        <span>{rating} Star</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-red-500" />
                          <span>{location}</span>
                        </div>

                        <h3 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1">
                          {hotel.name}
                        </h3>
                      </div>

                      <div className={`mt-6 flex items-center ${shouldShowPrice ? 'justify-between' : 'justify-end'} pt-4 border-t border-slate-100`}>
                        {shouldShowPrice && (
                          <div>
                            <span className="block text-[10px] uppercase font-semibold text-slate-500">Per Night</span>
                            <span className="text-lg font-extrabold text-slate-900">{formatPrice(rawPrice)}</span>
                          </div>
                        )}

                        <Link
                          href={`/hotels/${hotelSlug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-black shadow-md transition-all hover:bg-amber-300 group-hover:scale-105"
                        >
                          <span>Book Now</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="py-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200/80 p-8 shadow-sm">
                <Hotel className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-base font-semibold text-slate-700">No {activeTab !== 'All' ? activeTab : ''} hotels available</p>
                <p className="text-xs text-slate-500 mt-1">Please select another star rating or browse our complete collection.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

      </div>
    </section>
  );
};
