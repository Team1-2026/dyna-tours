import type { Metadata } from 'next';
import React from 'react';
import LegalDocumentView, { LegalSection } from '@/components/LegalDocumentView';

export const metadata: Metadata = {
  title: 'Terms & Conditions | Dyna Tours India',
  description:
    'Read Dyna Tours India’s terms and conditions for holiday packages, travel bookings, payments, cancellations, refunds, flights, hotels and visa assistance.',
  alternates: {
    canonical: 'https://www.dynatours.com/terms-and-conditions',
  },
  openGraph: {
    title: 'Terms & Conditions | Dyna Tours India',
    description:
      'Read Dyna Tours India’s terms and conditions for holiday packages, travel bookings, payments, cancellations, refunds, flights, hotels and visa assistance.',
    type: 'website',
    url: 'https://www.dynatours.com/terms-and-conditions',
    siteName: 'Dyna Tours India',
    images: [{ url: '/images/default_banner.png' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms & Conditions | Dyna Tours India',
    description:
      'Read Dyna Tours India’s terms and conditions for holiday packages, travel bookings, payments, cancellations, refunds, flights, hotels and visa assistance.',
    images: ['/images/default_banner.png'],
  },
};

const termsSections: LegalSection[] = [
  {
    title: '1. General Information',
    paragraphs: [
      'Dyna Tours India is a travel and tourism company based in Changanassery, Kottayam, Kerala. We assist with domestic and international holidays, customised tours, flights, hotels, cruises, visa assistance and other travel-related services.',
    ],
  },
  {
    title: '2. Website Information',
    paragraphs: [
      'We make reasonable efforts to provide accurate information on our website. However, package descriptions, photographs, itineraries, prices and availability may change. Website prices are indicative unless specifically confirmed in a quotation. Customers should refer to their final quotation and booking confirmation for accurate details.',
    ],
  },
  {
    title: '3. Enquiry & Booking Confirmation',
    paragraphs: [
      'Customers can submit enquiries through our website, phone, email or WhatsApp. An enquiry or quotation does not confirm a booking. A booking is confirmed only after the customer accepts the quotation, completes the applicable payment requirements and receives confirmation of the relevant services.',
    ],
  },
  {
    title: '4. Payment & Pricing',
    paragraphs: [
      'Payment amounts, advance requirements and due dates will be communicated in the quotation or booking confirmation. Prices may change due to airline fares, hotel rates, taxes, exchange rates, availability and supplier charges before confirmation. Customers should follow the payment schedule communicated by our team to secure the requested services.',
    ],
  },
  {
    title: '5. Tour Packages & Itinerary Changes',
    paragraphs: [
      'Package inclusions, exclusions, accommodation, meals, transportation and sightseeing details will be specified in the confirmed quotation. Proposed itineraries may change due to weather, operational requirements, supplier availability, government restrictions or unforeseen circumstances. We will make reasonable efforts to communicate significant changes and available alternatives.',
    ],
  },
  {
    title: '6. Flight, Hotel & Transportation Bookings',
    paragraphs: [
      "Flight tickets, hotel reservations and transportation services are subject to the respective service providers' rules and availability. Flight changes, cancellations, baggage allowances, hotel check-in conditions, room arrangements and transfer details will follow the applicable confirmed booking conditions. Customers should verify their travel documents and booking details before departure.",
    ],
  },
  {
    title: '7. Visa & Travel Documents',
    paragraphs: [
      'Dyna Tours India provides tourist and visitor visa assistance for selected destinations.',
      'Visa approval is decided solely by the relevant embassy, consulate or immigration authority. We do not guarantee visa approval or processing time. Customers are responsible for providing accurate documents and carrying valid passports, visas, permits and other required travel documents.',
    ],
  },
  {
    title: '8. Cancellation & Refund Policy',
    paragraphs: [
      'Cancellation requests must be communicated through our official contact channels. Cancellation charges and refund eligibility depend on the confirmed booking conditions, cancellation date and relevant supplier policies. Some services may be non-refundable. Refunds, where applicable, will be processed according to supplier and payment provider procedures. The expected timeline will depend on the relevant provider and payment channel.',
      'The applicable cancellation and refund conditions will be communicated before booking confirmation. Customer rights under applicable law remain unaffected.',
    ],
  },
  {
    title: '9. Cruise & Houseboat Bookings',
    paragraphs: [
      'Cruise holidays and Kerala houseboat reservations are subject to the policies, availability and operating conditions of the respective service providers.',
      'Customers must follow the relevant boarding, safety, identification, cancellation and travel instructions.',
    ],
  },
  {
    title: '10. Travel Insurance',
    paragraphs: [
      "Travel insurance assistance may be provided through relevant insurance providers. Coverage, exclusions, premiums and claims are governed by the insurer's policy terms. Claim approval is determined by the insurance provider.",
    ],
  },
  {
    title: '11. Customer Responsibilities',
    paragraphs: ['Customers are responsible for:'],
    bullets: [
      'Providing correct personal and travel details.',
      'Making payments within the communicated deadlines.',
      'Checking tickets, vouchers and booking confirmations.',
      'Carrying valid travel documents.',
      'Following airline, hotel and supplier instructions.',
      'Complying with destination laws and immigration requirements.',
      'Arriving on time for scheduled departures and services.',
    ],
  },
  {
    title: '12. Third-Party Providers & Unforeseen Circumstances',
    paragraphs: [
      'Some travel services are provided by independent airlines, hotels, cruise operators, tour operators and other suppliers. Their services are governed by their respective terms and conditions.',
      'Travel arrangements may also be affected by circumstances beyond reasonable control, such as natural disasters, severe weather, government restrictions, strikes, public health emergencies or transport disruptions. Available alternatives or refunds will depend on the relevant booking conditions and applicable law.',
    ],
  },
  {
    title: '13. Website Content & Intellectual Property',
    paragraphs: [
      "Website text, graphics, logos, photographs and other materials are protected by applicable intellectual property laws. Unauthorised reproduction or commercial use is not permitted without the relevant rights holder's permission.",
    ],
  },
  {
    title: '14. Liability & Customer Rights',
    paragraphs: [
      'Dyna Tours India aims to provide reliable travel assistance and booking coordination. Responsibility for individual services depends on the nature of the booking, applicable supplier conditions and relevant laws.',
      'Nothing in these terms removes any statutory rights or legal protections available to customers under Indian law.',
    ],
  },
  {
    title: '15. Governing Law & Contact Information',
    paragraphs: [
      'These Terms & Conditions are governed by the laws of India. Disputes will be handled by competent authorities and courts in accordance with applicable law, including consumer protection provisions.',
      'For booking assistance or questions, contact:',
    ],
    includeContactCard: true,
    includeWebsiteInContact: true,
  },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalDocumentView
      badge="Terms & Policies"
      title="Terms & Conditions"
      intro="Welcome to Dyna Tours India. These Terms & Conditions apply to your use of our website, travel enquiries and bookings made through our services. Please read them carefully before confirming any travel arrangement."
      sections={termsSections}
    />
  );
}
