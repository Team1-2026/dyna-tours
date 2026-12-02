'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cruise, api, getImageUrl } from '@/lib/api';
import CountryCodeSelect from '@/components/CountryCodeSelect';
import { validatePhoneByCountry } from '@/lib/phoneValidation';
import { getTodayDateString } from '@/lib/dateUtils';
import DatePicker from '@/components/DatePicker';
import ImageZoomModal from '@/components/ImageZoomModal';
import styles from './cruiseDetail.module.css';

interface Props {
  cruise: Cruise;
  relatedCruises: Cruise[];
}

export default function CruiseDetailClient({ cruise, relatedCruises }: Props) {
  const bannerImage = (!cruise.banner_image || cruise.banner_image.includes('1548574505') || cruise.banner_image.includes('unsplash'))
    ? '/images/cruise_banner.jpg'
    : getImageUrl(cruise.banner_image);

  const [openDay, setOpenDay] = useState<number | null>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomedIndex, setZoomedIndex] = useState(0);

  // Process Gallery Images with fallbacks
  const defaultGallery = [
    '/images/cruise_banner.jpg',
    '/images/cruise_overview.jpg',
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1559599101-f09722fb4948?auto=format&fit=crop&w=800&q=80',
  ];

  const rawGallery: string[] = Array.isArray(cruise.gallery)
    ? cruise.gallery
    : (typeof cruise.gallery === 'string'
      ? (() => { try { const p = JSON.parse(cruise.gallery); return Array.isArray(p) ? p : [cruise.gallery]; } catch { return [cruise.gallery]; } })()
      : []);

  const cleanGallery = rawGallery
    .filter((url: string) => url && typeof url === 'string' && !url.includes('1548574505'))
    .map((url: string) => getImageUrl(url));

  const displayGallery = cleanGallery.length > 0
    ? Array.from(new Set([...cleanGallery, ...defaultGallery])).slice(0, 4)
    : defaultGallery;

  // Enquiry Form State
  const [countryCode, setCountryCode] = useState('+91');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    travel_date: '',
    num_people: 2,
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { target: { name: string; value: string } }) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const phoneCheck = validatePhoneByCountry(formData.phone, countryCode);
    if (!phoneCheck.isValid) {
      alert(phoneCheck.message || 'Please enter a valid phone number.');
      return;
    }
    setSubmitting(true);
    setSuccess(false);

    try {
      await api.submitEnquiry({
        type: 'cruise',
        target_id: cruise.id,
        name: formData.name,
        email: formData.email,
        phone: `${countryCode} ${formData.phone}`,
        travel_date: formData.travel_date,
        num_people: Number(formData.num_people),
        message: `Cruise: ${cruise.name} | Message: ${formData.message}`
      });
      setSuccess(true);
      setFormData({
        name: '',
        phone: '',
        email: '',
        travel_date: '',
        num_people: 2,
        message: ''
      });
    } catch (err) {
      console.error(err);
      alert('Failed to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      {/* 1. Banner */}
      <section
        className={`${styles.heroBanner} responsive-hero-banner`}
        style={{ backgroundImage: `url(${bannerImage})` }}
      >
        <img src={bannerImage} alt={cruise.name} className="mobile-hero-banner-img" />
        <div className={`${styles.heroOverlay} responsive-hero-overlay`} />
        <div className="container responsive-hero-content">
          <div className={styles.heroContent}>
            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>
              <span>›</span>
              <Link href="/cruise">Cruise</Link>
              <span>›</span>
              <span>{cruise.name}</span>
            </div>
            <h1 className={styles.cruiseTitle}>{cruise.name}</h1>
            <div className={styles.metaBadgeRow}>
              <span>📍 {cruise.destination}</span>
              <span>⏳ {cruise.duration}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className={styles.detailLayout}>
          {/* Main Content Area */}
          <div>
            {/* 2. Cruise Overview */}
            <section className={styles.sectionBlock}>
              <h2 className={styles.blockTitle}>Cruise Overview</h2>
              <p className={`${styles.overviewText} adminRichContent`}>
                {cruise.about || cruise.short_description}
              </p>

              {/* Cruise Gallery */}
              <div className={styles.galleryGrid}>
                {displayGallery.map((imgUrl, idx) => (
                  <img
                    key={idx}
                    src={imgUrl}
                    alt={`${cruise.name} gallery ${idx + 1}`}
                    className={styles.galleryThumb}
                    onClick={() => {
                      setZoomedIndex(idx);
                      setIsZoomOpen(true);
                    }}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes('cruise_overview')) {
                        target.src = '/images/cruise_overview.jpg';
                      } else {
                        target.src = '/images/cruise_banner.jpg';
                      }
                    }}
                  />
                ))}
              </div>
            </section>

            {/* 3. Cruise Highlights */}
            {cruise.highlights && cruise.highlights.length > 0 && (
              <section className={styles.sectionBlock}>
                <h2 className={styles.blockTitle}>Cruise Highlights</h2>
                <div className={styles.highlightsGrid}>
                  {cruise.highlights.map((highlight, idx) => (
                    <div key={idx} className={styles.highlightCard}>
                      <span>⚓</span>
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 4. Cruise Itinerary */}
            {cruise.itinerary && cruise.itinerary.length > 0 && (
              <section className={styles.sectionBlock}>
                <h2 className={styles.blockTitle}>Day-wise Cruise Itinerary</h2>
                <div className={styles.itineraryList}>
                  {cruise.itinerary.map((dayItem, idx) => {
                    const rawDay = dayItem.day || idx + 1;
                    const dayNum = String(rawDay).replace(/^day\s*/i, '');
                    const dayLabel = `Day ${dayNum}`;
                    const isTitleRedundant = dayItem.title && (
                      dayItem.title.toLowerCase().trim() === `day ${dayNum}`.toLowerCase() ||
                      dayItem.title.toLowerCase().trim() === `day-${dayNum}`.toLowerCase() ||
                      dayItem.title.toLowerCase().trim() === `day${dayNum}`.toLowerCase()
                    );
                    const cleanTitle = isTitleRedundant 
                      ? '' 
                      : (dayItem.title || '').replace(new RegExp(`^Day\\s*${dayNum}\\s*[:–-]\\s*`, 'i'), '').trim();

                    return (
                      <div key={idx} className={styles.itineraryDay}>
                        <div 
                          className={`${styles.itineraryHeader} ${openDay === idx ? styles.itineraryHeaderActive : ''}`} 
                          onClick={() => setOpenDay(openDay === idx ? null : idx)}
                        >
                          <div className={styles.dayBadgeTitle}>
                            <span className={styles.dayBadge}>{dayLabel}</span>
                            {cleanTitle && <span className={styles.dayTitle}>{cleanTitle}</span>}
                          </div>
                          <svg 
                            className={`${styles.accordionChevron} ${openDay === idx ? styles.chevronRotated : ''}`} 
                            viewBox="0 0 24 24" 
                            width="20" 
                            height="20" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2.5"
                          >
                            <polyline points="6,9 12,15 18,9" />
                          </svg>
                        </div>
                        {openDay === idx && (
                          <div className={styles.itineraryContent}>
                            <p>{dayItem.description}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 5 & 6. Package Includes & Excludes */}
            {((cruise.inclusions && cruise.inclusions.length > 0) || (cruise.exclusions && cruise.exclusions.length > 0)) && (
              <section className={styles.sectionBlock}>
                <div className={styles.incExcGrid}>
                  <div>
                    <h2 className={styles.blockTitle} style={{ color: '#166534' }}>Package Includes</h2>
                    <ul className={styles.checkList}>
                      {(cruise.inclusions || []).map((inc, idx) => (
                        <li key={idx} className={styles.checkItem}>
                          <span className={styles.checkIcon}>✓</span>
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h2 className={styles.blockTitle} style={{ color: '#991b1b' }}>Package Excludes</h2>
                    <ul className={styles.checkList}>
                      {(cruise.exclusions || []).map((exc, idx) => (
                        <li key={idx} className={styles.checkItem}>
                          <span className={styles.crossIcon}>✕</span>
                          <span>{exc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {/* 8. Need to Know */}
            {cruise.need_to_know && cruise.need_to_know.length > 0 && (
              <section className={styles.sectionBlock}>
                <h2 className={styles.blockTitle}>Need to Know</h2>
                <ul className={styles.checkList}>
                  {cruise.need_to_know.map((info, idx) => (
                    <li key={idx} className={styles.checkItem}>
                      <span>ℹ️</span>
                      <span>{info}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 10. Customer Reviews */}
            {cruise.reviews && cruise.reviews.length > 0 && (
              <section className={styles.sectionBlock}>
                <h2 className={styles.blockTitle}>Customer Reviews</h2>
                {cruise.reviews.map((rev, idx) => (
                  <div key={idx} style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong style={{ color: '#0f172a' }}>{rev.name}</strong>
                      <span style={{ color: '#f59e0b' }}>{'★'.repeat(rev.rating)}</span>
                    </div>
                    <p style={{ color: '#475569', fontSize: '0.95rem' }}>"{rev.comment}"</p>
                  </div>
                ))}
              </section>
            )}

            {/* 11. Cruise FAQs */}
            {cruise.faqs && cruise.faqs.length > 0 && (
              <section className={styles.sectionBlock}>
                <h2 className={styles.blockTitle}>Frequently Asked Questions</h2>
                {cruise.faqs.map((faq, idx) => (
                  <div key={idx} className={styles.faqItem}>
                    <div className={styles.faqQuestion} onClick={() => setOpenFaq(openFaq === idx ? null : idx)}>
                      <span>{faq.question}</span>
                      <span>{openFaq === idx ? '−' : '+'}</span>
                    </div>
                    {openFaq === idx && (
                      <div className={styles.faqAnswer}>
                        <p>{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </section>
            )}

            {/* 9. Related Cruise Packages */}
            {relatedCruises.length > 0 && (
              <section className={styles.sectionBlock}>
                <h2 className={styles.blockTitle}>Related Cruise Packages</h2>
                <div className={styles.relatedGrid}>
                  {relatedCruises.map((rel) => (
                    <div key={rel.id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                      <img
                        src={rel.banner_image && !rel.banner_image.includes('1548574505') && !rel.banner_image.includes('unsplash')
                          ? getImageUrl(rel.banner_image)
                          : '/images/cruise_banner.jpg'}
                        alt={rel.name}
                        style={{ width: '100%', height: '120px', objectFit: 'cover' }}
                      />
                      <div style={{ padding: '1rem' }}>
                        <h4 style={{ fontSize: '0.95rem', color: '#0f172a', marginBottom: '0.25rem' }}>{rel.name}</h4>
                        <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', marginBottom: '0.75rem' }}>{rel.duration}</span>
                        <Link href={`/cruise/${rel.url_slug || rel.id}`} className="btn btn-secondary btn-sm" style={{ width: '100%', textAlign: 'center' }}>
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* 12. Sticky Enquiry Form (Desktop) */}
          <div>
            <div className={styles.stickySidebar}>
              <div className={styles.sidebarCard}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                  Book This Cruise
                </h3>
                {cruise.show_price && cruise.price ? (
                  <div className={styles.sidebarPrice}>
                    ₹{Number(cruise.price).toLocaleString('en-IN')} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#64748b' }}>/ person</span>
                  </div>
                ) : (
                  <div className={styles.sidebarPrice} style={{ fontSize: '1.25rem' }}>
                    Price on Request
                  </div>
                )}

                {success && (
                  <div style={{ padding: '0.75rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                    ✓ Request sent! Our specialist will reach out soon.
                  </div>
                )}

                <form onSubmit={handleFormSubmit}>
                  <div className="formGroup" style={{ marginBottom: '0.85rem' }}>
                    <label htmlFor="name" style={{ fontSize: '0.85rem' }}>Full Name *</label>
                    <input type="text" id="name" name="name" required value={formData.name} onChange={handleInputChange} placeholder="John Doe" style={{ padding: '0.6rem' }} />
                  </div>

                  <div className="formGroup" style={{ marginBottom: '0.85rem' }}>
                    <label htmlFor="phone" style={{ fontSize: '0.85rem' }}>Phone Number *</label>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <CountryCodeSelect value={countryCode} onChange={setCountryCode} style={{ padding: '0.6rem 0.35rem' }} />
                      <input type="tel" id="phone" name="phone" required value={formData.phone} onChange={handleInputChange} placeholder="9876543210" style={{ padding: '0.6rem', flex: 1, minWidth: 0 }} />
                    </div>
                  </div>

                  <div className="formGroup" style={{ marginBottom: '0.85rem' }}>
                    <label htmlFor="email" style={{ fontSize: '0.85rem' }}>Email Address *</label>
                    <input type="email" id="email" name="email" required value={formData.email} onChange={handleInputChange} placeholder="john@example.com" style={{ padding: '0.6rem' }} />
                  </div>

                  <div className="formGroup" style={{ marginBottom: '0.85rem' }}>
                    <label htmlFor="travel_date" style={{ fontSize: '0.85rem' }}>Travel Date</label>
                    <DatePicker id="travel_date" name="travel_date" value={formData.travel_date} onChange={handleInputChange} />
                  </div>

                  <div className="formGroup" style={{ marginBottom: '0.85rem' }}>
                    <label htmlFor="num_people" style={{ fontSize: '0.85rem' }}>Number of Travellers</label>
                    <input type="number" id="num_people" name="num_people" min="1" value={formData.num_people} onChange={handleInputChange} style={{ padding: '0.6rem' }} />
                  </div>

                  <div className="formGroup" style={{ marginBottom: '1.25rem' }}>
                    <label htmlFor="message" style={{ fontSize: '0.85rem' }}>Message</label>
                    <textarea id="message" name="message" rows={3} value={formData.message} onChange={handleInputChange} placeholder="Questions or cabin preference..." style={{ padding: '0.6rem' }} />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Enquire Now'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ImageZoomModal
        isOpen={isZoomOpen}
        onClose={() => setIsZoomOpen(false)}
        images={displayGallery}
        initialIndex={zoomedIndex}
      />
    </div>
  );
}
