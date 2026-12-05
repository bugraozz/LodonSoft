import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Globe,
  Images,
  Layers,
  Lock,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../types';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  closeLabel: string;
  onClose: () => void;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1400&auto=format&fit=crop';

const formatHost = (url?: string, fallback?: string) => {
  if (!url) return fallback || 'lodonsoft.com';
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
};

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  closeLabel,
  onClose,
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const galleryImages = useMemo(() => {
    if (!project) return [];
    const merged = [project.image, ...(project.gallery ?? [])]
      .map((src) => src?.trim())
      .filter((src): src is string => Boolean(src));
    return Array.from(new Set(merged));
  }, [project]);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (galleryImages.length > 1 && e.key === 'ArrowRight') {
        setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
      } else if (galleryImages.length > 1 && e.key === 'ArrowLeft') {
        setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, galleryImages.length, onClose]);

  const metricsList = useMemo(() => {
    if (!project) return [];
    return project.metrics.tr
      .split('·')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 3);
  }, [project]);

  const hasMultipleImages = galleryImages.length > 1;
  const activeSrc = galleryImages[activeImageIdx] || project?.image || FALLBACK_IMAGE;
  const shortTitle = project?.title.split(' – ')[0]?.trim() || project?.title || '';

  const goPrev = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const goNext = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center md:p-6 lg:p-8 bg-black/85 backdrop-blur-xl"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col w-full max-w-6xl h-[100svh] md:h-[min(86svh,680px)] overflow-hidden bg-[#08090d] md:border md:border-white/[0.1] md:rounded-none shadow-[0_50px_140px_-20px_rgba(0,0,0,0.98),inset_0_1px_0_rgba(255,255,255,0.08)]"
          >
            {/* Top Safari Window Chrome */}
            <div className="relative z-20 flex h-11 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#14151a] px-4 sm:px-5 select-none">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={closeLabel}
                    className="group/dot h-3 w-3 rounded-full bg-[#FF5F57] ring-1 ring-inset ring-black/15 flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                  >
                    <X className="w-2 h-2 text-black/70 opacity-0 group-hover/dot:opacity-100 transition-opacity" />
                  </button>
                  <span className="h-3 w-3 rounded-full bg-[#FEBC2E] ring-1 ring-inset ring-black/15" />
                  <span className="h-3 w-3 rounded-full bg-[#28C840] ring-1 ring-inset ring-black/15" />
                </div>
                <span className="hidden lg:inline-block truncate text-xs font-medium text-zinc-400">
                  {shortTitle}
                </span>
              </div>

              <div className="flex min-w-0 flex-1 max-w-md items-center justify-center gap-1.5 rounded-none border border-white/[0.07] bg-white/[0.04] px-3 py-1 text-[11px] font-mono text-[#a1a5ad]">
                <Lock className="w-3 h-3 shrink-0 text-[#62666d]" />
                <span className="truncate">{formatHost(project.demoUrl, project.client)}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {hasMultipleImages && (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8a8f98] px-2 py-0.5 rounded-none bg-white/[0.03] border border-white/[0.06]">
                    {String(activeImageIdx + 1).padStart(2, '0')} /{' '}
                    {String(galleryImages.length).padStart(2, '0')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-none text-[#8a8f98] hover:text-white hover:bg-white/[0.08] border border-transparent hover:border-white/[0.08] transition-colors cursor-pointer"
                  aria-label={closeLabel}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Single-Screen Split Body (No Scroll) */}
            <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-12 overflow-hidden">
              {/* Left Column: Visual Showcase / Multi-Image Gallery */}
              <div className="md:col-span-7 flex flex-col min-h-0 shrink-0 md:shrink bg-[#050506] border-b md:border-b-0 md:border-r border-white/[0.08]">
                <div className="relative h-[22svh] sm:h-[28svh] md:h-auto md:flex-1 md:min-h-0 w-full overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeSrc}
                      src={activeSrc}
                      alt={`${project.title} (${activeImageIdx + 1}/${galleryImages.length})`}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0.35, scale: 1.01 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.35 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                      }}
                      className="h-full w-full object-cover object-top"
                    />
                  </AnimatePresence>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050506]/70 via-transparent to-black/20"
                  />

                  {/* Top-left Category Badge */}
                  <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-2 rounded-none border border-white/[0.12] bg-black/70 px-2.5 py-1 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-zinc-200 backdrop-blur-md">
                    <span className="size-1.5 rounded-full bg-white" />
                    <span>{project.categoryLabel.tr}</span>
                    <span className="text-white/30">·</span>
                    <span>{project.year}</span>
                  </div>

                  {/* Gallery Prev / Next */}
                  {hasMultipleImages && (
                    <>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Önceki görsel"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-none bg-black/65 hover:bg-black/90 border border-white/[0.16] text-white backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Sonraki görsel"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-none bg-black/65 hover:bg-black/90 border border-white/[0.16] text-white backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Compact Thumbnail Bar (only when multiple images exist) */}
                {hasMultipleImages && (
                  <div className="shrink-0 flex items-center gap-2 px-3 sm:px-4 py-1.5 md:py-2.5 bg-[#0a0b10] border-t border-white/[0.06] overflow-x-auto">
                    <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.14em] text-[#62666d] pr-1 shrink-0">
                      <Images className="w-3.5 h-3.5" />
                    </span>
                    {galleryImages.map((imgUrl, idx) => {
                      const isActive = idx === activeImageIdx;
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIdx(idx)}
                          className={`relative shrink-0 w-12 sm:w-14 md:w-16 aspect-[16/10] rounded-none overflow-hidden border transition-all cursor-pointer ${
                            isActive
                              ? 'border-white ring-1 ring-white/30 opacity-100'
                              : 'border-white/[0.1] opacity-45 hover:opacity-85 hover:border-white/25'
                          }`}
                          aria-label={`Görsel ${idx + 1}`}
                        >
                          <img
                            src={imgUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE;
                            }}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: Compact Case Study Details */}
              <div className="md:col-span-5 flex-1 min-h-0 flex flex-col justify-between px-4 py-2.5 sm:px-6 md:py-5 gap-2 md:gap-3.5 overflow-hidden">
                {/* Title & Summary */}
                <div>
                  <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.15em] text-[#8a8f98]">
                    <span className="truncate">{project.client}</span>
                    <span className="text-white/25">•</span>
                    <span>{project.year}</span>
                  </div>
                  <h3 className="mt-0.5 md:mt-1 text-base sm:text-xl lg:text-2xl font-bold tracking-tight text-white leading-snug line-clamp-2">
                    {project.title}
                  </h3>
                  <p className="mt-1 md:mt-1.5 text-[11px] sm:text-xs md:text-[13px] leading-snug md:leading-relaxed text-[#a1a5ad] line-clamp-2 md:line-clamp-3">
                    {project.summary.tr}
                  </p>
                </div>

                {/* Compact Monochrome KPI Strip */}
                {metricsList.length > 0 && (
                  <div className="grid grid-cols-1 gap-px bg-white/[0.08] border border-white/[0.08] rounded-none overflow-hidden shrink-0">
                    {metricsList.map((metric, idx) => (
                      <div
                        key={idx}
                        className="bg-[#0b0c11] px-3 py-1.5 md:px-3.5 md:py-2 flex items-center gap-2"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-white/80 shrink-0" />
                        <span className="text-[11px] md:text-xs font-mono font-medium text-zinc-100 truncate">
                          {metric}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Architecture Brief */}
                <div className="bg-white/[0.02] border border-white/[0.07] rounded-none p-2.5 md:p-3.5 min-h-0">
                  <h4 className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.15em] text-[#8a8f98] mb-1 md:mb-1.5 flex items-center gap-1.5">
                    <Layers className="w-3 h-3 md:w-3.5 md:h-3.5 text-white/70 shrink-0" />
                    <span>
                      Mimari Yaklaşım & Çözüm
                    </span>
                  </h4>
                  <p className="text-[11px] sm:text-xs md:text-[13px] text-zinc-300 leading-snug md:leading-relaxed line-clamp-3 md:line-clamp-4">
                    {project.caseStudy.tr}
                  </p>
                </div>

                {/* Tech Stack */}
                <div className="shrink-0">
                  <h4 className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.15em] text-[#8a8f98] mb-1.5 flex items-center gap-1.5">
                    <Cpu className="w-3 h-3 md:w-3.5 md:h-3.5 text-white/70 shrink-0" />
                    <span>Teknoloji Yığını</span>
                  </h4>
                  <div className="flex flex-wrap gap-1 md:gap-1.5">
                    {project.technologies.slice(0, 6).map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 md:px-2.5 md:py-1 bg-white/[0.04] rounded-none border border-white/[0.08] text-[10px] md:text-[11px] font-mono text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="shrink-0 flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0a0b10] px-4 sm:px-6 py-3">
              <div className="hidden md:flex items-center gap-3 text-[11px] font-mono text-[#62666d]">
                <span>ESC · {closeLabel}</span>
                {hasMultipleImages && (
                  <>
                    <span className="text-white/15">|</span>
                    <span>
                      ← → · Görseller arası geçiş
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 w-full md:w-auto md:ml-auto">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-linear-primary flex-1 md:flex-none justify-center px-4 py-2 text-xs font-semibold rounded-none inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Canlı Projeyi Ziyaret Et</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-linear-secondary px-5 py-2 text-xs font-semibold rounded-none cursor-pointer"
                >
                  {closeLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
