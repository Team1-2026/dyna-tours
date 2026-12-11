import type { Metadata } from 'next';
import React from 'react';
import LegalDocumentView, { LegalSection } from '@/components/LegalDocumentView';

export const metadata: Metadata = {
  title: 'Privacy Policy | Dyna Tours India',
  description:
    'Read the Dyna Tours India Privacy Policy to understand how we collect, use, share and protect personal information submitted through our website and services.',
  alternates: {
    canonical: 'https://www.dynatours.com/privacy-policy',
  },
  openGraph: {
    title: 'Privacy Policy | Dyna Tours India',
    description:
      'Read the Dyna Tours India Privacy Policy to understand how we collect, use, share and protect personal information submitted through our website and services.',
    type: 'website',
    url: 'https://www.dynatours.com/privacy-policy',
    siteName: 'Dyna Tours India',
    images: [{ url: '/images/default_banner.png' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | Dyna Tours India',
    description:
      'Read the Dyna Tours India Privacy Policy to understand how we collect, use, share and protect personal information submitted through our website and services.',
    images: ['/images/default_banner.png'],
  },
};

const privacySections: LegalSection[] = [
  {
    title: '1. Information We Collect',
    paragraphs: [
      'We may collect personal information such as your name, phone number, email address and other contact details. For travel arrangements, we may also collect travel dates, destination preferences, passenger details and booking information.',
    ],
  },
  {
    title: '2. Passport, Visa & Travel Information',
    paragraphs: [
      'For visa assistance and travel bookings, we may request passport details, photographs, application documents and other supporting information required for the requested service.',
      'Such information will be used only for relevant travel arrangements and may be shared with authorised service providers or authorities where necessary.',
    ],
  },
  {
    title: '3. Payment Information',
    paragraphs: [
      'We may process payment-related information such as transaction references, payment amounts and payment status. Payment details handled by third-party payment providers are subject to their respective privacy policies.',
    ],
  },
  {
    title: '4. How We Use Your Information',
    paragraphs: ['Your information may be used to:'],
    bullets: [
      'Respond to enquiries and customer requests.',
      'Prepare quotations and travel itineraries.',
      'Process bookings and reservations.',
      'Coordinate flights, hotels, tours and visa assistance.',
      'Provide booking updates and customer support.',
      'Process payments and maintain records.',
      'Improve our website and services.',
      'Meet applicable legal requirements.',
    ],
  },
  {
    title: '5. Information Sharing',
    paragraphs: [
      'We may share relevant information with airlines, hotels, tour operators, cruise providers, visa processing partners, insurance providers, payment service providers and other suppliers when necessary to deliver the requested services.',
      'We may also disclose information when required by law or a competent authority.',
    ],
  },
  {
    title: '6. Website Forms & Communication Channels',
    paragraphs: [
      'Information submitted through our website enquiry forms, WhatsApp, telephone, email or other official communication channels may be used to respond to your requests and coordinate travel services.',
      'Please share personal documents only when required for the service.',
    ],
  },
  {
    title: '7. Cookies & Website Tracking',
    paragraphs: [
      'Our website may use cookies and similar technologies to support website functionality and understand visitor activity, depending on the tools enabled.',
      'You can manage cookies through your browser settings. Where required, consent will be obtained for non-essential cookies and tracking technologies.',
    ],
  },
  {
    title: '8. Data Security & Retention',
    paragraphs: [
      'We take reasonable steps to protect personal information from unauthorised access, misuse or disclosure.',
      'Information may be retained for as long as necessary for bookings, customer support, accounting, legal compliance and other legitimate purposes. It will be handled in accordance with applicable legal requirements.',
    ],
  },
  {
    title: '9. Customer Privacy Rights',
    paragraphs: [
      'Subject to applicable law, you may request access to information about your personal data, correction of inaccurate information, erasure where legally applicable, withdrawal of consent where applicable and assistance with privacy-related grievances.',
      'You may contact us using the details below to submit a request.',
    ],
  },
  {
    title: '10. Third-Party Websites & Service',
    paragraphs: [
      'Our website may contain links to third-party websites. Their privacy practices are independent of Dyna Tours India. We recommend reviewing their privacy policies before sharing information.',
    ],
  },
  {
    title: "11. Children's Privacy",
    paragraphs: [
      'Where bookings involve children, relevant information may be provided by a parent, guardian or authorised adult as required for the travel service and applicable law.',
    ],
  },
  {
    title: '12. Policy Updates & Contact Information',
    paragraphs: [
      'We may update this Privacy Policy when our services, website practices or legal requirements change. Updated versions will be published on this page.',
      'For privacy-related questions or requests, contact:',
    ],
    includeContactCard: true,
  },
  {
    title: '13. Governing Law and Jurisdiction',
    paragraphs: [
      'This Privacy Policy shall be governed by the laws of India. Any disputes arising in connection with this policy shall be subject to the jurisdiction of the competent courts in Kerala, India.',
    ],
  },
  {
    title: '14. Consent',
    paragraphs: [
      'By using our website or services and providing your personal information, you acknowledge that you have read this Privacy Policy. Where required, we will obtain your consent for collecting, using or sharing your personal information in accordance with applicable laws.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentView
      badge="Legal & Privacy"
      title="Privacy Policy"
      intro="Dyna Tours India respects your privacy and is committed to handling your personal information responsibly. This Privacy Policy explains how we collect, use and share information when you visit our website, submit an enquiry or use our travel services."
      sections={privacySections}
    />
  );
}
