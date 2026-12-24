import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ServiceItem } from '../types';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LinearIsometricVisual, SERVICE_ACCENTS } from './services/ServiceVisuals';
import { cn } from '../lib/utils';

export const ServicesSection: React.FC = () => {
  const { t, setActiveView, services } = useApp();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  const handleRequestService = () => {
    setSelectedService(null);
    setActiveView('booking');
    setTimeout(() => {
      const el = document.getElementById('booking');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <section id="services" className="relative bg-[#0d1025] py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header (Linear style) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-14 sm:mb-20"
        >
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#62666d] mb-3">
            KABİLİYETLER & SİSTEMLER
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.12] text-[#f7f8f8] text-balance">
            {t.services.sectionTitle}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#8a8f98] leading-relaxed">
            {t.services.sectionSubtitle}
          </p>
        </motion.div>

        {/* 3-Column Linear Architectural Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-white/[0.08]">
          {services.map((srv, idx) => {
            const figNumber = `FIG 0.${Number(srv.number) || idx + 1}`;
            const colIndex = idx % 3;
            const isLastRow = idx >= services.length - (services.length % 3 || 3);
            const accent = SERVICE_ACCENTS[srv.category] ?? SERVICE_ACCENTS.web;

            return (
              <motion.article
                key={srv.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setSelectedService(srv)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedService(srv);
                  }
                }}
                className={cn(
                  'relative flex flex-col justify-between px-6 py-8 sm:px-8 sm:py-10 cursor-pointer focus-visible:outline-none',
                  // Hairline column & row dividers matching Linear homepage
                  !isLastRow && 'border-b border-white/[0.08]',
                  idx < services.length - 1 && 'max-md:border-b max-md:border-white/[0.08]',
                  colIndex !== 2 && 'md:border-r md:border-white/[0.08]'
                )}
              >
                {/* Top Figure Label */}
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#62666d]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    {figNumber}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#5c6068]" />
                </div>

                {/* Isometric 3D Glass Stage */}
                <div className="relative my-6 sm:my-8 h-52 sm:h-60 flex items-center justify-center">
                  <LinearIsometricVisual category={srv.category} />
                </div>

                {/* Bottom Editorial Copy */}
                <div>
                  <h3 className="text-[16px] sm:text-[17px] font-semibold text-[#f7f8f8] tracking-tight">
                    {srv.title.tr}
                  </h3>
                  <p className="mt-2 text-[13px] sm:text-[14px] text-[#8a8f98] leading-relaxed line-clamp-3">
                    {srv.shortDesc.tr}
                  </p>

                  <div className="mt-5 pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono text-[#62666d]">
                    <span>
                      {t.services.startingFrom}{' '}
                      <span className="text-[#d0d6e0]">
                        {srv.startingPrice}
                      </span>
                    </span>
                    <span className="text-[#8a8f98]">
                      Detaylar →
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      <AnimatePresence>
        {selectedService && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050714]/75 backdrop-blur-md"
            onClick={() => setSelectedService(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative overflow-hidden bg-[#0d1025]/85 backdrop-blur-2xl border border-white/[0.16] rounded-none max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              {/* Subtle #ef223a ambient corner glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-55"
                style={{
                  backgroundImage:
                    'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.38), rgba(239, 34, 58, 0))',
                }}
              />

              <button
                onClick={() => setSelectedService(null)}
                className="absolute top-5 right-5 z-10 text-[#c4cad4] hover:text-white p-2 rounded-none border border-white/[0.14] bg-white/[0.05] hover:bg-white/[0.12] hover:border-white/[0.24] transition-colors cursor-pointer"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative">
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#c4cad4] border border-white/[0.14] bg-white/[0.05] px-2.5 py-1 mb-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ef223a] shadow-[0_0_10px_rgba(239,34,58,0.85)]" />
                  <span>FIG 0.{Number(selectedService.number) || 1}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#f7f8f8] tracking-tight pr-10">
                  {selectedService.title.tr}
                </h3>

                <p className="text-sm sm:text-base text-[#c4cad4]/80 leading-relaxed mt-2.5">
                  {selectedService.longDesc.tr}
                </p>

                {/* Deliverables List */}
                <div className="mt-6 pt-5 border-t border-white/[0.12]">
                  <h4 className="text-[11px] uppercase tracking-[0.16em] text-[#8a8f98] font-semibold mb-3 font-mono">
                    {t.services.deliverablesTitle}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedService.deliverables.tr.map((d, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#f7f8f8] bg-white/[0.04] p-3 rounded-none border border-white/[0.12]"
                      >
                        <Check className="w-4 h-4 text-[#ef223a] shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Stack Metadata */}
                <div className="mt-5 pt-4 border-t border-white/[0.12]">
                  <h4 className="text-[11px] uppercase tracking-[0.16em] text-[#8a8f98] font-semibold mb-2.5 font-mono">
                    {t.services.techStackTitle}
                  </h4>
                  <div className="flex flex-wrap gap-2 text-xs font-mono">
                    {selectedService.technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-white/[0.04] rounded-none border border-white/[0.12] text-[#c4cad4]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Price & Duration Strip */}
                <div className="mt-6 pt-5 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-[#8a8f98] space-y-1">
                    <div>
                      {t.services.estDuration}{' '}
                      <span className="text-[#f7f8f8] font-medium font-mono">{selectedService.duration.tr}</span>
                    </div>
                    <div>
                      {t.services.startingFrom}{' '}
                      <span className="text-white font-bold font-mono text-sm">{selectedService.startingPrice}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleRequestService}
                    className="btn-linear-primary inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-none cursor-pointer"
                  >
                    <span>{t.services.requestQuoteForService}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
