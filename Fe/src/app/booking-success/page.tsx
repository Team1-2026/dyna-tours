'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function BookingSuccessPage() {
  const [bookingRef, setBookingRef] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [tourTitle, setTourTitle] = useState<string>('');

  useEffect(() => {
    // Get the most recent booking/enquiry from localStorage
    const existingBookingsStr = localStorage.getItem('dyna_bookings');
    if (existingBookingsStr) {
      try {
        const existingBookings = JSON.parse(existingBookingsStr);
        if (existingBookings && existingBookings.length > 0) {
          const latestBooking = existingBookings[0];
          setBookingRef(latestBooking.ref);
          setEmail(latestBooking.email);
          setTourTitle(latestBooking.tourTitle || '');
        }
      } catch (err) {
        console.error('Failed to parse bookings from localStorage', err);
      }
    }
  }, []);

  return (
    <div className="container" style={{ padding: '6rem 0', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ 
        background: '#ffffff', 
        padding: '3rem 2.25rem', 
        borderRadius: '16px', 
        boxShadow: '0 20px 40px rgba(0,0,0,0.08)', 
        textAlign: 'center', 
        maxWidth: '520px', 
        width: '100%',
        border: '1px solid rgba(0,0,0,0.05)'
      }}>
        <div style={{ 
          width: '64px', height: '64px', borderRadius: '50%', background: '#16a34a', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: '#fff',
          boxShadow: '0 8px 20px rgba(22, 163, 74, 0.25)'
        }}>
          <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20,6 9,17 4,12" />
          </svg>
        </div>
        
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-secondary-navy)', marginBottom: '0.85rem', fontFamily: 'var(--font-manrope)' }}>
          Enquiry Submitted Successfully!
        </h2>
        
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', lineHeight: 1.65, fontSize: '1rem' }}>
          Thank you for reaching out{tourTitle ? ` regarding ${tourTitle}` : ''}! Our travel experts have received your holiday enquiry and will contact you at <strong>{email || 'your email'}</strong> shortly with customized details and options.
        </p>
        
        {bookingRef && (
          <div style={{ 
            background: '#f8fafc', 
            padding: '1rem 1.25rem', 
            borderRadius: '10px', 
            border: '1px solid #e2e8f0',
            marginBottom: '2rem',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#64748b', fontWeight: 700, marginBottom: '0.35rem' }}>
              Enquiry Reference Number
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-secondary-navy)', letterSpacing: '1px' }}>
              {bookingRef}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/holidays" className="btn btn-primary" style={{ flex: '1 1 180px', minHeight: '46px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            Explore More Holidays
          </Link>
          <Link href="/" className="btn btn-outline" style={{ flex: '1 1 140px', minHeight: '46px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
