'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cruise, CruisePageData, api, getImageUrl } from '@/lib/api';
import CountryCodeSelect from '@/components/CountryCodeSelect';
import { validatePhoneByCountry } from '@/lib/phoneValidation';
import { getTodayDateString } from '@/lib/dateUtils';
import DatePicker from '@/components/DatePicker';
import styles from './cruise.module.css';

interface Props {
  initialPageData: CruisePageData;
  initialCruises: Cruise[];
}

export default function CruisePageClient({ initialPageData, initialCruises }: Props) {
  const [pageData] = useState<CruisePageData>(initialPageData);
  const [cruises] = useState<Cruise[]>(initialCruises);

  // Fallback for broken/missing banner image
  const bannerImage = (!pageData.banner_image || pageData.banner_image.includes('1548574505') || pageData.banner_image.includes('unsplash'))
    ? '/images/cruise_banner.jpg'
    : getImageUrl(pageData.banner_image);

  // Enquiry Form State
  const [countryCode, setCountryCode] = useState('+91');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    destination: '',
    travel_date: '',
    num_people: 2,
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | { target: { name: string; value: string } }) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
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
        target_id: 'general-cruise-enquiry',
        name: formData.name,
        email: formData.email,
        phone: `${countryCode} ${formData.phone}`,
        travel_date: formData.travel_date,
        num_people: Number(formData.num_people),
        message: `Preferred Destination: ${formData.destination || 'Not Specified'} | Message: ${formData.message}`
      });
      setSuccess(true);
      setFormData({
        name: '',
        phone: '',
        email: '',
        destination: '',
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
      {/* 1. Hero Banner */}
      <section
        className={`${styles.heroBanner} responsive-hero-banner`}
        style={{ backgroundImage: `url(${bannerImage})` }}
      >
        <img src={bannerImage} alt="Cruise Holidays" className="mobile-hero-banner-img" />
        <div className={`${styles.heroOverlay} responsive-hero-overlay`} />
        <div className={`${styles.heroContent} responsive-hero-content`}>
          <h1 className={styles.heroTitle}>
            Cruise Holidays
          </h1>
          <p className={styles.heroSubtitle}>
            {pageData.banner_tagline || "Sail in Luxury – Discover the World's Most Spectacular Cruise Journeys"}
          </p>
        </div>
      </section>

      {/* 2. Cruise Overview */}
      <section className={styles.overviewSection}>
        <div className="container">
          <div className={styles.overviewGrid}>
            <div>
              <h2 className={styles.overviewHeading}>{pageData.overview_heading || 'Experience Unrivalled Luxury on the High Seas'}</h2>
              <div className={styles.overviewText}>
                {pageData.overview_description || 'Embark on unforgettable ocean and river cruise journeys tailored for comfort, romance, and adventure.'}
              </div>
              <a href="#featured-cruises" className="btn btn-primary btn-lg">
                {pageData.overview_cta_text || 'View Cruise Packages'}
              </a>
            </div>

            <div className={styles.overviewImgWrapper}>
              <img
                src={pageData.overview_image && !pageData.overview_image.includes('1505852679233') ? getImageUrl(pageData.overview_image) : '/images/cruise_overview.jpg'}
                alt="Luxury Cruise Ship"
                className={styles.overviewImg}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Cruise Packages */}
      <section id="featured-cruises" className={styles.packagesSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Featured Cruise Packages</h2>
            <p className={styles.sectionSubtitle}>Explore our top ocean & river cruise itineraries across Europe, Asia, and tropical islands.</p>
          </div>

          <div className={styles.cruiseGrid}>
            {cruises.map((cruise) => (
              <div key={cruise.id} className={styles.cruiseCard}>
                <div className={styles.cardImageWrapper}>
                  <img
                    src={cruise.banner_image && !cruise.banner_image.includes('1548574505') && !cruise.banner_image.includes('unsplash')
                      ? getImageUrl(cruise.banner_image)
                      : '/images/cruise_banner.jpg'}
                    alt={cruise.name}
                    className={styles.cardImage}
                  />
                  <span className={styles.cardBadge}>{cruise.duration}</span>
                </div>

                <div className={styles.cardContent}>
                  <h3 className={styles.cruiseName}>{cruise.name}</h3>
                  <div className={styles.cruiseMeta}>
                    <span>📍 {cruise.destination}</span>
                  </div>
                  <p className={styles.cruiseDesc}>
                    {cruise.short_description ? (cruise.short_description.length > 110 ? cruise.short_description.slice(0, 110) + '...' : cruise.short_description) : ''}
                  </p>

                  <div className={styles.cardFooter}>
                    {cruise.show_price && cruise.price ? (
                      <div className={styles.priceBlock}>
                        <span className={styles.priceLabel}>Starting From</span>
                        <span className={styles.priceValue}>₹{Number(cruise.price).toLocaleString('en-IN')}</span>
                      </div>
                    ) : (
                      <div className={styles.priceBlock}>
                        <span className={styles.priceLabel}>Price</span>
                        <span className={styles.priceValue} style={{ fontSize: '0.95rem' }}>On Request</span>
                      </div>
                    )}

                    <div className={styles.cardActions}>
                      <Link href={`/cruise/${cruise.url_slug || cruise.id}`} className="btn btn-secondary btn-sm">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Call-to-Action Section */}
      <section
        className={styles.ctaSection}
        style={{ backgroundImage: `url(${pageData.cta_image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80'})` }}
      >
        <div className={styles.ctaOverlay} />
        <div className={styles.ctaContent}>
          <h2 className={styles.ctaHeading}>{pageData.cta_heading || 'Ready to Set Sail?'}</h2>
          <p className={styles.ctaDesc}>{pageData.cta_description || 'Book your dream cruise holiday with Dyna Tours India.'}</p>
          <div className={styles.ctaButtons}>
            <a href="#enquiry-form" className="btn btn-primary btn-lg">
              {pageData.cta_button1_text || 'Enquire Now'}
            </a>
            <a href="tel:+919746470555" className="btn btn-secondary btn-lg" style={{ color: '#fff', borderColor: '#fff' }}>
              {pageData.cta_button2_text || 'Talk to Expert'}
            </a>
          </div>
        </div>
      </section>

      {/* 5. Enquiry Form Section */}
      <section id="enquiry-form" className={styles.enquirySection}>
        <div className="container">
          <div className={styles.formCard}>
            <h2 className={styles.sectionTitle} style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Request a Cruise Quote</h2>
            <p className={styles.sectionSubtitle} style={{ textAlign: 'center', marginBottom: '2rem' }}>
              Fill in your details and our cruise specialist will send you tailored options & best offers.
            </p>

            {success && (
              <div style={{ padding: '1rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '8px', marginBottom: '1.5rem', textAlign: 'center', fontWeight: 600 }}>
                ✓ Thank you! Your cruise enquiry has been submitted. Our team will contact you shortly.
              </div>
            )}

            <form onSubmit={handleSubmitEnquiry}>
              <div className={styles.formGrid}>
                <div className="formGroup">
                  <label htmlFor="name">Full Name *</label>
                  <input type="text" id="name" name="name" required value={formData.name} onChange={handleInputChange} placeholder="John Doe" />
                </div>

                <div className="formGroup">
                  <label htmlFor="phone">Phone Number *</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <CountryCodeSelect value={countryCode} onChange={setCountryCode} />
                    <input type="tel" id="phone" name="phone" required value={formData.phone} onChange={handleInputChange} placeholder="9876543210" style={{ flex: 1, minWidth: 0 }} />
                  </div>
                </div>

                <div className="formGroup">
                  <label htmlFor="email">Email Address *</label>
                  <input type="email" id="email" name="email" required value={formData.email} onChange={handleInputChange} placeholder="john@example.com" />
                </div>

                <div className="formGroup">
                  <label htmlFor="destination">Preferred Destination</label>
                  <input type="text" id="destination" name="destination" value={formData.destination} onChange={handleInputChange} placeholder="e.g. Mediterranean, Singapore, Backwaters" />
                </div>

                <div className="formGroup">
                  <label htmlFor="travel_date">Travel Date</label>
                  <DatePicker id="travel_date" name="travel_date" value={formData.travel_date} onChange={handleInputChange} />
                </div>

                <div className="formGroup">
                  <label htmlFor="num_people">Number of Travellers</label>
                  <input type="number" id="num_people" name="num_people" min="1" value={formData.num_people} onChange={handleInputChange} />
                </div>
              </div>

              <div className="formGroup" style={{ marginTop: '1.25rem' }}>
                <label htmlFor="message">Message / Special Requirements</label>
                <textarea id="message" name="message" rows={4} value={formData.message} onChange={handleInputChange} placeholder="Mention preferred cruise line, cabin type, or special celebration details..." />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '1.5rem' }} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Request a Quote'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
