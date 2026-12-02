'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Search, Phone, Mail, ArrowRight } from 'lucide-react';

export interface FaqItem {
  number: number;
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
}

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [openNumbers, setOpenNumbers] = useState<number[]>([1]);

  const filteredItems = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q)
    );
  });

  const toggleItem = (num: number) => {
    setOpenNumbers((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  const allExpanded =
    filteredItems.length > 0 &&
    filteredItems.every((item) => openNumbers.includes(item.number));

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenNumbers([]);
    } else {
      setOpenNumbers(filteredItems.map((item) => item.number));
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Search & Expand Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions (e.g. visa, booking, payment, flights)..."
            className="w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
          />
        </div>
        <button
          type="button"
          onClick={handleToggleAll}
          className="rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100 transition-colors shrink-0 shadow-sm"
        >
          {allExpanded ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      {/* FAQ Items */}
      {filteredItems.length > 0 ? (
        <div className="space-y-3.5">
          {filteredItems.map((item) => {
            const isOpen = openNumbers.includes(item.number) || searchQuery.trim().length > 0;
            return (
              <div
                key={item.number}
                className={`rounded-2xl border bg-white transition-all duration-200 ${
                  isOpen
                    ? 'border-red-200 shadow-md shadow-slate-200/60'
                    : 'border-slate-200/90 shadow-sm hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.number)}
                  aria-expanded={isOpen}
                  className="w-full flex items-start justify-between gap-4 p-5 sm:p-6 text-left"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold mt-0.5 ${
                        isOpen
                          ? 'bg-red-600 text-white'
                          : 'bg-slate-100 text-[#0c2745]'
                      }`}
                    >
                      {item.number}
                    </span>
                    <span className="text-base sm:text-[17px] font-bold text-[#0c2745] leading-snug">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 shrink-0 mt-1 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-red-600' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 pl-[3.65rem] sm:pl-[4.1rem]">
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
          <p className="text-base font-semibold text-slate-700">
            No matching questions found for &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 text-xs font-bold text-red-600 hover:underline"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Need More Assistance CTA */}
      <div className="mt-12 rounded-3xl bg-[#0c2745] text-white p-7 sm:p-10 relative overflow-hidden shadow-lg">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at top right, rgba(231, 40, 43, 0.25), transparent 60%)',
          }}
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Need more assistance?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
              Contact Dyna Tours India and let us help you plan your next adventure.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-200">
              <a
                href="tel:+919846150005"
                className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors font-medium"
              >
                <Phone className="h-3.5 w-3.5 text-amber-300" />
                <span>+91 9846150005</span>
              </a>
              <a
                href="tel:+919746470555"
                className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors font-medium"
              >
                <Phone className="h-3.5 w-3.5 text-amber-300" />
                <span>+91 9746470555</span>
              </a>
              <a
                href="mailto:info@dynatoursindia.com"
                className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors font-medium"
              >
                <Mail className="h-3.5 w-3.5 text-amber-300" />
                <span>info@dynatoursindia.com</span>
              </a>
            </div>
          </div>

          <Link
            href="/contact-us"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 hover:bg-red-700 text-white px-7 py-3.5 text-sm font-bold shadow-md transition-colors shrink-0"
          >
            <span>Contact Our Team</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
