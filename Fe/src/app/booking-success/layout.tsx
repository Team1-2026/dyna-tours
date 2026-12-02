import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Booking Confirmation | Dyna Tours',
  description: 'Booking confirmation details for your Dyna Tours reservation.',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function BookingSuccessLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
