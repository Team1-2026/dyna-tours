'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  api,
  getPackages,
  homePageApi,
  Hotel,
  Destination,
} from '@/lib/api';

import {
  defaultHeroSlides,
  defaultOffers,
  defaultThemes,
  defaultVisaCountries,
  defaultStats,
  defaultBlogs,
  defaultTestimonials,
  HeroSlide,
  ExclusiveOffer,
  TravelTheme,
  VisaCountryCard,
  StatCounter,
  BlogPost,
  Testimonial,
} from '@/data/homeData';

import { HeroBanner } from '@/components/home/HeroBanner';
import { UniversalSearch } from '@/components/home/UniversalSearch';
import { ExclusiveDeals } from '@/components/home/ExclusiveDeals';
import { TrendingPackages } from '@/components/home/TrendingPackages';
import { emojiToCountryCode, countryNameToCode, getVisaFlagUrl } from '@/components/visa/VisaFlag';

const PopularDestinations = dynamic(() => import('@/components/home/PopularDestinations').then((m) => m.PopularDestinations));
const ThemePackages = dynamic(() => import('@/components/home/ThemePackages').then((m) => m.ThemePackages));
const VisaServicesSection = dynamic(() => import('@/components/home/VisaServicesSection').then((m) => m.VisaServicesSection));
const FeaturedHotelsSection = dynamic(() => import('@/components/home/FeaturedHotelsSection').then((m) => m.FeaturedHotelsSection));
const AboutSection = dynamic(() => import('@/components/home/AboutSection').then((m) => m.AboutSection));
const LatestBlogs = dynamic(() => import('@/components/home/LatestBlogs').then((m) => m.LatestBlogs));
const TestimonialsSection = dynamic(() => import('@/components/home/TestimonialsSection').then((m) => m.TestimonialsSection));
const FinalCTA = dynamic(() => import('@/components/home/FinalCTA').then((m) => m.FinalCTA));

export function formatVisaCards(visaData: any[]): VisaCountryCard[] {
  return visaData.map((v: any) => {
    const countryLabel = v.country || v.name || '';
    const explicitCode = v.code && v.code !== 'GL' ? String(v.code).trim() : '';
    const resolvedCode = (
      explicitCode ||
      emojiToCountryCode(v.flag) ||
      countryNameToCode(countryLabel) ||
      countryNameToCode(v.id) ||
      'UN'
    ).toUpperCase();
    const resolvedFlagUrl =
      v.flag_url ||
      v.flagUrl ||
      getVisaFlagUrl(v.flag || (resolvedCode !== 'UN' ? resolvedCode : undefined), countryLabel || v.id);

    return {
      id: String(v.id || countryLabel),
      country: countryLabel,
      code: resolvedCode,
      flag: v.flag,
      flagUrl: resolvedFlagUrl,
      visaType: v.visa_type || v.visaType || (v.type === 'e-visa' ? 'e-Visa' : 'Tourist Visa'),
      processingTime: v.processing_time || v.processingTime || '3-5 Days',
      startingPrice: v.price ? `₹${v.price}` : '',
      showPrice: v.show_price !== undefined ? Boolean(v.show_price) : true,
      popular: Boolean(v.popular),
      urlSlug: v.url_slug || undefined,
    };
  });
}

export interface HomeClientInitialData {
  heroSlides?: HeroSlide[];
  offers?: ExclusiveOffer[];
  packages?: any[];
  destinations?: Destination[];
  themes?: TravelTheme[];
  visaCountries?: VisaCountryCard[];
  featuredHotels?: Hotel[];
  stats?: StatCounter[];
  blogs?: BlogPost[];
  testimonials?: Testimonial[];
  aboutData?: any;
  ctaData?: any;
  hasServerData?: boolean;
}

function setStateIfChanged<T>(
  setter: React.Dispatch<React.SetStateAction<T>>,
  nextValue: T
) {
  const nextSerialized = JSON.stringify(nextValue);
  setter((prev) => (JSON.stringify(prev) === nextSerialized ? prev : nextValue));
}

