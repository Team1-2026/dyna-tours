import type { Metadata } from 'next';
import HomeClient, { formatVisaCards, HomeClientInitialData } from '@/components/home/HomeClient';
import { api, getPackages, homePageApi } from '@/lib/api';
import { buildSeoMetadata, fetchPublicJson } from '@/lib/seo';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await fetchPublicJson<any>('/home-page');
  return buildSeoMetadata(pageData, {
    title: 'Dyna Tours | Luxury Tours & Curated Travel Experiences',
    description: 'Embark on unforgettable journeys across the globe with Dyna Tours. We design bespoke and premium travel packages featuring Zermatt, Kyoto, Amalfi Coast, and Serengeti.',
    keywords: ['travel agency', 'luxury tours', 'vacation packages', 'swiss alps tour', 'kyoto temple tour', 'amalfi coast travel', 'serengeti safari'],
    fallbackImage: pageData?.hero_slides?.[0]?.bgImage || '/images/default_banner.png',
  });
}

async function getInitialHomeData(): Promise<HomeClientInitialData> {
  try {
    const [packagesData, destData, hotelData, visaData, homeCms] = await Promise.all([
      getPackages().catch(() => []),
      api.getDestinations().catch(() => []),
      api.getHotels({ featured: true }).catch(() => []),
      api.getVisas().catch(() => []),
      homePageApi.getHomePageData().catch(() => null),
    ]);

    if (!homeCms) {
      return { hasServerData: false };
    }

    const resolvedHotels =
      hotelData && hotelData.length > 0
        ? hotelData
        : await api.getHotels().catch(() => []);

    return {
      heroSlides: homeCms.hero_slides || undefined,
      offers: homeCms.offers || undefined,
      themes: homeCms.themes || undefined,
      stats: homeCms.stats || undefined,
      blogs: homeCms.blogs || undefined,
      testimonials: homeCms.testimonials || undefined,
      aboutData: homeCms.about ?? null,
      ctaData: homeCms.cta ?? null,
      packages: packagesData || [],
      destinations: destData || [],
      featuredHotels: resolvedHotels || [],
      visaCountries: visaData && visaData.length > 0 ? formatVisaCards(visaData) : undefined,
      hasServerData: true,
    };
  } catch {
    return { hasServerData: false };
  }
}

export default async function Home() {
  const initialData = await getInitialHomeData();
  return <HomeClient initialData={initialData} />;
}
