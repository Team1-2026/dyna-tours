/**
 * Resolve the banner image path for a holiday category slug, link, or theme name
 * so Home theme cards and `/holidays/[category]` pages share the same visuals.
 */
export function getHolidayCategoryBanner(categoryOrLink?: string | null): string {
  const cat = (categoryOrLink || '').toLowerCase();
  if (cat.includes('kerala')) return '/images/dream_domestic_bg.jpg';
  if (cat.includes('domestic')) return '/images/dream_domestic_bg.jpg';
  if (cat.includes('international')) return '/images/paris_france.png';
  if (cat.includes('honeymoon')) return '/images/maldives.png';
  if (cat.includes('luxury')) return '/images/amalfi_coast.png';
  if (cat.includes('excursion') || cat.includes('day')) return '/images/swiss_alps.png';
  if (cat.includes('family')) return '/images/serengeti_safari.png';
  if (cat.includes('culture') || cat.includes('heritage')) return '/images/kyoto_japan.png';
  if (cat.includes('adventure') || cat.includes('wildlife')) return '/images/serengeti_safari.png';
  return '/images/holidays_banner.jpg';
}
