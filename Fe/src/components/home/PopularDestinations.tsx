'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Compass, ArrowRight, MapPin } from 'lucide-react';
import ResolvedImage from '@/components/ResolvedImage';
import { isDestinationDeleted } from '@/lib/api';

interface DestinationItem {
  id: string;
  url_slug?: string | null;
  name: string;
  type?: string | null;
  overview?: string | null;
  banner_image?: string | null;
  image?: string | null;
  packagesCount?: number;
}

interface PopularDestinationsProps {
  destinations: DestinationItem[];
  adminDescription?: string;
  isLoading?: boolean;
}

const dummyImagesByDestination: Record<string, string> = {
  'switzerland': 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80',
  'bali': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
  'kerala': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
  'kashmir': 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80',
  'dubai': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80',
  'rajasthan': 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80',
  'singapore': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
  'thailand': 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1000&q=80',
  'maldives': 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80',
  'europe': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=80',
  'japan': 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80',
  'goa': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
  'vietnam': 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1000&q=80',
  'himachal': 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1000&q=80',
};

const fallbackPool = [
  'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80',
];

const stripHtml = (html?: string | null) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
};

const getDestinationImage = (item: DestinationItem, idx: number) => {
  const raw = item.banner_image || item.image;
  if (raw && !raw.startsWith('/images/')) {
    return raw;
  }
  const nameLower = (item.name || '').toLowerCase();
  for (const [key, val] of Object.entries(dummyImagesByDestination)) {
    if (nameLower.includes(key)) return val;
  }
  return fallbackPool[idx % fallbackPool.length];
};