export default function HomeClient({ initialData }: { initialData?: HomeClientInitialData }) {
  const hasServerData = Boolean(initialData?.hasServerData);

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(initialData?.heroSlides?.length ? initialData.heroSlides : defaultHeroSlides);
  const [offers, setOffers] = useState<ExclusiveOffer[]>(initialData?.offers?.length ? initialData.offers : defaultOffers);
  const [packages, setPackages] = useState<any[]>(initialData?.packages ?? []);
  const [destinations, setDestinations] = useState<Destination[]>(initialData?.destinations ?? []);
  const [themes, setThemes] = useState<TravelTheme[]>(initialData?.themes?.length ? initialData.themes : defaultThemes);
  const [visaCountries, setVisaCountries] = useState<VisaCountryCard[]>(initialData?.visaCountries?.length ? initialData.visaCountries : defaultVisaCountries);
  const [featuredHotels, setFeaturedHotels] = useState<Hotel[]>(initialData?.featuredHotels ?? []);
  const [stats, setStats] = useState<StatCounter[]>(initialData?.stats?.length ? initialData.stats : defaultStats);
  const [blogs, setBlogs] = useState<BlogPost[]>(initialData?.blogs?.length ? initialData.blogs : defaultBlogs);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialData?.testimonials?.length ? initialData.testimonials : defaultTestimonials);
  const [aboutData, setAboutData] = useState<any>(initialData?.aboutData ?? null);
  const [ctaData, setCtaData] = useState<any>(initialData?.ctaData ?? null);

  const [loading, setLoading] = useState(!hasServerData);

  useEffect(() => {
    let isMounted = true;

    async function loadHomeContent() {
      try {
        const [packagesData, destData, hotelData, visaData, homeCms] = await Promise.all([
          getPackages().catch(() => []),
          api.getDestinations().catch(() => []),
          api.getHotels({ featured: true }).catch(() => []),
          api.getVisas().catch(() => []),
          homePageApi.getHomePageData().catch(() => null),
        ]);

        if (!isMounted) return;

        if (packagesData && packagesData.length > 0) {
          setStateIfChanged(setPackages, packagesData);
        } else if (Array.isArray(packagesData)) {
          setStateIfChanged(setPackages, [] as any[]);
        }

        if (destData && destData.length > 0) {
          setStateIfChanged(setDestinations, destData);
        }

        if (hotelData && hotelData.length > 0) {
          setStateIfChanged(setFeaturedHotels, hotelData);
        } else {
          const allHotelData = await api.getHotels().catch(() => []);
          if (isMounted && allHotelData && allHotelData.length > 0) {
            setStateIfChanged(setFeaturedHotels, allHotelData);
          } else if (isMounted && Array.isArray(allHotelData)) {
            setStateIfChanged(setFeaturedHotels, [] as Hotel[]);
          }
        }

        if (visaData && visaData.length > 0) {
          setStateIfChanged(setVisaCountries, formatVisaCards(visaData));
        }

        if (homeCms) {
          if (homeCms.hero_slides) setStateIfChanged(setHeroSlides, homeCms.hero_slides);
          if (homeCms.offers) setStateIfChanged(setOffers, homeCms.offers);
          if (homeCms.themes) setStateIfChanged(setThemes, homeCms.themes);
          if (homeCms.stats) setStateIfChanged(setStats, homeCms.stats);
          if (homeCms.blogs) setStateIfChanged(setBlogs, homeCms.blogs);
          if (homeCms.testimonials) setStateIfChanged(setTestimonials, homeCms.testimonials);
          if (homeCms.about) setStateIfChanged(setAboutData, homeCms.about);
          if (homeCms.cta) setStateIfChanged(setCtaData, homeCms.cta);
        }
      } catch (error) {
        console.warn('Using default luxury home datasets:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadHomeContent();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="bg-neutral-950 text-white min-h-screen selection:bg-red-500 selection:text-white">
      {/* 1. Hero Banner */}
      <HeroBanner slides={heroSlides} />

      {/* 2. Universal Travel Search Widget */}
      <UniversalSearch />

      {/* 3. Exclusive Deals & Offers Carousel */}
      <ExclusiveDeals offers={offers} />

      {/* 4. Trending Holiday Packages */}
      <TrendingPackages
        packages={packages}
        adminDescription={aboutData?.trending_description}
      />

      {/* 5. Popular Destinations */}
      <PopularDestinations
        destinations={destinations}
        adminDescription={aboutData?.destinations_description}
        isLoading={loading}
      />

      {/* 6. Theme Packages Grid */}
      <ThemePackages
        themes={themes}
        adminDescription={aboutData?.themes_description}
      />

      {/* 7. Express Visa Services */}
      <VisaServicesSection
        countries={visaCountries}
        adminDescription={aboutData?.visa_description}
      />

      {/* 8. Featured Luxury Hotels */}
      <FeaturedHotelsSection hotels={featuredHotels} />

      {/* 9. About Dyna Tours India & Counter Stats */}
      <AboutSection
        stats={stats}
        title={aboutData?.title}
        subtitle={aboutData?.subtitle}
        description1={aboutData?.description1}
        description2={aboutData?.description2}
        videoThumbnail={aboutData?.video_thumbnail}
        youtubeUrl={aboutData?.youtube_url}
        yearsExperience={aboutData?.years_experience}
      />

      {/* 10. Visit Our Blog CTA Banner */}
      <LatestBlogs blogs={blogs} />

      {/* 11. Testimonials Slider */}
      <TestimonialsSection testimonials={testimonials} />

      {/* 12. Final Call To Action Banner */}
      <FinalCTA
        heading={ctaData?.heading}
        description={ctaData?.description}
        bgImage={ctaData?.bg_image}
        whatsappNumber={ctaData?.whatsapp_number}
      />
    </div>
  );
}
