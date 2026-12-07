'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Award, Smile, Globe, ThumbsUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import { VideoModal } from './VideoModal';
import { StatCounter } from '@/data/homeData';
import ResolvedImage from '@/components/ResolvedImage';

interface AboutSectionProps {
  stats: StatCounter[];
  title?: string;
  subtitle?: string;
  description1?: string;
  description2?: string;
  videoThumbnail?: string;
  youtubeUrl?: string;
  yearsExperience?: number;
}

const getStatIcon = (iconName: string) => {
  switch (iconName) {
    case 'Award': return Award;
    case 'Smile': return Smile;
    case 'Globe': return Globe;
    case 'ThumbsUp': return ThumbsUp;
    default: return Award;
  }
};

const getYouTubeThumbnail = (url?: string) => {
  if (!url) return null;
  let videoId = '';
  if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0];
  } else if (url.includes('youtube.com/watch?v=')) {
    videoId = url.split('v=')[1]?.split('&')[0];
  }
  if (videoId) {
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  }
  return null;
};

export const AboutSection: React.FC<AboutSectionProps> = ({
  stats,
  title = 'About Dyna Tours India',
  subtitle = 'EXCELLENCE IN TRAVEL SINCE 2010',
  description1 = 'Dyna Tours India is a premier luxury travel management company dedicated to curating extraordinary, customized international holidays, heritage domestic tours, express visas, and corporate travel experiences.',
  description2 = 'With a passionate team of travel architects, 24/7 global concierge support, and direct partnerships with world-class airlines and luxury resorts, we ensure every journey is effortless, unforgettable, and tailored to your exact desires.',
  videoThumbnail,
  youtubeUrl = 'https://youtu.be/oH89HVptUpY',
  yearsExperience = 16,
}) => {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const ytThumbnail = getYouTubeThumbnail(youtubeUrl);
  const displayThumbnail = (videoThumbnail && !videoThumbnail.includes('unsplash.com'))
    ? videoThumbnail
    : (ytThumbnail || 'https://img.youtube.com/vi/oH89HVptUpY/maxresdefault.jpg');

  return (
    <>
      <section className="bg-[#0C2745] py-14 sm:py-20 lg:py-24 text-white relative overflow-hidden w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
            
            {/* Left Side: Video Thumbnail with Circular Play Button */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6 relative w-full min-w-0"
            >
              <div 
                onClick={() => setIsVideoOpen(true)}
                className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 shadow-2xl group cursor-pointer"
              >
                <div className="relative aspect-video w-full overflow-hidden">
                  <ResolvedImage
                    src={displayThumbnail}
                    alt={title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-neutral-950/30 to-transparent" />

                {/* Circular Play Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsVideoOpen(true);
                  }}
                  className="absolute inset-0 m-auto flex h-14 w-14 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-red-600/90 text-white shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-red-500 group-hover:shadow-red-600/40"
                  aria-label="Play Brand Video"
                >
                  <Play className="h-6 w-6 sm:h-8 sm:w-8 fill-white ml-0.5 sm:ml-1" />
                </button>

                {/* Experience Badge */}
                <div className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 flex items-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl bg-neutral-900/90 px-3 py-2 sm:p-4 border border-white/10 backdrop-blur-md">
                  <span className="text-xl sm:text-4xl font-extrabold text-amber-400 leading-none">{yearsExperience}+</span>
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-neutral-300 leading-snug">
                    Years of Travel<br />Excellence
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right Side: Content & Animated Counter Stats */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6 w-full min-w-0 flex flex-col justify-center"
            >
              <span className="block text-center lg:text-left text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.25em] text-red-500">
                {subtitle}
              </span>

              <h2 className="mt-2 text-center lg:text-left text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                {title}
              </h2>

              <p className="mt-4 text-center lg:text-left text-sm sm:text-[0.95rem] text-slate-300 leading-[1.7] font-normal max-w-2xl mx-auto lg:mx-0" style={{ fontFamily: 'var(--font-manrope), sans-serif' }}>
                {description1}
              </p>

              <p className="mt-3 text-center lg:text-left text-sm sm:text-[0.95rem] text-slate-300 leading-[1.7] font-normal max-w-2xl mx-auto lg:mx-0" style={{ fontFamily: 'var(--font-manrope), sans-serif' }}>
                {description2}
              </p>

              {/* Highlights */}
              <div 
                className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-sm sm:text-[0.95rem] font-medium text-slate-200 w-fit sm:w-full max-w-md sm:max-w-none mx-auto lg:mx-0"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-400" />
                  <span>Customized Itineraries</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-400" />
                  <span>24/7 On-Trip Assistance</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-400" />
                  <span>Best Price Guarantee</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-400" />
                  <span>Handpicked Luxury Stays</span>
                </div>
              </div>

              {/* Counter Statistics Grid */}
              <div className="mt-7 sm:mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-6 border-t border-white/10 w-full items-stretch">
                {stats.map((stat) => {
                  const Icon = getStatIcon(stat.iconName);
                  return (
                    <motion.div
                      key={stat.id}
                      initial={{ scale: 0.94, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45 }}
                      className="flex flex-col items-center justify-center text-center p-3 sm:p-3.5 rounded-2xl bg-neutral-900/60 border border-white/5 min-w-0"
                    >
                      <Icon className="h-5 w-5 text-amber-400 mx-auto mb-1 shrink-0" />
                      <div className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                        {stat.number}{stat.suffix}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1 leading-tight break-words">
                        {stat.label}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* CTA Button */}
              <div className="mt-7 sm:mt-8 flex justify-center lg:justify-start">
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-7 sm:px-8 py-3 sm:py-3.5 text-sm font-semibold text-white shadow-xl shadow-red-600/30 transition-all hover:scale-105 hover:from-red-500 hover:to-rose-500"
                >
                  <span>Read More About Us</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

            </motion.div>

          </div>

        </div>
      </section>

      {/* Video Modal */}
      <VideoModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
        videoUrl={youtubeUrl}
      />
    </>
  );
};
