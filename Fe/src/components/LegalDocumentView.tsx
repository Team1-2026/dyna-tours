import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, Globe, ArrowRight } from 'lucide-react';

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  afterBullets?: string[];
  includeContactCard?: boolean;
  includeWebsiteInContact?: boolean;
}

interface LegalDocumentViewProps {
  badge: string;
  title: string;
  intro: string;
  sections: LegalSection[];
}

export default function LegalDocumentView({
  badge,
  title,
  intro,
  sections,
}: LegalDocumentViewProps) {
  return (
    <div className="bg-slate-50 min-h-screen text-slate-900">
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
            {badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            {title}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl mx-auto">
            {intro}
          </p>
        </div>
      </section>

      {/* Main Document Body */}
      <section className="py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 md:p-12">
          <div className="space-y-8 sm:space-y-10">
            {sections.map((section, idx) => (
              <div
                key={idx}
                className={idx > 0 ? 'pt-7 sm:pt-8 border-t border-slate-100' : ''}
              >
                <h2 className="text-lg sm:text-xl font-bold text-[#0c2745] mb-3 leading-snug">
                  {section.title}
                </h2>

                {section.paragraphs?.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm sm:text-[15px] text-slate-600 leading-relaxed mb-3 last:mb-0"
                  >
                    {para}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-3 space-y-2 pl-5 list-disc text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.afterBullets?.map((para, aIdx) => (
                  <p
                    key={aIdx}
                    className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed"
                  >
                    {para}
                  </p>
                ))}

                {section.includeContactCard && (
                  <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-3">
                    <div className="font-bold text-base text-[#0c2745]">
                      Dyna Tours India
                    </div>
                    <div className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
                      <MapPin className="h-4 w-4 text-red-600 shrink-0 mt-1" />
                      <span>
                        First Floor, Marks Square Building, M.C. Road, Above Yes Bank, Ruby Nagar,
                        Vazhappally P.O., Changanassery, Kerala – 686103.
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700 pt-1">
                      <a
                        href="tel:+919846150005"
                        className="inline-flex items-center gap-2 hover:text-red-600 font-medium transition-colors"
                      >
                        <Phone className="h-4 w-4 text-red-600 shrink-0" />
                        <span>+91 98461 50005</span>
                      </a>
                      <a
                        href="tel:+919746470555"
                        className="inline-flex items-center gap-2 hover:text-red-600 font-medium transition-colors"
                      >
                        <Phone className="h-4 w-4 text-red-600 shrink-0" />
                        <span>+91 97464 70555</span>
                      </a>
                      <a
                        href="mailto:info@dynatoursindia.com"
                        className="inline-flex items-center gap-2 hover:text-red-600 font-medium transition-colors"
                      >
                        <Mail className="h-4 w-4 text-red-600 shrink-0" />
                        <span>info@dynatoursindia.com</span>
                      </a>
                      {section.includeWebsiteInContact && (
                        <a
                          href="https://www.dynatours.com"
                          className="inline-flex items-center gap-2 hover:text-red-600 font-medium transition-colors"
                        >
                          <Globe className="h-4 w-4 text-red-600 shrink-0" />
                          <span>www.dynatours.com</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500 text-center sm:text-left">
              Have questions? Our travel support team is ready to assist you.
            </p>
            <Link
              href="/contact-us"
              className="inline-flex items-center gap-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold px-6 py-2.5 transition-colors shadow-sm"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
