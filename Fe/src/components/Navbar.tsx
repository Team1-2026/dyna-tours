'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';

import { api, isDestinationDeleted, Destination } from '@/lib/api';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileDestOpen, setMobileDestOpen] = useState(false);
  const [mobileHolidaysOpen, setMobileHolidaysOpen] = useState(false);
  const [liveDestinations, setLiveDestinations] = useState<Destination[]>([]);
  const pathname = usePathname();

  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  useEffect(() => {
    let isMounted = true;
    api.getDestinations().then(data => {
      if (isMounted && Array.isArray(data)) {
        setLiveDestinations(data);
      }
    }).catch(() => {});

    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
    setMobileDestOpen(false);
    setMobileHolidaysOpen(false);
  }, [pathname]);

  // Lock background page scroll while mobile drawer is open so vertical touch scrolling stays inside the drawer
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const defaultDomestic = [
    { name: 'Kerala', path: '/destinations/kerala', slug: 'kerala' },
    { name: 'Tamil Nadu', path: '/destinations/tamil-nadu', slug: 'tamil-nadu' },
    { name: 'Karnataka', path: '/destinations/karnataka', slug: 'karnataka' },
    { name: 'Goa', path: '/destinations/goa', slug: 'goa' },
    { name: 'Delhi', path: '/destinations/delhi', slug: 'delhi' },
  ];

  const defaultInternational = [
    { name: 'Thailand', path: '/destinations/thailand', slug: 'thailand' },
    { name: 'Singapore', path: '/destinations/singapore', slug: 'singapore' },
    { name: 'Malaysia', path: '/destinations/malaysia', slug: 'malaysia' },
    { name: 'UAE', path: '/destinations/uae', slug: 'uae' },
    { name: 'Europe', path: '/destinations/europe', slug: 'europe' },
  ];

  const sortByOrder = (a: { order_no?: number | null }, b: { order_no?: number | null }) => {
    const hasA = a.order_no !== null && a.order_no !== undefined;
    const hasB = b.order_no !== null && b.order_no !== undefined;
    if (hasA && hasB) return Number(a.order_no) - Number(b.order_no);
    if (hasA) return -1;
    if (hasB) return 1;
    return 0;
  };

  // 1. Domestic Destinations:
  const domesticMap = new Map<string, { name: string; path: string; order_no?: number | null }>();
  defaultDomestic
    .filter(d => !isDestinationDeleted(d.slug) && !isDestinationDeleted(d.name))
    .forEach(d => {
      domesticMap.set(d.slug.toLowerCase(), { name: d.name, path: d.path });
    });

  const liveDomestic = liveDestinations.filter(d => 
    (!d.type || d.type.toLowerCase() === 'domestic') && 
    d.id !== 'other-domestic' && 
    d.url_slug !== 'other-domestic' &&
    !isDestinationDeleted(d.id) && 
    !isDestinationDeleted(d.url_slug) &&
    (!d.status || d.status.toLowerCase() !== 'inactive')
  );

  const domesticPrimary = liveDomestic.filter(d => !d.parent_id || d.parent_id === 'other-domestic');

  for (const d of domesticPrimary) {
    const key = (d.url_slug || d.id || '').trim().toLowerCase();
    if (!key) continue;
    domesticMap.set(key, {
      name: d.name,
      path: `/destinations/${d.url_slug || d.id}`,
      order_no: d.order_no,
    });
  }

  const domesticDestinations = [
    ...Array.from(domesticMap.values()).sort(sortByOrder),
    { name: 'View All', path: '/destinations/other-domestic' }
  ];

  // 2. International Destinations:
  const internationalMap = new Map<string, { name: string; path: string; order_no?: number | null }>();
  defaultInternational
    .filter(d => !isDestinationDeleted(d.slug) && !isDestinationDeleted(d.name))
    .forEach(d => {
      internationalMap.set(d.slug.toLowerCase(), { name: d.name, path: d.path });
    });

  const liveInternational = liveDestinations.filter(d => 
    d.type && 
    d.type.toLowerCase() === 'international' && 
    d.id !== 'other-international' && 
    d.url_slug !== 'other-international' &&
    !isDestinationDeleted(d.id) && 
    !isDestinationDeleted(d.url_slug) &&
    (!d.status || d.status.toLowerCase() !== 'inactive')
  );

  const internationalPrimary = liveInternational.filter(
    d => !d.parent_id || d.parent_id === 'other-international'
  );

  for (const d of internationalPrimary) {
    const key = (d.url_slug || d.id || '').trim().toLowerCase();
    if (!key) continue;
    internationalMap.set(key, {
      name: d.name,
      path: `/destinations/${d.url_slug || d.id}`,
      order_no: d.order_no,
    });
  }

  const internationalDestinations = [
    ...Array.from(internationalMap.values()).sort(sortByOrder),
    { name: 'View All', path: '/destinations/other-international' }
  ];

  const holidayCategories = [
    { name: 'Domestic Tour Packages', path: '/holidays/domestic-tour-packages' },
    { name: 'International Tour Packages', path: '/holidays/international-tour-packages' },
    { name: 'Kerala Tour Packages', path: '/holidays/kerala-tour-packages' },
    { name: 'Honeymoon Tour Packages', path: '/holidays/honeymoon-tour-packages' },
    { name: 'Day Excursions', path: '/holidays/day-excursions' },
    { name: 'Luxury Tour Packages', path: '/holidays/luxury-tour-packages' },
  ];

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
      <div className={`${styles.container} container`}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <Image src="/images/logo.jpg" alt="Dyna Tours" width={87} height={48} sizes="87px" priority className={styles.logoImg} />
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.desktopNav}>
          <ul className={styles.navList}>
            <li>
              <Link href="/" className={`${styles.navLink} ${pathname === '/' ? styles.active : ''}`}>
                Home
              </Link>
            </li>

            {/* Destinations Dropdown */}
            <li className={styles.dropdown}>
              <Link 
                href="/destinations" 
                className={`${styles.navLink} ${pathname.startsWith('/destinations') ? styles.active : ''}`}
              >
                Destinations
                <svg className={styles.dropdownIcon} viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </Link>
              <div className={styles.dropdownMenu}>
                <div className={styles.submenu}>
                  <span className={styles.submenuHeader}>Domestic</span>
                  <div className={styles.submenuList}>
                    {domesticDestinations.map((dest) => (
                      <Link 
                        key={dest.path} 
                        href={dest.path}
                        className={dest.name === 'View All' ? styles.viewAllLink : undefined}
                      >
                        {dest.name}
                        {dest.name === 'View All' && <span style={{ marginLeft: '4px' }}>→</span>}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className={styles.submenu}>
                  <span className={styles.submenuHeader}>International</span>
                  <div className={styles.submenuList}>
                    {internationalDestinations.map((dest) => (
                      <Link 
                        key={dest.path} 
                        href={dest.path}
                        className={dest.name === 'View All' ? styles.viewAllLink : undefined}
                      >
                        {dest.name}
                        {dest.name === 'View All' && <span style={{ marginLeft: '4px' }}>→</span>}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </li>

            <li>
              <Link href="/hotels" className={`${styles.navLink} ${pathname.startsWith('/hotels') ? styles.active : ''}`}>
                Hotels
              </Link>
            </li>
            {/* Holidays Dropdown */}
            <li className={styles.dropdown}>
              <Link href="/holidays" className={`${styles.navLink} ${pathname.startsWith('/holidays') ? styles.active : ''}`}>
                Holidays
                <svg className={styles.dropdownIcon} viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </Link>
              <div className={styles.dropdownMenu} style={{ gridTemplateColumns: '1fr', width: '280px', padding: '1rem' }}>
                <div className={styles.submenu}>
                  <div className={styles.submenuList}>
                    {holidayCategories.map((cat) => (
                      <Link key={cat.path} href={cat.path}>
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </li>
            <li>
              <Link href="/visa" className={`${styles.navLink} ${pathname.startsWith('/visa') ? styles.active : ''}`}>
                Visa
              </Link>
            </li>
            <li>
              <Link href="/flights" className={`${styles.navLink} ${pathname.startsWith('/flights') ? styles.active : ''}`}>
                Flights
              </Link>
            </li>
            <li>
              <Link href="/group-tours" className={`${styles.navLink} ${pathname.startsWith('/group-tours') ? styles.active : ''}`}>
                Group Tours
              </Link>
            </li>
            <li>
              <Link href="/cruise" className={`${styles.navLink} ${pathname.startsWith('/cruise') ? styles.active : ''}`}>
                Cruise
              </Link>
            </li>
            <li>
              <Link href="/about" className={`${styles.navLink} ${pathname.startsWith('/about') ? styles.active : ''}`}>
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact-us" className={`${styles.navLink} ${pathname.startsWith('/contact-us') ? styles.active : ''}`}>
                Contact Us
              </Link>
            </li>
          </ul>
        </nav>

        {/* CTA Button */}
        <div className={styles.navActions}>
          <Link href="/holidays" className="btn btn-primary btn-sm">
            Book a Holiday
          </Link>
          
          {/* Mobile Menu Button */}
          <button 
            className={styles.menuButton} 
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
          >
            {isOpen ? (
              <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`${styles.mobileDrawer} ${isOpen ? styles.drawerOpen : ''}`}>
        <ul className={styles.mobileNavList}>
          <li>
            <Link href="/" className={`${styles.mobileNavLink} ${pathname === '/' ? styles.mobileActive : ''}`}>
              Home
            </Link>
          </li>
          
          {/* Mobile Destinations Accordion */}
          <li>
            <button 
              className={styles.mobileDropdownBtn}
              onClick={() => setMobileDestOpen(!mobileDestOpen)}
            >
              <span>Destinations</span>
              <svg className={`${styles.mobileDropdownIcon} ${mobileDestOpen ? styles.rotated : ''}`} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div className={`${styles.mobileSubmenuContainer} ${mobileDestOpen ? styles.submenuOpen : ''}`}>
              <div style={{ marginBottom: '0.75rem' }}>
                <Link 
                  href="/destinations" 
                  className={styles.mobileSubmenuLink}
                  style={{ fontWeight: 700, color: 'var(--color-primary-red)' }}
                >
                  All Destinations →
                </Link>
              </div>
              <div className={styles.mobileSubmenuHeader}>Domestic</div>
              <div className={styles.mobileSubmenuGrid}>
                {domesticDestinations.map((dest) => (
                  <Link 
                    key={`m-${dest.path}`} 
                    href={dest.path} 
                    className={`${styles.mobileSubmenuLink} ${dest.name === 'View All' ? styles.mobileViewAllLink : ''}`}
                  >
                    {dest.name}
                    {dest.name === 'View All' && <span style={{ marginLeft: '4px' }}>→</span>}
                  </Link>
                ))}
              </div>
              <div className={styles.mobileSubmenuHeader} style={{ marginTop: '0.75rem' }}>International</div>
              <div className={styles.mobileSubmenuGrid}>
                {internationalDestinations.map((dest) => (
                  <Link 
                    key={`m-${dest.path}`} 
                    href={dest.path} 
                    className={`${styles.mobileSubmenuLink} ${dest.name === 'View All' ? styles.mobileViewAllLink : ''}`}
                  >
                    {dest.name}
                    {dest.name === 'View All' && <span style={{ marginLeft: '4px' }}>→</span>}
                  </Link>
                ))}
              </div>
            </div>
          </li>

          <li>
            <Link href="/hotels" className={`${styles.mobileNavLink} ${pathname.startsWith('/hotels') ? styles.mobileActive : ''}`}>
              Hotels
            </Link>
          </li>
          {/* Mobile Holidays Dropdown */}
          <li>
            <button 
              className={styles.mobileDropdownBtn}
              onClick={() => setMobileHolidaysOpen(!mobileHolidaysOpen)}
              aria-expanded={mobileHolidaysOpen}
            >
              Holidays
              <svg 
                className={`${styles.mobileDropdownIcon} ${mobileHolidaysOpen ? styles.rotated : ''}`} 
                viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <div className={`${styles.mobileSubmenuContainer} ${mobileHolidaysOpen ? styles.submenuOpen : ''}`}>
              <div className={styles.mobileSubmenuGrid} style={{ gridTemplateColumns: '1fr' }}>
                <Link href="/holidays" className={styles.mobileSubmenuLink}>All Packages</Link>
                {holidayCategories.map((cat) => (
                  <Link key={cat.path} href={cat.path} className={styles.mobileSubmenuLink}>
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </li>
          <li>
            <Link href="/visa" className={`${styles.mobileNavLink} ${pathname.startsWith('/visa') ? styles.mobileActive : ''}`}>
              Visa
            </Link>
          </li>
          <li>
            <Link href="/flights" className={`${styles.mobileNavLink} ${pathname.startsWith('/flights') ? styles.mobileActive : ''}`}>
              Flights
            </Link>
          </li>
          <li>
            <Link href="/group-tours" className={`${styles.mobileNavLink} ${pathname.startsWith('/group-tours') ? styles.mobileActive : ''}`}>
              Group Tours
            </Link>
          </li>
          <li>
            <Link href="/cruise" className={`${styles.mobileNavLink} ${pathname.startsWith('/cruise') ? styles.mobileActive : ''}`}>
              Cruise
            </Link>
          </li>
          <li>
            <Link href="/about" className={`${styles.mobileNavLink} ${pathname.startsWith('/about') ? styles.mobileActive : ''}`}>
              About Us
            </Link>
          </li>
          <li>
            <Link href="/contact-us" className={`${styles.mobileNavLink} ${pathname.startsWith('/contact-us') ? styles.mobileActive : ''}`}>
              Contact Us
            </Link>
          </li>

          <li className={styles.mobileCtaLi}>
            <Link href="/holidays" className="btn btn-primary btn-full">
              Book a Holiday
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
