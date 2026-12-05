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
    <section id="services" className="relative bg-[#050506] py-24 sm:py-32">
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
            onClick={() => setSelectedService(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0a0b0e] border border-white/[0.12] rounded-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative"
            >
              <button
                onClick={() => setSelectedService(null)}
                className="absolute top-5 right-5 text-[#8a8f98] hover:text-white p-1.5 rounded-lg hover:bg-white/[0.08] transition-colors cursor-pointer"
                aria-label="Kapat"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="font-mono text-[11px] tracking-[0.14em] text-[#62666d] mb-2">
                FIG 0.{Number(selectedService.number) || 1}
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-[#f7f8f8] tracking-tight pr-8">
                {selectedService.title.tr}
              </h3>

              <p className="text-sm sm:text-base text-[#8a8f98] leading-relaxed mt-2.5">
                {selectedService.longDesc.tr}
              </p>

              {/* Deliverables List */}
              <div className="mt-6 pt-5 border-t border-white/[0.08]">
                <h4 className="text-xs uppercase tracking-wider text-[#8a8f98] font-semibold mb-3 font-mono">
                  {t.services.deliverablesTitle}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedService.deliverables.tr.map((d, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#f7f8f8] bg-white/[0.02] p-2.5 rounded-lg border border-white/[0.06]"
                    >
                      <Check className="w-4 h-4 text-white/75 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack Unboxed Metadata */}
              <div className="mt-5 pt-4 border-t border-white/[0.08]">
                <h4 className="text-xs uppercase tracking-wider text-[#8a8f98] font-semibold mb-2 font-mono">
                  {t.services.techStackTitle}
                </h4>
                <div className="flex flex-wrap gap-2 text-xs font-mono text-[#8a8f98]">
                  {selectedService.technologies.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-white/[0.04] rounded border border-white/[0.08] text-[#f7f8f8]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Price & Duration Strip */}
              <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#8a8f98] space-y-0.5">
                  <div>
                    {t.services.estDuration}{' '}
                    <span className="text-white font-medium">{selectedService.duration.tr}</span>
                  </div>
                  <div>
                    {t.services.startingFrom}{' '}
                    <span className="text-white font-bold font-mono">{selectedService.startingPrice}</span>
                  </div>
                </div>

                <button
                  onClick={handleRequestService}
                  className="btn-linear-primary px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
                >
                  {t.services.requestQuoteForService}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
