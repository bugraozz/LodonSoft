import React from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BackgroundBeams } from '@aceternity/ui';

export const Hero: React.FC = () => {
  const { t, setActiveView } = useApp();

  return (
    <section className="relative -mt-16 w-full min-h-screen min-h-[100dvh] flex flex-col justify-between items-center overflow-hidden linear-glow-hero px-4 pt-24 pb-8 sm:pt-28 sm:pb-12">
      {/* Top spacer to guarantee perfect optical vertical centering */}
      <div className="w-full h-4 hidden sm:block" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center my-auto w-full">
        {/* Minimalist Linear Kicker Badge */}

        {/* Centered Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight lg:tracking-[-0.04em] text-white leading-[1.08] text-balance max-w-4xl mx-auto"
        >
          {t.hero.title}
        </motion.h1>

        {/* Centered Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 text-base sm:text-lg lg:text-xl text-[#8a8f98] leading-relaxed max-w-2xl mx-auto font-normal text-balance"
        >
          {t.hero.subtitle}
        </motion.p>

        {/* Centered Primary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-3.5 pt-8"
        >
          <button
            onClick={() => {
              const el = document.getElementById('booking');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
              else setActiveView('booking');
            }}
            className="btn-linear-primary px-7 py-3.5 text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2.5 cursor-pointer shadow-[0_0_30px_rgba(255,255,255,0.12)] hover:shadow-[0_0_40px_rgba(255,255,255,0.22)]"
          >
            <Calendar className="w-4 h-4 text-black" />
            <span>{t.hero.ctaBooking}</span>
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('booking');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
              else setActiveView('booking');
            }}
            className="btn-linear-secondary px-7 py-3.5 text-xs sm:text-sm font-medium rounded-xl flex items-center gap-2.5 cursor-pointer"
          >
            <span>{t.hero.ctaQuote}</span>
            <ArrowRight className="w-4 h-4 text-[#8a8f98]" />
          </button>
        </motion.div>

      </div>

      {/* Subtle Scroll Down Indicator */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.5 }}
        onClick={() => {
          document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="relative z-10 pt-4 text-[#8a8f98] hover:text-white transition-colors flex flex-col items-center gap-1 cursor-pointer text-[11px] font-mono tracking-wider opacity-60 hover:opacity-100"
        aria-label="Aşağı kaydır"
      >
        <ChevronDown className="w-4 h-4 animate-bounce" />
      </motion.button>

      {/* Aceternity Background Beams (Clean static beams, without purple shooting streaks) */}
      <BackgroundBeams className="pointer-events-none opacity-85" />
    </section>
  );
};
