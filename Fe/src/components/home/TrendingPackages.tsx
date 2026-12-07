'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, MapPin, ArrowRight, Heart } from 'lucide-react';
import ResolvedImage from '@/components/ResolvedImage';
import { formatPrice, isPriceEnabled } from '@/lib/api';

export interface PackageItem {
  id: string;
  name?: string;
  title?: string;
  destinationName?: string;
  destination?: string;
  location?: string;
  duration?: string;
  nightsDays?: string;
  duration_days?: number;
  duration_nights?: number;
  citiesCovered?: string;
  cities_covered?: string;
  route_overview?: any[];
  routeOverview?: any[];
  overview?: any;
  price?: number;
  startingPrice?: string | number;
  show_price?: boolean;
  showPrice?: boolean;
  bannerImage?: string;
  image?: string;
  badge?: string;
  offerBadge?: string;
  holidayCategory?: string | string[];
  holiday_category?: string | string[];
  category?: string;
  tour_type?: string;
  slug?: string;
}

interface TrendingPackagesProps {
  packages: PackageItem[];
  adminDescription?: string;
}

export const TrendingPackages: React.FC<TrendingPackagesProps> = ({
  packages,
  adminDescription = 'Explore our handpicked collection of luxury holiday itineraries across top global and Indian destinations.',
}) => {
  const [activeTab, setActiveTab] = useState<string>('All');

  const tabs = ['All', 'Domestic', 'International', 'Kerala', 'Honeymoon', 'Luxury'];

  // Helper to extract clean package title
  const getPackageTitle = (item: PackageItem) => {
    return item.title || item.name || 'Tour Package';
  };

  // Helper to extract clean cities/destinations covered
  const getPackageCities = (item: PackageItem) => {
    if (item.citiesCovered && item.citiesCovered !== 'Multiple Scenic Destinations') {
      return item.citiesCovered;
    }
    if (typeof item.overview === 'object' && item.overview?.destinationsCovered) {
      return item.overview.destinationsCovered;
    }
    if (item.cities_covered) {
      return item.cities_covered;
    }
    if (Array.isArray(item.routeOverview) && item.routeOverview.length > 0) {
      const stops = item.routeOverview.map((r: any) => r.destination).filter(Boolean);
      if (stops.length > 0) return stops.join(', ');
    }
    if (Array.isArray(item.route_overview) && item.route_overview.length > 0) {
      const stops = item.route_overview.map((r: any) => r.destination).filter(Boolean);
      if (stops.length > 0) return stops.join(', ');
    }
    if (item.destinationName && item.destinationName !== 'Exotic Destination') {
      return item.destinationName;
    }
    if (item.destination) {
      return item.destination;
    }
    if (item.location) {
      return item.location;
    }
    return 'Multiple Scenic Destinations';
  };

  // Helper to extract duration string
  const getPackageDuration = (item: PackageItem) => {
    if (item.duration) return item.duration;
    if (item.nightsDays) return item.nightsDays;
    if (item.duration_nights !== undefined && item.duration_days !== undefined) {
      return `${item.duration_nights} Nights / ${item.duration_days} Days`;
    }
    return 'Custom Duration';
  };

  // Helper to check if valid price should be displayed
  const hasValidPrice = (item: PackageItem) => {
    if (!isPriceEnabled(item.show_price) || !isPriceEnabled(item.showPrice)) {
      return false;
    }
    const numPrice = Number(item.startingPrice || item.price || 0);
    return !isNaN(numPrice) && numPrice > 0;
  };

  // Helper to extract categories array
  const getPackageCategories = (item: PackageItem): string[] => {
    const list: string[] = [];
    const collect = (val: any) => {
      if (!val) return;
      if (Array.isArray(val)) {
        val.forEach((v) => collect(v));
      } else if (typeof val === 'string') {
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) {
            parsed.forEach((p) => collect(p));
            return;
          }
        } catch {
          // not json string
        }
        list.push(val.toLowerCase().trim());
      }
    };
    collect(item.holiday_category);
    collect(item.holidayCategory);
    collect(item.category);
    collect(item.tour_type);
    return list;
  };

  // Filter packages by active category
  const filteredPackages = packages.filter((pkg) => {
    if (!pkg) return false;
    if (activeTab === 'All') return true;

    const cats = getPackageCategories(pkg);
    const dest = String(pkg.destination || pkg.destinationName || pkg.location || '').toLowerCase();
    const title = String(pkg.title || pkg.name || '').toLowerCase();

    if (activeTab === 'International') {
      return (
        cats.some((c) => c.includes('international')) ||
        dest.includes('international') ||
        dest.includes('europe') ||
        dest.includes('bali') ||
        dest.includes('maldives') ||
        dest.includes('dubai') ||
        dest.includes('thailand') ||
        dest.includes('singapore') ||
        dest.includes('bhutan') ||
        title.includes('bhutan') ||
        title.includes('international')
      );
    }
    if (activeTab === 'Domestic') {
      return (
        cats.some((c) => c.includes('domestic')) ||
        (!cats.some((c) => c.includes('international')) && (dest.includes('india') || cats.some((c) => c.includes('kerala'))))
      );
    }
    if (activeTab === 'Kerala') {
      return (
        cats.some((c) => c.includes('kerala')) ||
        dest.includes('kerala') ||
        title.includes('kerala')
      );
    }
    if (activeTab === 'Honeymoon') {
      return (
        cats.some((c) => c.includes('honeymoon')) ||
        title.includes('honeymoon') ||
        title.includes('romantic')
      );
    }
    if (activeTab === 'Luxury') {
      return (
        cats.some((c) => c.includes('luxury')) ||
        title.includes('luxury')
      );
    }
    return true;
  });

  const displayList = filteredPackages.slice(0, 6);

  return (
    <section className="bg-slate-50 py-14 sm:py-20 text-slate-900 relative overflow-x-hidden w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="block text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.25em] text-red-600">
            DISCOVER EXTRAORDINARY JOURNEYS
          </span>
          <h2 className="mt-2 text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Trending Holiday Packages
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {adminDescription}
          </p>
        </div>

        {/* Category Tabs */}
        <div className="mt-7 sm:mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 sm:px-5 py-2 text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-300 whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/25'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Package Grid */}
        <AnimatePresence mode="wait">
          {displayList.length > 0 ? (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35 }}
              className="mt-8 sm:mt-10 grid grid-cols-1 gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {displayList.map((item, idx) => {
                const imgUrl = item.bannerImage || item.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
                const packageTitle = getPackageTitle(item);
                const durationText = getPackageDuration(item);
                const locationText = item.destination || item.destinationName || item.location || 'Exotic Destination';
                const citiesText = getPackageCities(item);
                const badgeText = item.offerBadge || item.badge || 'Featured Special';
                const hasPrice = hasValidPrice(item);
                const packageLink = `/tour-packages/${item.slug || item.id}`;

                return (
                  <motion.div
                    key={item.id || idx}
                    whileHover={{ y: -6 }}
                    className="group relative flex w-full min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-md transition-all duration-300 hover:border-red-500/40 hover:shadow-xl hover:shadow-red-600/10"
                  >
                    {/* Image Container */}
                    <div className="relative h-56 sm:h-64 w-full overflow-hidden">
                      <ResolvedImage
                        src={imgUrl}
                        alt={packageTitle}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      
                      {/* Offer Badge */}
                      <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 max-w-[calc(100%-5rem)] rounded-full bg-red-600 px-3 sm:px-3.5 py-1 text-[11px] sm:text-xs font-bold text-white shadow-md leading-tight break-words">
                        {badgeText}
                      </div>

                      {/* Wishlist Button */}
                      <button 
                        type="button"
                        aria-label="Save to Wishlist"
                        className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-red-600 hover:scale-110"
                      >
                        <Heart className="h-4 w-4" />
                      </button>

                      {/* Location Pill */}
                      <div className="absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md px-3 py-1 text-xs font-medium text-amber-300 border border-white/10 max-w-[calc(100%-1.75rem)] sm:max-w-[calc(100%-2rem)]">
                        <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" />
                        <span className="break-words leading-snug">{locationText}</span>
                      </div>
                    </div>

                    {/* Content Container */}
                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-6 text-left">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                          <span className="break-words">{durationText}</span>
                        </div>
                        
                        <h3 className="mt-2 text-base sm:text-xl font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-snug break-words">
                          <Link href={packageLink} className="hover:underline">
                            {packageTitle}
                          </Link>
                        </h3>

                        <p className="mt-2 text-xs sm:text-[13px] text-slate-500 leading-relaxed break-words">
                          <span className="font-semibold text-slate-700">Cities:</span> {citiesText}
                        </p>
                      </div>

                      {/* Price and CTA */}
                      <div className="mt-5 flex items-center justify-between gap-2.5 sm:gap-3 pt-4 border-t border-slate-100">
                        <div className="min-w-0 flex-1">
                          {hasPrice ? (
                            <>
                              <span className="block text-[10px] sm:text-[11px] uppercase font-semibold text-slate-600 tracking-wider">
                                Starting From
                              </span>
                              <div className="text-base sm:text-xl font-extrabold text-slate-900 leading-tight">
                                {formatPrice(item.startingPrice || item.price)}
                                <span className="text-[11px] sm:text-xs font-normal text-slate-500 whitespace-nowrap"> / person</span>
                              </div>
                            </>
                          ) : (
                            <>
                              <span className="block text-[10px] sm:text-[11px] uppercase font-semibold text-slate-600 tracking-wider">
                                Pricing
                              </span>
                              <span className="text-sm sm:text-base font-bold text-slate-700">
                                Price on Request
                              </span>
                            </>
                          )}
                        </div>

                        <Link
                          href={packageLink}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs font-bold text-white shadow-md transition-all duration-300 hover:scale-105 group-hover:from-red-500 group-hover:to-rose-500 whitespace-nowrap"
                        >
                          <span>View Details</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </div>

                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-10 text-center py-10 px-4 rounded-2xl bg-white border border-slate-200"
            >
              <p className="text-base font-semibold text-slate-700">
                No packages currently available under &ldquo;{activeTab}&rdquo;.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Explore our other holiday categories or contact our travel experts for customized itineraries.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('All')}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white hover:bg-red-700 transition"
              >
                View All Packages
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View All Button */}
        <div className="mt-10 sm:mt-12 text-center">
          <Link
            href="/holidays"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 sm:px-8 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-900 shadow-sm transition-all hover:bg-slate-900 hover:text-white hover:scale-105"
          >
            <span>Explore All Holiday Packages</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