export const PopularDestinations: React.FC<PopularDestinationsProps> = ({
  destinations,
  adminDescription = 'Journey across breathtaking bucket-list destinations curated for unparalleled luxury and cultural discovery.',
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState<'international' | 'domestic'>('international');
  const userChangedTabRef = useRef(false);

  const defaultDestinations: DestinationItem[] = [
    // International
    {
      id: 'switzerland',
      name: 'Switzerland & Alps',
      type: 'international',
      overview: 'Snow-capped peaks, scenic express trains, and crystal-clear mountain lakes.',
      banner_image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'bali',
      name: 'Bali & Indonesian Isles',
      type: 'international',
      overview: 'Tropical beach sanctuaries, terraced rice paddies, and ancient clifftop temples.',
      banner_image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'dubai',
      name: 'Dubai & Abu Dhabi',
      type: 'international',
      overview: 'Futuristic skylines, thrilling desert safaris, and World-class luxury shopping.',
      banner_image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'singapore',
      name: 'Singapore & Sentosa',
      type: 'international',
      overview: 'Gardens by the Bay, Marina Bay Sands skyline, and island resorts.',
      banner_image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'thailand',
      name: 'Thailand & Phuket',
      type: 'international',
      overview: 'Exotic island hopping, vibrant floating markets, and opulent golden temples.',
      banner_image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'maldives',
      name: 'Maldives Overwater Retreats',
      type: 'international',
      overview: 'Private overwater bungalows, turquoise lagoons, and pristine house reefs.',
      banner_image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'japan',
      name: 'Japan & Cherry Blossoms',
      type: 'international',
      overview: 'Historic Kyoto Shinto shrines, bullet trains, and Mount Fuji vistas.',
      banner_image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80',
    },
    // Domestic
    {
      id: 'kerala',
      name: 'Kerala Backwaters',
      type: 'domestic',
      overview: 'Serene luxury houseboats, misty Munnar tea hills, and pristine Kovalam beaches.',
      banner_image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'kashmir',
      name: 'Kashmir Valley',
      type: 'domestic',
      overview: 'Paradise on Earth with shikara rides on Dal Lake and snowy slopes of Gulmarg.',
      banner_image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'rajasthan',
      name: 'Rajasthan Heritage',
      type: 'domestic',
      overview: 'Royal palaces, desert sand dunes, and vibrant fortress cities of Jaipur & Udaipur.',
      banner_image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80',
    },
    {
      id: 'goa',
      name: 'Goa Beaches & Forts',
      type: 'domestic',
      overview: 'Golden sands, Portuguese heritage architecture, and sunset river cruises.',
      banner_image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
    },
  ];

  const activeDestinations = (destinations && destinations.length > 0)
    ? destinations
        .filter(d => !('status' in d) || !(d as any).status || String((d as any).status).trim().toLowerCase() !== 'inactive')
        .filter(d => !isDestinationDeleted(d.id) && !isDestinationDeleted(d.url_slug))
        .filter(d => !['other-domestic', 'other-international'].includes(String(d.url_slug || d.id || '').trim().toLowerCase()))
    : [];

  // Auto-select domestic tab on initial load if the backend only has active domestic destinations
  useEffect(() => {
    if (userChangedTabRef.current || activeDestinations.length === 0) return;
    const hasIntl = activeDestinations.some(d => !d.type || String(d.type).trim().toLowerCase() === 'international');
    const hasDom = activeDestinations.some(d => String(d.type || '').trim().toLowerCase() === 'domestic');
    if (!hasIntl && hasDom && activeTab !== 'domestic') {
      setActiveTab('domestic');
    }
  }, [activeDestinations, activeTab]);

  const sanitizedDefaults = defaultDestinations.filter(d => !isDestinationDeleted(d.id));
  const sourceData = activeDestinations.length > 0 ? activeDestinations : sanitizedDefaults;

  const filteredByTab = sourceData.filter((d) => {
    if (!d.type) return true;
    return String(d.type).trim().toLowerCase() === activeTab;
  });

  // Never leave the grid empty: fall back to defaults for this tab or any active destinations
  const defaultsForTab = sanitizedDefaults.filter((d) => String(d.type || '').trim().toLowerCase() === activeTab);
  const displayList =
    filteredByTab.length > 0
      ? filteredByTab
      : defaultsForTab.length > 0
      ? defaultsForTab
      : sourceData;

  // 2 rows limit (4 items in alternating 2-col + 1-col asymmetric grid layout)
  const ROW_LIMIT = 4;
  const visibleList = displayList.slice(0, ROW_LIMIT);
  const showSkeleton = isLoading && activeDestinations.length === 0;

  return (
    <section className="bg-white py-24 text-slate-900 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-teal-700">
              EXPLORE INCREDIBLE DESTINATIONS
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl text-slate-900">
              Popular Destinations
            </h2>
            <p className="mt-3 text-sm text-slate-600 max-w-xl">
              {adminDescription}
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center rounded-full border border-slate-200 bg-slate-100 p-1.5 self-start md:self-auto">
            <button
              onClick={() => { userChangedTabRef.current = true; setActiveTab('international'); }}
              className={`rounded-full px-6 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                activeTab === 'international'
                  ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              International
            </button>
            <button
              onClick={() => { userChangedTabRef.current = true; setActiveTab('domestic'); }}
              className={`rounded-full px-6 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                activeTab === 'domestic'
                  ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Domestic
            </button>
          </div>
        </div>

        {/* Mixed Masonry / Grid */}
        {showSkeleton ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[280px] sm:auto-rows-[320px]">
            {[0, 1, 2, 3].map((idx) => {
              const isLarge = idx % 5 === 0 || idx % 5 === 3;
              const colSpanClass = isLarge ? 'md:col-span-2' : 'md:col-span-1';
              return (
                <div
                  key={idx}
                  className={`h-[280px] sm:h-[320px] rounded-3xl bg-slate-200 animate-pulse ${colSpanClass}`}
                />
              );
            })}
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[280px] sm:auto-rows-[320px]"
          >
            {visibleList.map((item, idx) => {
              // Asymmetric masonry spans for 1st & 4th items
              const isLarge = idx % 5 === 0 || idx % 5 === 3;
              const colSpanClass = isLarge ? 'md:col-span-2' : 'md:col-span-1';
              const imgUrl = getDestinationImage(item, idx);
              const destSlug = item.url_slug || item.id;

              return (
                <motion.div
                  key={item.id || idx}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                  className={`group relative h-[280px] sm:h-[320px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 ${colSpanClass} shadow-xl`}
                >
                  <ResolvedImage
                    src={imgUrl}
                    alt={item.name}
                    fill
                    sizes={isLarge ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, 33vw'}
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-110"
                  />
                  
                  {/* Multi Gradient Overlay */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  
                  {/* Card Content */}
                  <div className="absolute inset-0 p-5 sm:p-8 flex flex-col justify-end">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 uppercase tracking-widest mb-1">
                      <MapPin className="h-3.5 w-3.5 text-red-500" />
                      <span>{item.type || activeTab}</span>
                    </div>

                    <h3 className="text-2xl font-extrabold text-white group-hover:text-amber-300 transition-colors">
                      {item.name}
                    </h3>

                    {item.overview && (
                      <p className="mt-2 text-xs text-neutral-200 line-clamp-2 max-w-lg leading-relaxed font-light">
                        {stripHtml(item.overview)}
                      </p>
                    )}

                    <div className="mt-4">
                      <Link
                        href={`/destinations/${destSlug}`}
                        className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-5 py-2 text-xs font-bold text-white backdrop-blur-md transition-all group-hover:bg-white group-hover:text-black"
                      >
                        <span>Explore Destination</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Explore All Destinations Button */}
        <div className="mt-12 text-center">
          <Link
            href="/holidays"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-600 to-emerald-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/30 transition-all hover:scale-105"
          >
            <span>Explore All Destinations</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
