'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import { groupToursApi, GroupTour, GroupTourPage, GroupTourDetails, getImageUrl } from '@/lib/api';
import styles from './group-tours.module.css';
import Pagination from '@/components/Pagination';

const parseDetails = (tour: GroupTour | null): GroupTourDetails => {
  if (!tour || !tour.full_details) return {};
  if (typeof tour.full_details === 'object') return tour.full_details as GroupTourDetails;
  try {
    return JSON.parse(tour.full_details);
  } catch (e) {
    return {};
  }
};



import { useSearchParams } from 'next/navigation';
import CountryCodeSelect from '@/components/CountryCodeSelect';
import { isValidPhone, validatePhoneByCountry } from '@/lib/phoneValidation';
import { getTodayDateString } from '@/lib/dateUtils';
import DatePicker from '@/components/DatePicker';

const formatDepartureDate = (dateStr: string) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

function GroupToursContent() {
  const searchParams = useSearchParams();
  const [pageData, setPageData] = useState<GroupTourPage | null>(null);
  const [tours, setTours] = useState<GroupTour[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [destFilter, setDestFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Overview toggle
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);

  // Selected tour for enquiry
  const [selectedTourForEnquiry, setSelectedTourForEnquiry] = useState<GroupTour | null>(null);

  // Enquiry Form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    num_travellers: 2,
    message: '',
    group_tour_id: '',
    preferred_date: '2026-09-15'
  });
  const [countryCode, setCountryCode] = useState('+91');
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  const toursRef = useRef<HTMLDivElement>(null);
  const enquiryFormRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const urlDest = searchParams?.get('destination') || searchParams?.get('search') || '';
    const urlType = searchParams?.get('type') || '';

    if (urlDest) setDestFilter(urlDest);
    if (urlType) setTypeFilter(urlType);
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pData, tData] = await Promise.all([
          groupToursApi.getPage(),
          groupToursApi.getTours({ visible_only: true })
        ]);
        setPageData(pData);
        setTours(Array.isArray(tData) ? tData : []);
      } catch (err) {
        console.error('Failed to load group tours data:', err);
        setTours([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const displayTours = tours;
  const filteredTours = displayTours.filter(t => {
    if (destFilter && !t.destination.toLowerCase().includes(destFilter.toLowerCase())) return false;
    if (typeFilter && t.type !== typeFilter) return false;
    return true;
  });

  const uniqueDestinations = Array.from(
    new Set(
      displayTours
        .map(t => t.destination)
        .flatMap(d => d.includes('•') ? d.split('•').map(s => s.trim()) : d.includes(',') ? d.split(',').map(s => s.trim()) : [d.trim()])
        .filter(Boolean)
    )
  );

  const upcomingTour = tours.find(t => t.is_featured) || (tours.length > 0 ? tours[0] : null);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> | { target: { name: string; value: string } }) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openEnquiryModal = (tour?: GroupTour) => {
    if (tour) {
      setSelectedTourForEnquiry(tour);
      setFormData(prev => ({ ...prev, group_tour_id: String(tour.id) }));
    }
    enquiryFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      alert("Please fill all required fields.");
      return;
    }
    const phoneCheck = validatePhoneByCountry(formData.phone, countryCode);
    if (!phoneCheck.isValid) {
      alert(phoneCheck.message || 'Please enter a valid phone number.');
      return;
    }
    setFormStatus('loading');
    try {
      const tourNameInfo = selectedTourForEnquiry ? `Interested in ${selectedTourForEnquiry.name}` : '';
      const finalMessage = tourNameInfo
        ? (formData.message ? `${tourNameInfo}\n${formData.message}` : tourNameInfo)
        : formData.message;

      await groupToursApi.submitEnquiry({
        ...formData,
        message: finalMessage,
        phone: `${countryCode} ${formData.phone}`,
        group_tour_id: formData.group_tour_id ? Number(formData.group_tour_id) : undefined
      });
      setFormStatus('success');
    } catch (err: any) {
      console.error(err);
      setFormStatus('error');
      alert(err?.message || 'Failed to submit enquiry. Please try again.');
    }
  };

  const getStatusClass = (status: string) => {
    switch(status) {
      case 'Available':
      case 'Booking Open': return styles.statusAvailable;
      case 'Filling Fast': return styles.statusFilling;
      case 'Limited Seats': return styles.statusLimited;
      case 'Sold Out': return styles.statusSoldOut;
      default: return styles.statusAvailable;
    }
  };

  const defaultBanner = '/images/group_tours_banner.jpg';
  const defaultOverviewImage = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1000';

  return (
    <div className={styles.pageContainer}>
      
      {/* 1. Hero Section */}
      <section 
        className={`${styles.hero} responsive-hero-banner`} 
        style={{ backgroundImage: `url('${getImageUrl((!pageData?.banner_image || pageData.banner_image.includes('unsplash.com')) ? defaultBanner : pageData.banner_image)}')` }}
      >
        <img
          src={getImageUrl((!pageData?.banner_image || pageData.banner_image.includes('unsplash.com')) ? defaultBanner : pageData.banner_image)}
          alt="Group Tours"
          className="mobile-hero-banner-img"
        />
        <div className={`${styles.heroOverlay} responsive-hero-overlay`} />
        <div className={`${styles.heroContent} responsive-hero-content has-overlap-below`}>
          <h1 className={styles.heroTitle}>
            Group Tours
          </h1>
          <p className={styles.heroTagline}>{pageData?.tagline || 'Travel together. Experience more. Handpicked group tours to the world’s most amazing destinations.'}</p>
        </div>
      </section>

      {/* 2. Floating Search Bar Overlay */}
      <section className={styles.searchSection}>
        <div className={styles.searchInputGroup}>
          <label>Destination</label>
          <select 
            className={styles.searchSelect} 
            value={destFilter} 
            onChange={e => { setDestFilter(e.target.value); setCurrentPage(1); }}
            disabled={loading}
          >
            <option value="">{loading ? 'Loading destinations...' : 'Where do you want to go?'}</option>
            {uniqueDestinations.map(dest => (
              <option key={dest} value={dest}>{dest}</option>
            ))}
          </select>
        </div>

        <div className={styles.searchInputGroup}>
          <label>Tour Type</label>
          <select 
            className={styles.searchSelect} 
            value={typeFilter} 
            onChange={e => { setTypeFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="">All Types</option>
            <option value="domestic">Domestic</option>
            <option value="international">International</option>
          </select>
        </div>

        <button 
          className={styles.searchBtn} 
          onClick={() => toursRef.current?.scrollIntoView({ behavior: 'smooth' })}
        >
          🔍 Search Tours
        </button>
      </section>

      {/* 3. Split Overview Section */}
      <section className={styles.overviewSection}>
        <div className={styles.overviewImageWrapper}>
          <img 
            src={getImageUrl(pageData?.overview_image || defaultOverviewImage)} 
            alt="The Ultimate Way to Experience Global Adventures" 
            className={styles.overviewImage} 
          />
        </div>
        <div className={styles.overviewContent}>
          <span className={styles.sectionSubtitle}>TRAVEL TOGETHER</span>
          <h2 className={styles.overviewHeading}>{pageData?.overview_heading || 'The Ultimate Way to Experience Global Adventures'}</h2>
          
          <div className={styles.overviewText}>
            {pageData?.overview_description ? (
              <div 
                className={!isOverviewExpanded ? styles.overviewDescriptionClamped : undefined}
                dangerouslySetInnerHTML={{ __html: pageData.overview_description }} 
              />
            ) : (
              <>
                <p>
                  Group Tours transform how you experience the world, bringing together like-minded travelers for journeys filled with convenience, connection, and carefully curated experiences.
                </p>
                {isOverviewExpanded && (
                  <>
                    <p>
                      Our specialized Group Tour Packages accommodate diverse interests, perfect whether you're setting out with family, friends, or colleagues.
                    </p>
                    <p>
                      Well-planned itineraries and supervised tours at their core, these adventures celebrate togetherness while creating lasting memories.
                    </p>
                  </>
                )}
              </>
            )}
          </div>
          
          <button 
            className={styles.readMoreBtn} 
            onClick={() => setIsOverviewExpanded(!isOverviewExpanded)}
          >
            {isOverviewExpanded ? 'Read Less ▲' : 'Read More ▼'}
          </button>
        </div>
      </section>

      {/* 4. Tour Packages Grid Section */}
      <section className={styles.packagesSection} id="tours" ref={toursRef}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className={styles.sectionSubtitle}>EXPLORE TOGETHER</span>
          <h2 className={styles.sectionTitle}>Tour Packages</h2>
          <p className={styles.sectionDescription}>
            Discover expertly crafted group tours that bring together must-see landmarks, cultural highlights, and shared experiences – perfectly designed for travellers who love exploring together.
          </p>
        </div>

        <div className={styles.packagesGrid}>
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`${styles.tourCard} ${styles.skeletonCard}`}>
                <div className={styles.skeletonImage} />
                <div className={styles.tourCardContent}>
                  <div className={styles.skeletonTitle} />
                  <div className={styles.skeletonMeta} />
                  <div className={styles.skeletonPrice} />
                  <div className={styles.skeletonActions} />
                </div>
              </div>
            ))
          ) : filteredTours.length > 0 ? (
            filteredTours
              .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
              .map(tour => {
                const det = parseDetails(tour);
                const isShowPrice = det.show_price !== false;

                return (
                  <div key={tour.id} className={styles.tourCard}>
                    <div 
                      className={styles.tourCardImage} 
                      style={{ backgroundImage: `url('${getImageUrl(tour.image || defaultBanner)}')` }}
                    >
                      <span className={`${styles.statusBadge} ${getStatusClass(tour.status)}`}>
                        {tour.status}
                      </span>
                    </div>
                    <div className={styles.tourCardContent}>
                      <h3 className={styles.tourTitle}>{tour.name}</h3>
                      <div className={styles.tourMeta}>
                        <span className={styles.tourMetaItem}>⏱️ {tour.duration}</span>
                        {tour.departure_date && (
                          <span className={styles.tourMetaItem} suppressHydrationWarning>📅 {formatDepartureDate(tour.departure_date)}</span>
                        )}
                      </div>
                      <div className={styles.tourPriceRow}>
                        <span className={styles.priceLabel}>{isShowPrice ? 'From' : 'Price'}</span>
                        {isShowPrice ? (
                          <span className={styles.priceValue}>₹{Number(tour.starting_price).toLocaleString('en-IN')}/-</span>
                        ) : (
                          <span className={styles.priceValue} style={{ fontSize: '1.05rem', color: '#2563eb' }}>On Request</span>
                        )}
                      </div>
                    
                      <div className={styles.cardActionsRow}>
                        <Link href={`/group-tours/${tour.url_slug || tour.id}`} className={styles.btnViewDetails}>
                          View Details
                        </Link>
                        <button className={styles.btnEnquireNow} onClick={() => openEnquiryModal(tour)}>
                          Enquire Now
                        </button>
                        <a 
                          href={`https://wa.me/919746470555?text=Hi,%20I'm%20interested%20in%20${encodeURIComponent(tour.name)}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={styles.btnWhatsappIcon}
                          title="Chat on WhatsApp"
                          aria-label="Chat on WhatsApp"
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                          </svg>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })
          ) : (
            <div className={styles.noToursState}>
              <div className={styles.noToursIcon}>✈️</div>
              <h3 className={styles.noToursTitle}>No Group Tours Found</h3>
              <p className={styles.noToursText}>
                {destFilter || typeFilter
                  ? 'No packages match your chosen filters. Try clearing the filters to view all available tours.'
                  : 'Currently there are no active group tours. Check back soon or contact us to plan a private group tour.'}
              </p>
              {(destFilter || typeFilter) && (
                <button
                  className={styles.resetFilterBtn}
                  onClick={() => {
                    setDestFilter('');
                    setTypeFilter('');
                    setCurrentPage(1);
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>

        {!loading && filteredTours.length > ITEMS_PER_PAGE && (
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(filteredTours.length / ITEMS_PER_PAGE)}
            onPageChange={setCurrentPage}
            totalItems={filteredTours.length}
            itemsPerPage={ITEMS_PER_PAGE}
          />
        )}
      </section>

      {/* 5. Upcoming Group Departures Banner */}
      {!loading && upcomingTour && (
        <section className={styles.upcomingBannerSection}>
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <span className={styles.upcomingTag}>UPCOMING GROUP DEPARTURES</span>
          </div>
          <div className={styles.upcomingCard}>
            <div 
              className={styles.upcomingCardBg} 
              style={{ backgroundImage: `url('${getImageUrl(upcomingTour.image || defaultBanner)}')` }} 
            />
            <div className={styles.upcomingContent}>
              <div className={styles.upcomingLeft}>
                <div className={styles.upcomingTitleBadge}>
                  {upcomingTour.destination ? upcomingTour.destination.split('•')[0].split(',')[0].trim() : 'Group Tour'}
                </div>
                <h3 className={styles.upcomingHeading}>
                  {upcomingTour.duration ? `${upcomingTour.duration.toUpperCase()} GROUP TOUR` : 'GROUP TOUR'}
                </h3>
                <p className={styles.upcomingSub}>{upcomingTour.name}</p>
                <div className={styles.upcomingFeatures}>
                  <span>🏨 Premium Hotels</span>
                  <span>🍛 Curated Meals</span>
                  <span>👨‍💼 Expert Tour Manager</span>
                  <span>🏞️ All Major Sightseeing</span>
                </div>
              </div>

              <div className={styles.upcomingRight}>
                {upcomingTour.departure_date && (
                  <>
                    <div className={styles.depDateLabel}>DEPARTURE DATE</div>
                    <div className={styles.depDateValue} suppressHydrationWarning>
                      {formatDepartureDate(upcomingTour.departure_date).toUpperCase()}
                    </div>
                  </>
                )}
                <span className={`${styles.statusBadgeUpcoming} ${getStatusClass(upcomingTour.status)}`}>
                  {upcomingTour.status.toUpperCase()}
                </span>
                <div className={styles.priceBlock}>
                  {Number(upcomingTour.starting_price) > 0 ? (
                    <>
                      <span style={{ fontSize: "0.8rem", opacity: 0.8 }}>STARTING FROM</span>
                      <div className={styles.bigPrice}>
                        ₹{Number(upcomingTour.starting_price).toLocaleString("en-IN")}/-
                      </div>
                      <span style={{ fontSize: "0.75rem", opacity: 0.8 }}>PER PERSON</span>
                    </>
                  ) : (
                    <>
                      <span style={{ fontSize: "0.8rem", opacity: 0.8 }}>PRICE</span>
                      <div className={styles.bigPrice} style={{ fontSize: "1.45rem", color: "#60a5fa", margin: "0.35rem 0" }}>
                        On Request
                      </div>
                    </>
                  )}
                </div>
                <Link href={`/group-tours/${upcomingTour.url_slug || upcomingTour.id}`} className={styles.btnUpcomingDetails}>
                  View Details
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Plan Your Next Group Adventure Section & Enquiry Form */}
      <section className={styles.enquirySection} ref={enquiryFormRef}>
        <div className={styles.enquiryGrid}>
          {/* Left Info Column */}
          <div className={styles.enquiryLeftCol}>
            <h2 className={styles.enquiryHeading}>Plan Your Next Group Adventure</h2>
            <p className={styles.enquirySub}>Our travel experts are here to help you choose the perfect group tour.</p>
            
            <ul className={styles.featureList}>
              <li>
                <span className={styles.featureIcon}>🏷️</span>
                <span>Best Group Tour Deals</span>
              </li>
              <li>
                <span className={styles.featureIcon}>👨‍💼</span>
                <span>Expert Travel Assistance</span>
              </li>
              <li>
                <span className={styles.featureIcon}>🛡️</span>
                <span>Safe & Comfortable Travel</span>
              </li>
              <li>
                <span className={styles.featureIcon}>📞</span>
                <span>24/7 Customer Support</span>
              </li>
            </ul>
          </div>

          {/* Right Form Column */}
          <div className={styles.enquiryFormCard}>
            {formStatus === 'success' ? (
              <div className={styles.successBox}>
                ✓ Thank you! We have received your enquiry for {selectedTourForEnquiry?.name || 'Group Tours'}. Our travel expert will get in touch with you shortly.
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Full Name *</label>
                    <input 
                      type="text" 
                      name="name" 
                      placeholder="Enter your full name" 
                      value={formData.name} 
                      onChange={handleFormChange} 
                      className={styles.formInput} 
                      required 
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Mobile Number *</label>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <CountryCodeSelect value={countryCode} onChange={setCountryCode} />
                      <input 
                        type="tel" 
                        name="phone" 
                        placeholder="Enter your mobile number" 
                        value={formData.phone} 
                        onChange={handleFormChange} 
                        className={styles.formInput} 
                        style={{ flex: 1, minWidth: 0 }}
                        required 
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Email Address *</label>
                    <input 
                      type="email" 
                      name="email" 
                      placeholder="Enter your email address" 
                      value={formData.email} 
                      onChange={handleFormChange} 
                      className={styles.formInput} 
                      required 
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Preferred Tour *</label>
                    <select 
                      name="group_tour_id" 
                      value={formData.group_tour_id} 
                      onChange={handleFormChange} 
                      className={styles.formInput}
                    >
                      <option value="">Select a tour</option>
                      {displayTours.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Number of Travellers *</label>
                    <select 
                      name="num_travellers" 
                      value={formData.num_travellers} 
                      onChange={handleFormChange} 
                      className={styles.formInput}
                    >
                      <option value={1}>1 Traveller</option>
                      <option value={2}>2 Travellers</option>
                      <option value={3}>3-5 Travellers</option>
                      <option value={6}>6+ Group</option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Preferred Departure Date *</label>
                    <DatePicker 
                      name="preferred_date" 
                      required
                      value={formData.preferred_date} 
                      onChange={handleFormChange} 
                      align="right"
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label>Message</label>
                  <textarea 
                    name="message" 
                    placeholder="Tell us more about your travel plans..." 
                    value={formData.message} 
                    onChange={handleFormChange} 
                    className={styles.formInput} 
                    rows={3}
                  />
                </div>

                <div className={styles.formButtonsRow}>
                  <button type="submit" className={styles.btnSubmitRed}>
                    Submit Enquiry
                  </button>

                  <a 
                    href="https://wa.me/919746470555?text=Hi,%20I'm%20interested%20in%20Group%20Tours" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={styles.btnWhatsappGreen}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '6px' }}>
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                    </svg>
                    WhatsApp Enquiry
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}

export default function GroupToursPage() {
  return (
    <Suspense fallback={
      <div style={{ padding: '4rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.1rem', fontWeight: 600 }}>
          Loading group tours...
        </p>
      </div>
    }>
      <GroupToursContent />
    </Suspense>
  );
}
