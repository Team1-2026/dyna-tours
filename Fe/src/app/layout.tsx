import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DeferredChatWidget from '@/components/DeferredChatWidget';
import './globals.css';

// Premium Sans Font for Application
const manrope = Manrope({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-manrope',
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.dynatours.com'),
  title: 'Dyna Tours | Luxury Tours & Curated Travel Experiences',
  description: 'Embark on unforgettable journeys across the globe with Dyna Tours. We design bespoke and premium travel packages featuring Zermatt, Kyoto, Amalfi Coast, and Serengeti.',
  keywords: ['travel agency', 'luxury tours', 'vacation packages', 'swiss alps tour', 'kyoto temple tour', 'amalfi coast travel', 'serengeti safari'],
  authors: [{ name: 'Dyna Tours Team' }],
  openGraph: {
    title: 'Dyna Tours | Luxury Tours & Curated Travel Experiences',
    description: 'Embark on unforgettable journeys across the globe with Dyna Tours. Plan bespoke holidays, luxury hotels, flights, cruises, and visas.',
    type: 'website',
    siteName: 'Dyna Tours India',
    images: [{ url: '/images/default_banner.png' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dyna Tours | Luxury Tours & Curated Travel Experiences',
    description: 'Embark on unforgettable journeys across the globe with Dyna Tours.',
    images: ['/images/default_banner.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://api.dynatours.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.dynatours.com" />
      </head>
      <body style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        minHeight: '100vh',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden',
        fontFamily: 'var(--font-manrope), sans-serif',
        // Define Font Variables mapping
        ['--font-sans' as any]: 'var(--font-manrope), sans-serif',
        ['--font-headings' as any]: 'var(--font-manrope), sans-serif'
      }}>
        <Navbar />
        <main className="main-content" style={{ flex: '1 0 auto', width: '100%', maxWidth: '100%', minWidth: 0, overflowX: 'hidden' }}>
          {children}
        </main>
        <Footer />
        <DeferredChatWidget />
      </body>
    </html>
  );
}
