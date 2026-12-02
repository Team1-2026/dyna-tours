'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';
import { HeroSlide } from '@/data/homeData';
import { getImageUrl } from '@/lib/api';

interface HeroBannerProps {
  slides: HeroSlide[];
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ slides }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, slides.length, nextSlide]);

  if (!slides || slides.length === 0) return null;

  const currentSlide = slides[currentIndex];

  return (
    <section 
      className="relative w-full h-auto md:h-[520px] md:min-h-[520px] lg:h-[85vh] lg:min-h-[600px] lg:max-h-[840px] overflow-hidden bg-[#0C2745] text-white select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Mobile / Small-Device Uncropped Slide Media */}
      <div className="block md:hidden relative w-full aspect-[16/9] overflow-hidden bg-slate-950">
        {currentSlide.bgVideo ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
            src={getImageUrl(currentSlide.bgVideo)}
          />
        ) : (
          <img
            src={getImageUrl(currentSlide.bgImage)}
            alt={currentSlide.title}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {/* Desktop / Tablet Background Image / Video Slides with Fade Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
          className="hidden md:block absolute inset-0 z-0"
        >
          {currentSlide.bgVideo ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
              src={getImageUrl(currentSlide.bgVideo)}
            />
          ) : (
            <div
              className="h-full w-full bg-cover bg-center bg-no-repeat transition-all duration-1000"
              style={{ backgroundImage: `url('${getImageUrl(currentSlide.bgImage)}')` }}
            />
          )}
          {/* Multi-layered Premium Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/50 to-neutral-950/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/80 via-neutral-950/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Hero Content Overlay */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-center bg-gradient-to-b from-[#0C2745] to-slate-950 md:bg-none px-4 sm:px-6 lg:px-8 pt-6 pb-14 md:h-full md:py-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id + '-content'}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            {/* Tag / Badge */}
            {currentSlide.badge && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 sm:px-4 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold tracking-wider text-amber-300 uppercase backdrop-blur-md"
              >
                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-400" />
                <span>{currentSlide.badge}</span>
              </motion.div>
            )}

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-[11px] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-teal-400 uppercase sm:text-sm"
            >
              {currentSlide.subtitle}
            </motion.p>

            {/* Main Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-2 sm:mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl leading-[1.15]"
            >
              {currentSlide.title}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-3 sm:mt-4 text-sm text-neutral-300 sm:text-lg lg:text-xl font-light leading-relaxed max-w-2xl line-clamp-3 sm:line-clamp-none"
            >
              {currentSlide.description}
            </motion.p>

            {/* Call to Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto"
            >
              <Link
                href={currentSlide.primaryCtaLink}
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-red-600 to-rose-700 px-6 sm:px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold text-white shadow-xl shadow-red-600/30 transition-all duration-300 hover:scale-105 hover:from-red-500 hover:to-rose-600 focus:outline-none"
              >
                <span>{currentSlide.primaryCtaText}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                href={currentSlide.secondaryCtaLink}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 sm:px-7 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 hover:border-white/40 focus:outline-none"
              >
                <span>{currentSlide.secondaryCtaText}</span>
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls (Desktop/Tablet) */}
      <div className="hidden sm:flex absolute bottom-10 right-8 z-20 items-center gap-4">
        {/* Navigation Arrows */}
        <div className="flex items-center gap-2">
          <button
            onClick={prevSlide}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-black hover:scale-110"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={nextSlide}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-black hover:scale-110"
            aria-label="Next Slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Slide Counter Indicator */}
        <div className="hidden sm:block text-xs font-mono text-neutral-400 tracking-widest pl-2 border-l border-white/20">
          <span className="text-white font-bold">0{currentIndex + 1}</span> / 0{slides.length}
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="absolute bottom-6 sm:bottom-10 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 sm:gap-2.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 sm:h-2.5 rounded-full transition-all duration-500 ${
              idx === currentIndex
                ? 'w-7 sm:w-8 bg-gradient-to-r from-red-500 to-amber-400'
                : 'w-2 sm:w-2.5 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
};
