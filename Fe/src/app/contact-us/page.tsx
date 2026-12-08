import React from 'react';
import type { Metadata } from 'next';
import styles from './contact.module.css';
import { getBaseUrl, ContactPage as IContactPage } from '@/lib/api';
import ContactEnquiryForm from './components/ContactEnquiryForm';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Contact Us | Dyna Tours India - Changanassery, Kottayam, Kerala',
  description: "Get in touch with Dyna Tours India. Contact our travel experts for holiday packages, flight bookings, visa assistance, hotel reservations, and group tours. Head Office: Marks Square Building, M C Road, Changanassery, Kerala.",
  keywords: 'Contact Dyna Tours, Dyna Tours Phone Number, Dyna Tours Changanassery Office, Travel Agency Kottayam, Kerala Travel Agency Address, Contact Travel Agent',
  openGraph: {
    title: 'Contact Us | Dyna Tours India - Travel Experts',
    description: "Connect with Dyna Tours India for holiday packages, flight bookings, visa assistance, and corporate travel solutions.",
    type: 'website',
    url: 'https://dynatours.in/contact-us',
  },
};

async function getContactData(): Promise<IContactPage | null> {
  try {
    const res = await fetch(`${getBaseUrl()}/contact-page`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error('Failed to fetch contact page data', error);
    return null;
  }
}

const renderIcon = (name: string) => {
  switch (name) {
    case 'PhoneCall':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
    case 'MessageCircle':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>;
    case 'Mail':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
    case 'Sun':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>;
    case 'Plane':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5 5.3 6.7c-.7-.1-1.3.4-1.2 1.1l.6 4.3 3.6 2.6L4.5 18 2 17l-1 1 3.5 3.5L8 22l-1-2.5 3.3-3.8 2.6 3.6 4.3.6c.7.1 1.2-.5 1.1-1.2z"/></svg>;
    case 'Building':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="9" y1="6" x2="9.01" y2="6"/><line x1="15" y1="6" x2="15.01" y2="6"/><line x1="9" y1="10" x2="9.01" y2="10"/><line x1="15" y1="10" x2="15.01" y2="10"/><line x1="9" y1="14" x2="9.01" y2="14"/><line x1="15" y1="14" x2="15.01" y2="14"/><line x1="9" y1="18" x2="15" y2="18"/></svg>;
    case 'FileText':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>;
    case 'Anchor':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>;
    case 'Briefcase':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>;
    case 'Users':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
    case 'Shield':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
    case 'CheckCircle':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
    case 'Clock':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
    case 'MapPin':
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
    case 'Instagram':
      return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;
    case 'Facebook':
      return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>;
    case 'Youtube':
      return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>;
    case 'Linkedin':
      return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>;
    case 'Twitter':
    case 'X':
    case 'x':
    case 'X (Twitter)':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      );
    default:
      return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
  }
};

const getSocialUrl = (item: { platform?: string; url?: string; icon?: string }) => {
  const p = (item.platform || '').toLowerCase();
  const i = (item.icon || '').toLowerCase();
  const u = (item.url || '').toLowerCase();
  if (p.includes('facebook') || i.includes('facebook') || p.includes('fb') || u.includes('facebook.com')) {
    return 'https://www.facebook.com/DynaToursIndia/';
  }
  if (p.includes('insta') || i.includes('insta') || u.includes('instagram.com')) {
    return 'https://www.instagram.com/dynatours/';
  }
  if (p.includes('twitter') || p.includes('x') || i.includes('twitter') || i.includes('x') || u.includes('twitter.com') || u.includes('x.com')) {
    return 'https://x.com/Dynatoursindia';
  }
  if (p.includes('youtube') || i.includes('youtube') || u.includes('youtube.com') || u.includes('youtu.be')) {
    return 'https://www.youtube.com/@DYNA-TOURS-INDIA';
  }
  if (p.includes('linkedin') || i.includes('linkedin') || u.includes('linkedin.com')) {
    return 'https://www.linkedin.com/company/dyna-tours/';
  }
  return item.url || '#';
};

