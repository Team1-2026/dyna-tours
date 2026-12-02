'use client';

import React, { Suspense } from 'react';
import styles from './holidays.module.css';
import HolidaysList from '@/components/HolidaysList';
import HolidayEnquiryForm from '@/components/HolidayEnquiryForm';

export default function HolidaysPage() {
  return (
    <div>
      {/* Header Banner */}
      <section className={`${styles.heroBanner} ${styles.heroFocalRight} responsive-hero-banner`}>
        <img src="/images/holidays_banner.jpg" alt="All Holiday Packages" className="mobile-hero-banner-img" />
        <div className={`${styles.heroOverlay} responsive-hero-overlay`}></div>
        <div className={`${styles.heroContent} responsive-hero-content has-overlap-below`}>
          <h1 className={styles.heroTitle}>
            All Holiday Packages
          </h1>
          <p className={styles.heroSubtitle}>
            Discover unforgettable travel experiences with our carefully curated domestic and international holiday packages.
          </p>
        </div>
      </section>

      {/* Main Tours Grid with Suspense */}
      <Suspense fallback={
        <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.2rem', fontWeight: 600 }}>
            Loading holiday packages...
          </p>
        </div>
      }>
        <HolidaysList />
      </Suspense>

      {/* Bottom Enquiry CTA Section */}
      <section 
        className={styles.enquirySection} 
        style={{ backgroundImage: `url('/images/holidays_banner.jpg')` }}
      >
        <div className={styles.enquiryOverlay} />
        <div className={`container ${styles.enquiryContainer}`}>
          <div className={styles.enquiryContentLeft}>
            <span className={styles.enquiryBadge}>
              CUSTOMIZED VACATIONS
            </span>
            <h2 className={styles.enquiryTitle}>
              Start Planning Your Next Holiday Today
            </h2>
            <p className={styles.enquiryDesc}>
              Connect with our dedicated travel experts. Fill out the form and we will tailor an unforgettable vacation package with exclusive rates and personal attention.
            </p>
            <div className={styles.enquiryActions}>
              <a 
                href="https://wa.me/919746470555" 
                target="_blank" 
                rel="noreferrer" 
                className={styles.whatsappBtn}
                title="Chat with us on WhatsApp: +91 97464 70555"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                </svg>
                WhatsApp Us
              </a>
              <a 
                href="tel:+919746470555" 
                className={styles.callBtn}
                title="Call Dyna Tours: +91 97464 70555"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
                Call Us
              </a>
            </div>
          </div>

          <div className={styles.enquiryCardRight}>
            <h3 className={styles.enquiryCardTitle}>Request a Custom Quote</h3>
            <p className={styles.enquiryCardSubtitle}>
              Tell us your travel plans and our destination specialists will curate the best package for you.
            </p>
            <HolidayEnquiryForm categoryName="Holiday Packages" />
          </div>
        </div>
      </section>
    </div>
  );
}
