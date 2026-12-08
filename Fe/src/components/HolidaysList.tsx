'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import styles from '@/app/holidays/holidays.module.css';
import { getPackages } from '@/lib/api';
import TourCard from '@/components/TourCard';
import DestinationAutocomplete from '@/components/DestinationAutocomplete';

const HOLIDAY_CATEGORIES = [
  'All Packages',
  'Domestic Tour Packages',
  'International Tour Packages',
  'Kerala Tour Packages',
  'Honeymoon Tour Packages',
  'Day Excursions',
  'Luxury Tour Packages'
];

interface HolidaysListProps {
  initialCategory?: string;
}

export default function HolidaysList({ initialCategory }: HolidaysListProps) {
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    getPackages()
      .then((data) => {
        if (isMounted) setTours(data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const searchParams = useSearchParams();
  
  // State variables for filters
  const [activeTab, setActiveTab] = useState(initialCategory || 'All Packages');
  const [searchDest, setSearchDest] = useState('');
  const [selectedTheme, setSelectedTheme] = useState('');
  const [selectedDuration, setSelectedDuration] = useState('');
  const [selectedBudget, setSelectedBudget] = useState('');

  // Initialize filters from URL parameters if no initial category is forced
  useEffect(() => {
    const urlDest = searchParams?.get('destination') || searchParams?.get('search') || '';
    const urlCategory = searchParams?.get('category') || searchParams?.get('theme') || '';
    const urlDuration = searchParams?.get('duration') || '';

    if (urlDest) setSearchDest(urlDest);
    if (urlCategory) setSelectedTheme(urlCategory);
    if (urlDuration) setSelectedDuration(urlDuration);

    if (initialCategory) setActiveTab(initialCategory);
  }, [searchParams, initialCategory]);

  // Handle clearing all filters
  const handleClearFilters = () => {
    setSearchDest('');
    setSelectedTheme('');
    setSelectedDuration('');
    setSelectedBudget('');
    if (!initialCategory) {
      setActiveTab('All Packages');
    }
  };

  // Filtering Logic
  const filteredTours = tours.filter((tour) => {
    // 1. Tab Filter
    if (activeTab !== 'All Packages') {
      if (!tour.holidayCategory?.includes(activeTab)) {
        return false;
      }
    }

    // 2. Destination / Title Search
    if (searchDest) {
      const q = searchDest.toLowerCase().trim();
      const matchDest =
        tour.destination?.toLowerCase().includes(q) ||
        tour.title?.toLowerCase().includes(q) ||
        tour.category?.toLowerCase().includes(q) ||
        tour.description?.toLowerCase().includes(q) ||
        (Array.isArray(tour.holidayCategory) && tour.holidayCategory.some((cat: string) => cat.toLowerCase().includes(q))) ||
        (Array.isArray(tour.highlights) && tour.highlights.some((h: string) => typeof h === 'string' && h.toLowerCase().includes(q))) ||
        (Array.isArray(tour.routeOverview) && tour.routeOverview.some((r: any) => r.destination?.toLowerCase().includes(q)));
      if (!matchDest) return false;
    }

    // 3. Theme / Category Filter
    if (selectedTheme && selectedTheme !== 'All Themes' && selectedTheme !== 'All') {
      const cleanTheme = selectedTheme.toLowerCase().replace(/package|resort|& trekking/g, '').trim();
      const matchTheme =
        tour.category?.toLowerCase().includes(cleanTheme) ||
        tour.holidayCategory?.some((c: string) => c.toLowerCase().includes(cleanTheme)) ||
        tour.title?.toLowerCase().includes(cleanTheme) ||
        tour.description?.toLowerCase().includes(cleanTheme);
      if (!matchTheme) return false;
    }

    // 4. Budget Filter
    if (selectedBudget) {
      const maxBudget = parseInt(selectedBudget, 10);
      if (tour.price > maxBudget) return false;
    }

    // 5. Duration Filter
    if (selectedDuration) {
      const days = tour.durationDays || 0;
      if (selectedDuration === '1-3' && (days < 1 || days > 3)) return false;
      if (selectedDuration === '4-7' && (days < 4 || days > 7)) return false;
      if (selectedDuration === '8-12' && (days < 8 || days > 12)) return false;
      if (selectedDuration === '13+' && days < 13) return false;
      if (selectedDuration === 'short' && days > 5) return false; 
      if (selectedDuration === 'long' && days <= 5) return false; 
    }

    return true;
  });

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* Horizontal Filter Bar */}
      <div className={styles.filterBar}>
        <div className={styles.filterInputs}>
          <div className={styles.filterGroup}>
            <label>Destination</label>
            <DestinationAutocomplete 
              placeholder="Where to?" 
              value={searchDest} 
              onChange={setSearchDest}
              className={styles.filterInput}
            />
          </div>
          <div className={styles.filterGroup}>
            <label>Theme</label>
            <select 
              value={selectedTheme} 
              onChange={(e) => setSelectedTheme(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">Any Theme</option>
              <option value="Adventure">Adventure</option>
              <option value="Culture">Culture</option>
              <option value="Leisure">Leisure</option>
              <option value="Nature">Nature</option>
              <option value="History">History</option>
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label>Duration</label>
            <select 
              value={selectedDuration} 
              onChange={(e) => setSelectedDuration(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">Any Duration</option>
              <option value="short">1 - 5 Days</option>
              <option value="long">6+ Days</option>
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label>Budget</label>
            <select 
              value={selectedBudget} 
              onChange={(e) => setSelectedBudget(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">Any Budget</option>
              <option value="1500">Under ₹1,500</option>
              <option value="2000">Under ₹2,000</option>
              <option value="5000">Under ₹5,000</option>
              <option value="30000">Under ₹30,000</option>
            </select>
          </div>
        </div>
        <div className={styles.filterActions}>
          <button className="btn btn-outline" onClick={handleClearFilters}>Reset</button>
        </div>
      </div>

      {/* Introduction Content */}
      <section className={styles.introSection}>
        <h2 className={styles.introHeading}>
          {activeTab === 'Honeymoon Tour Packages' ? (
            <>
              Popular Honeymoon <span className={styles.introHeadingHighlight}>Tour Packages</span>
            </>
          ) : activeTab === 'All Packages' ? (
            <>
              Popular <span className={styles.introHeadingHighlight}>Holiday Packages</span>
            </>
          ) : activeTab.includes('Tour Packages') ? (
            <>
              Popular {activeTab.replace(' Tour Packages', '')} <span className={styles.introHeadingHighlight}>Tour Packages</span>
            </>
          ) : (
            <>
              Popular <span className={styles.introHeadingHighlight}>{activeTab}</span>
            </>
          )}
        </h2>
        <p className={styles.introText}>
          Explore our handpicked holiday packages covering the most loved destinations. Whether you&apos;re planning a family vacation, honeymoon, adventure trip, or cultural getaway, find the perfect package for your next journey. Our experts have curated the best itineraries to ensure you have a memorable and hassle-free travel experience.
        </p>
      </section>

      {/* Category Tabs */}
      <div className={styles.categoryTabs}>
        {HOLIDAY_CATEGORIES.map(tab => (
          <button 
            key={tab} 
            className={`${styles.tabBtn} ${activeTab === tab ? styles.activeTab : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Results Meta */}
      <div className={styles.resultsMeta}>
        <span className={styles.resultsCount}>
          {loading ? 'Loading packages...' : <>Found <strong>{filteredTours.length}</strong> packages</>}
        </span>
      </div>

      {/* Listing Grid */}
      {loading ? (
        <div className={styles.grid}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              style={{
                height: '380px',
                borderRadius: '1rem',
                background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
              }}
            />
          ))}
        </div>
      ) : filteredTours.length > 0 ? (
        <div className={styles.grid}>
          {filteredTours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      ) : (
        <div className={styles.noResults}>
          <h3 className={styles.noResultsTitle}>No Tour Packages Found</h3>
          <p className={styles.noResultsText}>
            We couldn&apos;t find any packages matching your filters. Try adjusting your search.
          </p>
          <button className="btn btn-primary" onClick={handleClearFilters}>
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
