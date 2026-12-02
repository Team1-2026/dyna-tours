'use client';

import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { BlogPost } from '@/data/homeData';

interface LatestBlogsProps {
  blogs?: BlogPost[];
}

export const LatestBlogs: React.FC<LatestBlogsProps> = () => {
  return (
    <section className="bg-slate-50 py-12 text-slate-900 relative border-t border-slate-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 md:px-10 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-600">
                TRAVEL INSPIRATION & GUIDES
              </span>
              <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
                Explore Our Travel Stories & Guides
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 font-normal">
                Discover firsthand destination stories, holiday itineraries, and expert travel tips on our official blog.
              </p>
            </div>
          </div>

          <a
            href="https://dynatours.blogspot.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-red-600/25 transition-all hover:scale-105 hover:from-red-500 hover:to-rose-500 shrink-0"
          >
            <span>Visit Our Blog</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