export default async function ContactUsPage() {
  const data = await getContactData();

  if (!data) {
    return <div className="container" style={{ padding: '6rem 1rem', textAlign: 'center' }}>Failed to load Contact page content.</div>;
  }

  // Schema.org ContactPage JSON-LD
  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Dyna Tours India',
    url: 'https://dynatours.in/contact-us',
    description: data.hero_subtitle,
    mainEntity: {
      '@type': 'TravelAgency',
      name: 'Dyna Tours India',
      address: {
        '@type': 'PostalAddress',
        streetAddress: data.office_address,
        addressLocality: 'Changanassery',
        addressRegion: 'Kerala',
        postalCode: '686103',
        addressCountry: 'IN'
      },
      telephone: data.phone_numbers?.[0]?.number || '+91 97464 70555',
      email: data.email_addresses?.[0]?.email || 'info@dynatoursindia.com',
    }
  };

  return (
    <div className={styles.pageWrapper}>
      {/* Schema.org ContactPage JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />

      {/* 1. Hero Banner */}
      <section 
        className={`${styles.heroSection} responsive-hero-banner`}
        style={{ backgroundImage: `url(${(!data.hero_bg_image || data.hero_bg_image.includes('unsplash.com')) ? '/images/contact_banner.jpg' : data.hero_bg_image})` }}
      >
        <img
          src={(!data.hero_bg_image || data.hero_bg_image.includes('unsplash.com')) ? '/images/contact_banner.jpg' : data.hero_bg_image}
          alt={data.hero_title || 'Contact Us'}
          className="mobile-hero-banner-img"
        />
        <div className={`${styles.heroOverlay} responsive-hero-overlay`} />
        
        <div className={`${styles.heroContent} responsive-hero-content`}>
          <h1 className={styles.heroTitle}>
            <span>{data.hero_title || 'Contact Us'}</span>
          </h1>
          <p className={styles.heroSubtitle}>{data.hero_subtitle}</p>
          
          <div className={styles.heroActions}>
            <a href="#enquiry-form" className={styles.btnPrimary}>
              {data.hero_cta_primary_text || 'Enquire Now'}
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
            {data.hero_cta_secondary_text && (
              <a 
                href={
                  data.hero_cta_secondary_text.toLowerCase().includes('call') || !data.hero_cta_secondary_url || data.hero_cta_secondary_url.includes('9846665005')
                    ? 'tel:+919746470555' 
                    : data.hero_cta_secondary_url
                } 
                className={styles.btnSecondary}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
                {data.hero_cta_secondary_text}
              </a>
            )}
          </div>
        </div>

        <div className={styles.scrollIndicator}>
          <span>Scroll to contact</span>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
        </div>
      </section>

      {/* 2. Enquiry Section (Brand Card with Header + Form + Connect With Us) */}
      <section id="enquiry-form" className={styles.enquirySection}>
        <div className={styles.container} style={{ maxWidth: '900px', width: '100%', boxSizing: 'border-box' }}>
          <div className={styles.brandCard}>
            <div className={styles.brandPattern} />
            
            <div className={styles.brandHeader}>
              <div className={styles.brandLogoWrapper}>
                <img src="/images/logo.jpg" alt="Dyna Tours" className={styles.brandLogo} />
              </div>
              <h3 className={styles.brandTagline}>{data.brand_tagline}</h3>
              <p className={styles.brandDesc}>{data.brand_description}</p>
            </div>

            {/* Send Us a Message Enquiry Form - Placed Just Above Connect With Us */}
            <div className={styles.formWrapper}>
              <ContactEnquiryForm />
            </div>

            <div>
              <div className={styles.socialHeader}>Connect With Us</div>
              <div className={styles.socialRow}>
                {data.social_links?.map((s, idx) => (
                  <a 
                    key={idx} 
                    href={getSocialUrl(s)} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={styles.socialBtn}
                    title={s.platform}
                    aria-label={s.platform}
                  >
                    {renderIcon(s.icon || s.platform || 'Instagram')}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Contact Information Strip */}
      <section className={styles.infoStripSection}>
        <div className={styles.container}>
          <div className={styles.infoGrid}>
            {/* Address */}
            <div className={styles.infoCol}>
              <div className={styles.infoIcon}>
                {renderIcon('MapPin')}
              </div>
              <h3 className={styles.infoTitle}>Office Address</h3>
              <p className={styles.infoBody}>{data.office_address}</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <a 
                  href={data.google_maps_url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className={styles.copyBtn}
                >
                  📍 Open in Google Maps
                </a>
              </div>
            </div>

            {/* Phone */}
            <div className={styles.infoCol}>
              <div className={styles.infoIcon}>
                {renderIcon('PhoneCall')}
              </div>
              <h3 className={styles.infoTitle}>Call Us</h3>
              <div className={styles.phoneList}>
                {data.phone_numbers?.map((p, idx) => {
                  const isWhatsApp = p.label.toLowerCase().includes('whatsapp');
                  const cleanNumber = p.number.replace(/[^0-9]/g, '');
                  const href = isWhatsApp 
                    ? `https://wa.me/${cleanNumber}` 
                    : `tel:${p.number.replace(/\s+/g, '')}`;

                  return (
                    <div key={idx} style={{ marginBottom: '0.35rem' }}>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        {isWhatsApp && (
                          <svg viewBox="0 0 24 24" width="13" height="13" fill="#25D366" style={{ flexShrink: 0 }}>
                            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.04 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.34C9.36 7.34 9.09 7.4 8.87 7.65C8.65 7.89 8.02 8.48 8.02 9.7C8.02 10.92 8.91 12.09 9.03 12.26C9.15 12.43 10.79 14.95 13.3 16.03C13.89 16.29 14.36 16.44 14.72 16.56C15.31 16.75 15.85 16.72 16.28 16.66C16.75 16.59 17.74 16.06 17.94 15.48C18.15 14.9 18.15 14.41 18.09 14.3C18.03 14.2 17.86 14.13 17.6 14C17.35 13.88 16.1 13.27 15.87 13.18C15.64 13.1 15.48 13.06 15.31 13.3C15.15 13.55 14.67 14.13 14.53 14.3C14.38 14.46 14.24 14.48 13.99 14.36C13.74 14.24 12.93 13.97 11.97 13.12C11.23 12.45 10.72 11.63 10.58 11.38C10.43 11.14 10.56 11 10.69 10.88C10.8 10.77 10.94 10.59 11.06 10.44C11.19 10.3 11.23 10.19 11.31 10.02C11.39 9.86 11.35 9.71 11.29 9.59C11.23 9.47 10.74 8.27 10.54 7.78C10.34 7.29 10.14 7.36 9.98 7.35C9.83 7.34 9.68 7.34 9.53 7.34Z"/>
                          </svg>
                        )}
                        {p.label}
                      </div>
                      <a 
                        href={href} 
                        className={styles.phoneLink}
                        {...(isWhatsApp ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {p.number}
                        {isWhatsApp && (
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#16a34a', marginLeft: '4px' }}>
                            (WhatsApp)
                          </span>
                        )}
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Email */}
            <div className={styles.infoCol}>
              <div className={styles.infoIcon}>
                {renderIcon('Mail')}
              </div>
              <h3 className={styles.infoTitle}>Email Us</h3>
              <div className={styles.emailList}>
                {data.email_addresses?.map((e, idx) => (
                  <div key={idx} style={{ marginBottom: '0.25rem' }}>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>{e.label}</div>
                    <a href={`mailto:${e.email}`} className={styles.emailLink}>
                      {e.email}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why Contact Dyna Tours */}
      <section className={styles.whyContactSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Services We Provide</span>
            <h2 className={styles.sectionTitle}>How We Can Assist You</h2>
            <p className={styles.sectionSubtitle}>From flight tickets to complete customized packages, our team handles all your travel requirements.</p>
          </div>

          <div className={styles.whyContactGrid}>
            {data.why_contact_cards?.map((item, idx) => (
              <div key={idx} className={styles.whyContactCard}>
                <div className={styles.whyContactIcon}>
                  {renderIcon(item.icon)}
                </div>
                <h3 className={styles.whyContactTitle}>{item.title}</h3>
                <p className={styles.whyContactDesc}>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Google Maps Section */}
      <section className={styles.mapSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>Location</span>
            <h2 className={styles.sectionTitle}>Visit Our Head Office</h2>
            <p className={styles.sectionSubtitle}>First Floor, Marks Square Building, M C Road, Above Yes Bank, Ruby Nagar, Changanassery, Kerala.</p>
          </div>

          <div className={styles.mapWrapper}>
            <iframe 
              src={
                data.map_embed_url ||
                'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3936.3!2d76.5347182!3d9.4557682!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b062608b965cfd7%3A0xb09f2d678d6e23e2!2sDyna%20Tours%20India!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin'
              }
              className={styles.mapIframe}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Dyna Tours India Location Map"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
