'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import styles from './Footer.module.css';
import { contactPageApi, api, newsletterApi } from '@/lib/api';

const DEFAULT_POPULAR_DESTINATIONS = [
  { name: 'Kerala', path: '/destinations/kerala' },
  { name: 'Thailand', path: '/destinations/thailand' },
  { name: 'Singapore', path: '/destinations/singapore' },
  { name: 'Malaysia', path: '/destinations/malaysia' },
  { name: 'UAE', path: '/destinations/uae' },
  { name: 'Europe', path: '/destinations/europe' },
  { name: 'Goa', path: '/destinations/goa' },
  { name: 'Tamil Nadu', path: '/destinations/tamil-nadu' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState<string | null>(null);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const [phone, setPhone] = useState('+91 97464 70555');
  const [contactEmail, setContactEmail] = useState('info@dynatoursindia.com');
  const [address, setAddress] = useState('First Floor, Marks Square Building, M C Road, Changanassery, Kerala – 686103');
  const [mapsUrl, setMapsUrl] = useState('https://www.google.com/maps/place/Dyna+Tours+India/@9.4557682,76.5347182,965m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3b062608b965cfd7:0xb09f2d678d6e23e2!8m2!3d9.4557682!4d76.5347182!16s%2Fg%2F1wn322kq?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D');
  const [popularDestinations, setPopularDestinations] = useState<{ name: string; path: string }[]>(DEFAULT_POPULAR_DESTINATIONS);

  const pathname = usePathname();

  useEffect(() => {
    contactPageApi.getPage().then((data) => {
      if (data) {
        if (data.phone_numbers && data.phone_numbers.length > 0) {
          const primaryPhone = data.phone_numbers[0]?.number;
          if (primaryPhone) {
            setPhone(primaryPhone);
          }
        }
        if (data.email_addresses && data.email_addresses.length > 0) {
          setContactEmail(data.email_addresses[0].email);
        }
        if (data.office_address) {
          setAddress(data.office_address);
        }
        if (data.google_maps_url) {
          setMapsUrl(data.google_maps_url);
        }
      }
    }).catch((err) => {
      console.error('Failed to fetch footer contact details', err);
    });

    api.getDestinations().then((dests) => {
      if (Array.isArray(dests) && dests.length > 0) {
        const valid = dests.filter(d => 
          !d.parent_id && 
          !['other-domestic', 'other-international'].includes((d.url_slug || d.id || '').toLowerCase()) &&
          d.status?.toLowerCase() !== 'inactive'
        );

        if (valid.length > 0) {
          const priorityOrder: Record<string, number> = {
            'kerala': 1,
            'thailand': 2,
            'singapore': 3,
            'malaysia': 4,
            'uae': 5,
            'europe': 6,
            'goa': 7,
            'tamil-nadu': 8,
            'karnataka': 9,
            'delhi': 10,
          };

          const sorted = [...valid].sort((a, b) => {
            const hasA = a.order_no !== null && a.order_no !== undefined;
            const hasB = b.order_no !== null && b.order_no !== undefined;
            if (hasA && hasB) return (a.order_no as number) - (b.order_no as number);
            if (hasA) return -1;
            if (hasB) return 1;

            const keyA = (a.url_slug || a.id || '').toLowerCase();
            const keyB = (b.url_slug || b.id || '').toLowerCase();
            const pA = priorityOrder[keyA] ?? 99;
            const pB = priorityOrder[keyB] ?? 99;
            return pA - pB;
          });

          const mapped = sorted.slice(0, 8).map(d => ({
            name: d.name,
            path: `/destinations/${d.url_slug || d.id}`,
          }));

          if (mapped.length > 0) {
            setPopularDestinations(mapped);
          }
        }
      }
    }).catch((err) => {
      console.error('Failed to load destinations in footer', err);
    });
  }, []);

  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || subscribing) return;

    setSubscribing(true);
    setSubscribeMessage(null);
    setSubscribeError(null);

    try {
      const res = await newsletterApi.subscribe(trimmedEmail);
      if (res.already_subscribed) {
        setSubscribeMessage(res.message || 'This email is already subscribed to our newsletter.');
      } else if (res.email_sent === false) {
        setSubscribeError(res.message || 'Subscribed, though our mail server could not deliver the confirmation email right now.');
      } else {
        setSubscribeMessage(res.message || 'Successfully subscribed! Check your inbox soon.');
      }
      setEmail('');
      setTimeout(() => {
        setSubscribeMessage(null);
        setSubscribeError(null);
      }, 6000);
    } catch (err: any) {
      setSubscribeError(err?.message || 'Could not subscribe right now. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} container`}>
        {/* Brand & Info Column */}
        <div className={styles.brandCol}>
          <div className={styles.logoContainer}>
            <Link href="/" className={styles.logo}>
              <Image src="/images/logo.jpg" alt="Dyna Tours" width={73} height={40} sizes="73px" loading="lazy" className={styles.logoImg} />
            </Link>
          </div>
          <p className={styles.description}>
            Discover the world's most breathtaking destinations with our expertly curated tours. We combine premium luxury with authentic local experiences.
          </p>
          <div className={styles.contactInfo}>
            <div className={styles.contactItem}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a>
            </div>
            <div className={styles.contactItem}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </div>
            <div className={styles.contactItem}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">{address}</a>
            </div>
          </div>
        </div>

        {/* Quick Links Column */}
        <div className={styles.linksCol}>
          <h3 className={styles.colTitle}>Popular Destinations</h3>
          <ul className={styles.linksList}>
            {popularDestinations.map((dest) => (
              <li key={dest.path}>
                <Link href={dest.path}>{dest.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company Links Column */}
        <div className={styles.linksCol}>
          <h3 className={styles.colTitle}>Travel Information</h3>
          <ul className={styles.linksList}>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/contact-us">Contact Us</Link></li>
            <li><Link href="/holidays">All Tour Packages</Link></li>
            <li><a href="https://dynatours.blogspot.com/" target="_blank" rel="noopener noreferrer">Travel Blog</a></li>
            <li><Link href="/visa">Visa</Link></li>
            <li><Link href="/about#services">Why Choose Us</Link></li>
            <li>
              <Link 
                href="/#client-reviews"
                onClick={(e) => {
                  if (typeof window !== 'undefined' && (window.location.pathname === '/' || window.location.pathname === '')) {
                    const el = document.getElementById('client-reviews') || document.getElementById('testimonials');
                    if (el) {
                      e.preventDefault();
                      el.scrollIntoView({ behavior: 'smooth' });
                      window.history.pushState(null, '', '#client-reviews');
                    }
                  }
                }}
              >
                Client Reviews
              </Link>
            </li>
            <li><Link href="/faqs">FAQs & Help</Link></li>
          </ul>
        </div>

        {/* Newsletter Column */}
        <div className={styles.newsletterCol}>
          <h3 className={styles.colTitle}>Newsletter</h3>
          <p className={styles.newsletterText}>
            Subscribe to get early travel deals, holiday updates, and luxury destination guides.
          </p>
          <form className={styles.newsletterForm} onSubmit={handleSubscribe}>
            <input
              type="email"
              aria-label="Email address for newsletter"
              placeholder="Your email address"
              className={styles.newsletterInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={subscribing}
              required
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={subscribing}>
              {subscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
          {subscribeMessage && (
            <p className={styles.successMessage}>
              ✓ {subscribeMessage}
            </p>
          )}
          {subscribeError && (
            <p className={styles.errorMessage}>
              {subscribeError}
            </p>
          )}
        </div>
      </div>

      {/* Footer Bottom Row */}
      <div className={styles.footerBottom}>
        <div className={`${styles.bottomContainer} container`}>
          <p className={styles.copyright}>
            © {new Date().getFullYear()} Dyna Tours. All rights reserved. Developed by <a href="https://www.logiclabz.co.in" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>LogicLabz</a>.
          </p>
          <div className={styles.bottomLinks}>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
