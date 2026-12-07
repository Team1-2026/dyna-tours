'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { 
  api, 
  getPackages, 
  homePageApi, 
  Hotel, 
  Destination 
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

export default function Home() {
  // State for dynamic CMS & API data
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(defaultHeroSlides);
  const [offers, setOffers] = useState<ExclusiveOffer[]>(defaultOffers);
  const [packages, setPackages] = useState<any[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [themes, setThemes] = useState<TravelTheme[]>(defaultThemes);
  const [visaCountries, setVisaCountries] = useState<VisaCountryCard[]>(defaultVisaCountries);
  const [featuredHotels, setFeaturedHotels] = useState<Hotel[]>([]);
  const [stats, setStats] = useState<StatCounter[]>(defaultStats);
  const [blogs, setBlogs] = useState<BlogPost[]>(defaultBlogs);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(defaultTestimonials);
  const [aboutData, setAboutData] = useState<any>(null);
  const [ctaData, setCtaData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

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
          setPackages(packagesData);
        }

        if (destData && destData.length > 0) {
          setDestinations(destData);
        }

        if (hotelData && hotelData.length > 0) {
          setFeaturedHotels(hotelData);
        } else {
          const allHotelData = await api.getHotels().catch(() => []);
          if (isMounted && allHotelData && allHotelData.length > 0) {
            setFeaturedHotels(allHotelData);
          }
        }

        if (visaData && visaData.length > 0) {
          const formattedVisas: VisaCountryCard[] = visaData.map((v: any) => {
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
          setVisaCountries(formattedVisas);
        }

        if (homeCms) {
          if (homeCms.hero_slides) setHeroSlides(homeCms.hero_slides);
          if (homeCms.offers) setOffers(homeCms.offers);
          if (homeCms.themes) setThemes(homeCms.themes);
          if (homeCms.stats) setStats(homeCms.stats);
          if (homeCms.blogs) setBlogs(homeCms.blogs);
          if (homeCms.testimonials) setTestimonials(homeCms.testimonials);
          if (homeCms.about) setAboutData(homeCms.about);
          if (homeCms.cta) setCtaData(homeCms.cta);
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
