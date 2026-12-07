'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FileCheck, Clock, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { VisaCountryCard } from '@/data/homeData';
import { formatPrice } from '@/lib/api';
import { getVisaFlagUrl, emojiToCountryCode, countryNameToCode } from '@/components/visa/VisaFlag';

interface VisaServicesSectionProps {
  countries: VisaCountryCard[];
  adminDescription?: string;
}

export const getCountryFlagUrl = (
  countryName: string,
  code?: string,
  flag?: string,
  flagUrl?: string,
  id?: string
): string => {
  if (flagUrl && !flagUrl.includes('/un.png') && !flagUrl.includes('/gl.png')) {
    return flagUrl;
  }
  const codeHint = code && code.length === 2 && code.toLowerCase() !== 'gl' && code.toLowerCase() !== 'un'
    ? code.toLowerCase()
    : undefined;
  const resolved = getVisaFlagUrl(flag || codeHint, countryName || id);
  if (!resolved.includes('/un.png')) {
    return resolved;
  }
  if (id) {
    const fromId = emojiToCountryCode(flag) || countryNameToCode(id);
    if (fromId) return `https://flagcdn.com/w160/${fromId}.png`;
  }
  return resolved;
};

export const getVisaCountryDetailUrl = (item: VisaCountryCard): string => {
  if (item.urlSlug) return `/visa/${item.urlSlug}`;
  
  // If item.id is a string slug (e.g. 'singapore', 'newzealand', 'vietnam', 'japan', 'cambodia', 'malaysia')
  if (item.id && isNaN(Number(item.id))) {
    return `/visa/${item.id}`;
  }

  // Slugify country name
  const name = item.country || '';
  const cleanSlug = name
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return `/visa/${cleanSlug || item.id}`;
};

export const VisaServicesSection: React.FC<VisaServicesSectionProps> = ({
  countries,
  adminDescription = 'Hassle-free international visa processing with 99.4% approval rate and dedicated visa concierge.',
}) => {
  return (
    <section className="bg-white py-20 text-slate-900 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-red-600">
              <ShieldCheck className="h-4 w-4 text-red-600" />
              <span>TRAVEL WITHOUT WORRIES</span>
            </div>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl text-[#0C2745]">
              Visa Services
            </h2>
            <p className="mt-3 text-sm text-slate-600 max-w-xl">
              {adminDescription}
            </p>
          </div>

          <Link
            href="/visa"
            className="inline-flex items-center gap-2 rounded-full border border-[#0C2745]/30 bg-blue-50/80 px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#0C2745] backdrop-blur-md transition-all hover:bg-[#0C2745] hover:text-white shadow-sm"
          >
            <span>Explore more visa services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Visa Countries Responsive Grid (Limited to 2 rows / 6 cards max) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {countries.slice(0, 6).map((item, idx) => {
            const flagUrl = getCountryFlagUrl(item.country, item.code, item.flag, item.flagUrl, item.id);
            const visaUrl = getVisaCountryDetailUrl(item);
            const isShowPrice = item.showPrice !== false && Boolean(item.startingPrice) && item.startingPrice.trim() !== '' && item.startingPrice.trim() !== '0';

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                whileHover={{ y: -6 }}
                className="group relative flex flex-col justify-between rounded-3xl border border-[#0C2745]/20 bg-[#0C2745] p-6 text-white shadow-xl transition-all duration-300 hover:border-red-500/50 hover:shadow-2xl hover:shadow-[#0C2745]/20"
              >
                <div>
                  {/* Flag & Popular Tag */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Link href={visaUrl} className="block shrink-0">
                        <img
                          src={flagUrl}
                          alt={`${item.country} flag`}
                          width={48}
                          height={36}
                          loading="lazy"
                          decoding="async"
                          className="h-9 w-12 rounded-lg object-cover shadow-sm border border-white/20 transition-transform duration-300 group-hover:scale-105"
                        />
                      </Link>
                      <div>
                        <Link href={visaUrl} className="block">
                          <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                            {item.country}
                          </h3>
                        </Link>
                        <span className="text-xs font-medium text-slate-300">
                          {item.visaType}
                        </span>
                      </div>
                    </div>
                    {item.popular && (
                      <span className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white shadow-md">
                        Popular
                      </span>
                    )}
                  </div>

                  {/* Info List */}
                  <div className="mt-6 space-y-2.5 pt-4 border-t border-white/10 text-xs text-slate-300">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-amber-400" />
                        Processing Time
                      </span>
                      <span className="font-semibold text-white">{item.processingTime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        Documentation
                      </span>
                      <span className="font-semibold text-emerald-400">Assistance Included</span>
                    </div>
                  </div>
                </div>

                {/* Price & Apply Button */}
                <div className={`mt-6 flex items-center ${isShowPrice ? 'justify-between' : 'justify-end'} pt-4 border-t border-white/10`}>
                  {isShowPrice && (
                    <div>
                      <span className="block text-[10px] uppercase font-semibold text-slate-400">Starting From</span>
                      <span className="text-xl font-extrabold text-white">{formatPrice(item.startingPrice)}</span>
                    </div>
                  )}

                  <Link
                    href={visaUrl}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-red-600/30 transition-all hover:from-red-500 hover:to-rose-500 group-hover:scale-105"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Explore More Visa Services Button */}
        <div className="mt-12 flex justify-center">
          <Link
            href="/visa"
            className="inline-flex items-center gap-2 rounded-full bg-[#0C2745] px-8 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg transition-all duration-300 hover:bg-red-600 hover:scale-105"
          >
            <span>Explore more visa services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
