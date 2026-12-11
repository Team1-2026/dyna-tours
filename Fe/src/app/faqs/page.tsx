import type { Metadata } from 'next';
import React from 'react';
import FaqAccordion, { FaqItem } from '@/components/FaqAccordion';

export const metadata: Metadata = {
  title: 'Travel FAQs & Help | Dyna Tours India',
  description:
    'Find answers to common questions about tour packages, flight bookings, hotels, visa assistance, payments and travel services at Dyna Tours India.',
  alternates: {
    canonical: 'https://www.dynatours.com/faqs',
  },
  openGraph: {
    title: 'Travel FAQs & Help | Dyna Tours India',
    description:
      'Find answers to common questions about tour packages, flight bookings, hotels, visa assistance, payments and travel services at Dyna Tours India.',
    type: 'website',
    url: 'https://www.dynatours.com/faqs',
    siteName: 'Dyna Tours India',
    images: [{ url: '/images/default_banner.png' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Travel FAQs & Help | Dyna Tours India',
    description:
      'Find answers to common questions about tour packages, flight bookings, hotels, visa assistance, payments and travel services at Dyna Tours India.',
    images: ['/images/default_banner.png'],
  },
};

const faqItems: FaqItem[] = [
  {
    number: 1,
    question: 'What is Dyna Tours India?',
    answer:
      'Dyna Tours India is a travel and tourism company based in Changanassery, Kottayam, Kerala. We offer domestic and international holiday packages, customised tours, flight bookings, hotel reservations, cruise holidays, visa assistance and other travel-related services.',
  },
  {
    number: 2,
    question: 'What services does Dyna Tours India offer?',
    answer:
      'We provide domestic and international tour packages, honeymoon and family holidays, group and corporate tours, flight tickets, hotel bookings, cruise holidays, Kerala houseboat experiences, tourist and visitor visa assistance, passport assistance, travel insurance assistance and document attestation.',
  },
  {
    number: 3,
    question: 'How can I contact Dyna Tours India?',
    answer:
      'You can contact us by phone at +91 9846150005 or +91 9746470555, email info@dynatoursindia.com, or submit an enquiry through our website.',
  },
  {
    number: 4,
    question: 'Do you offer domestic and international tour packages?',
    answer:
      'Yes. We assist with holiday packages across India and international destinations. Package options depend on your preferred destination, travel dates, budget and availability.',
  },
  {
    number: 5,
    question: 'Can I customise my holiday package?',
    answer:
      'Yes. You can customise your itinerary based on your travel dates, destination, budget, number of travellers, hotel preferences and sightseeing requirements.',
  },
  {
    number: 6,
    question: 'What is included in a holiday package?',
    answer:
      'Inclusions vary by package. They may include accommodation, meals, sightseeing, transportation, transfers and flights. All confirmed inclusions and exclusions will be mentioned in your quotation.',
  },
  {
    number: 7,
    question: 'Can you arrange honeymoon, family and group tours?',
    answer:
      'Yes. We assist with honeymoon holidays, family vacations, group tours and corporate travel arrangements based on your requirements.',
  },
  {
    number: 8,
    question: 'How can I book a tour package?',
    answer:
      'Submit an enquiry through our website or contact our team. We will understand your requirements, prepare a suitable quotation and guide you through the booking process.',
  },
  {
    number: 9,
    question: 'Does submitting an enquiry confirm my booking?',
    answer:
      'No. An enquiry is only a request for information or a quotation. Your booking is confirmed only after the applicable payment and service confirmation requirements are completed.',
  },
  {
    number: 10,
    question: 'Is advance payment required for booking?',
    answer:
      'An advance payment may be required depending on the package and supplier conditions. The payment amount and schedule will be communicated before confirmation.',
  },
  {
    number: 11,
    question: 'Can package prices change?',
    answer:
      'Yes. Prices may vary depending on travel dates, airline fares, hotel availability, exchange rates, taxes and supplier charges. The final price will be confirmed before booking.',
  },
  {
    number: 12,
    question: 'Can I book domestic and international flight tickets?',
    answer:
      'Yes. We assist with domestic and international flight bookings based on available airline schedules and fares.',
  },
  {
    number: 13,
    question: 'Can I change or cancel my flight ticket?',
    answer:
      'Changes and cancellations depend on airline rules, ticket conditions, availability and applicable charges. Contact our team for assistance.',
  },
  {
    number: 14,
    question: 'Is baggage included in flight bookings?',
    answer:
      'Baggage allowance depends on the airline, route and ticket type. Please check your ticket confirmation for the applicable baggage details.',
  },
  {
    number: 15,
    question: 'Can you arrange hotel and resort bookings?',
    answer:
      'Yes. We assist with hotel and resort reservations according to your destination, budget, preferred category and travel dates.',
  },
  {
    number: 16,
    question: 'Does Dyna Tours India provide visa assistance?',
    answer:
      'Yes. We assist with tourist and visitor visa applications for selected destinations, including guidance on documentation and application procedures.',
  },
  {
    number: 17,
    question: 'Is visa approval guaranteed?',
    answer:
      'No. Visa approval or rejection is entirely at the discretion of the relevant embassy, consulate or immigration authority.',
  },
  {
    number: 18,
    question: 'What documents are required for a tourist visa?',
    answer:
      'Requirements vary by destination and applicant. Common documents include a valid passport, photographs, application forms, financial documents and travel details. Our team will provide the applicable checklist.',
  },
  {
    number: 19,
    question: 'Can you assist with passport applications?',
    answer:
      'Yes. We provide passport assistance and guidance on the applicable documentation and procedures. Passport issuance is handled by the relevant government authority.',
  },
  {
    number: 20,
    question: 'Can I book cruise holidays through Dyna Tours India?',
    answer:
      'Yes. We assist with cruise holiday enquiries and bookings, subject to sailing availability and cruise operator conditions.',
  },
  {
    number: 21,
    question: 'Do you arrange Kerala houseboat experiences?',
    answer:
      'Yes. We assist with Kerala houseboat experiences based on availability, travel dates and selected service arrangements.',
  },
  {
    number: 22,
    question: 'How can I cancel my booking?',
    answer:
      'Contact our team through our official phone or email and provide your booking details. Cancellation requests are handled according to the confirmed booking and supplier conditions.',
  },
  {
    number: 23,
    question: 'Will I receive a full refund after cancellation?',
    answer:
      "Refunds depend on the service provider's cancellation policy, booking conditions, cancellation date and applicable deductions. The refund eligibility and amount will be communicated after reviewing your request.",
  },
  {
    number: 24,
    question: 'Can I get assistance during my trip?',
    answer:
      'You can contact our team for assistance with your confirmed travel arrangements. Support will depend on the nature of the issue and the relevant service provider.',
  },
  {
    number: 25,
    question: 'How can I share feedback or make a complaint?',
    answer:
      'You can email info@dynatoursindia.com or call +91 9746470555 with your booking details and concern. Our team will review your feedback and assist you.',
  },
];

export default function FaqsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Banner */}
      <section className="relative bg-[#0c2745] text-white py-16 sm:py-20 px-4 sm:px-6 text-center overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at top right, rgba(231, 40, 43, 0.22), transparent 58%)',
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="inline-block rounded-full bg-white/10 border border-white/20 px-4 py-1 text-xs font-bold uppercase tracking-widest text-amber-300 mb-4">
            FAQ &amp; Help
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Frequently Asked Questions
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl mx-auto">
            Planning your next holiday? Find answers to common questions about our travel services,
            holiday packages, bookings, payments and travel assistance. If you need further help,
            contact our team.
          </p>
        </div>
      </section>

      {/* Accordion Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6">
        <FaqAccordion items={faqItems} />
      </section>
    </div>
  );
}
