import React from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowRight,
  CheckCircle2,
  ChevronsDown,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectDeck, type Project } from './ui/project-deck';

export const ProjectsSection: React.FC = () => {
  const { language, t, portfolioProjects, selectedCaseStudy, setSelectedCaseStudy } = useApp();

  const deckProjects: Project[] = portfolioProjects.map((p) => ({
    id: p.id,
    // "Aura Fintech – Çok Para Birimli…" -> "Aura Fintech"
    name: p.title.split(' – ')[0]?.trim() || p.title,
    summary: p.summary[language],
    url: p.demoUrl?.trim() || '#projects',
    display: p.demoUrl ? p.demoUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : p.client,
    image: p.image,
    accent: '#ffffff',
    meta: `${p.categoryLabel[language]} · ${p.year}`,
  }));

  return (
    <section id="projects" className="relative bg-[#050506] pt-24 sm:pt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <div className="text-xs uppercase tracking-widest text-[#8a8f98] font-semibold mb-2">
            {language === 'tr' ? 'SEÇİLMİŞ ÇALIŞMALAR & PROJELER' : 'SELECTED WORKS & PROJECTS'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f7f8f8] tracking-tight text-balance">
            {t.projects.sectionTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#8a8f98] leading-relaxed">
            {t.projects.sectionSubtitle}
          </p>

          <div className="mt-7 hidden items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#5c6068] sm:flex">
            <ChevronsDown className="w-4 h-4 animate-bounce text-[#8a8f98]" />
            <span>{language === 'tr' ? 'Kaydırarak projeleri keşfedin' : 'Scroll to explore the work'}</span>
          </div>
        </motion.div>
      </div>

      {/* Full-screen, scroll-dealt project deck */}
      <ProjectDeck
        projects={deckProjects}
        ground="#050506"
        className="mt-10"
        onSelect={(project) =>
          setSelectedCaseStudy(portfolioProjects.find((item) => item.id === project.id) ?? null)
        }
        selectLabel={language === 'tr' ? 'Vaka analizini aç' : 'Open case study'}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[8vh] pb-24">
          <div className="flex flex-col gap-6 border-t border-white/[0.08] pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs uppercase tracking-widest text-[#8a8f98] font-semibold mb-2">
                {language === 'tr' ? 'SIRADAKİ PROJE' : 'THE NEXT ONE'}
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#f7f8f8] tracking-tight">
                {language === 'tr' ? 'Sıradaki başarı hikayesi sizin olsun.' : 'Let your success story be next.'}
              </h3>
            </div>
            <a
              href="#booking"
              className="btn-linear-primary inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl px-5 py-3 text-sm font-semibold sm:self-auto"
            >
              <span>{language === 'tr' ? 'Projenizi Anlatın' : 'Start a Project'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </ProjectDeck>

      {/* Case Study Detail Modal */}
      <AnimatePresence>
        {selectedCaseStudy && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
            onClick={() => setSelectedCaseStudy(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0b0c11] border border-white/[0.12] rounded-3xl max-w-3xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedCaseStudy(null)}
                className="absolute top-5 right-5 text-zinc-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer z-20"
                aria-label="Kapat"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Image Header */}
              <div className="rounded-2xl overflow-hidden bg-black/50 mb-6 border border-white/10 relative">
                <div className="relative aspect-16/9 overflow-hidden">
                  <img
                    src={selectedCaseStudy.image}
                    alt={selectedCaseStudy.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop';
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#0b0c11] via-transparent to-transparent opacity-80" />

                  {/* Floating tags */}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-white text-xs font-mono">
                      {selectedCaseStudy.client}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                      {selectedCaseStudy.year}
                    </span>
                  </div>

                  {selectedCaseStudy.demoUrl && (
                    <div className="absolute bottom-4 right-4">
                      <a
                        href={selectedCaseStudy.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white text-black hover:bg-zinc-200 px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 shadow-xl transition-colors cursor-pointer"
                      >
                        <Globe className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'tr' ? 'Canlı Projeyi Ziyaret Et' : 'Visit Live Project'}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-zinc-600" />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Title & Metadata */}
              <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2 font-mono">
                <span className="text-emerald-400 font-semibold">{selectedCaseStudy.categoryLabel[language]}</span>
                <span>•</span>
                <span>{selectedCaseStudy.client}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 tracking-tight">
                {selectedCaseStudy.title}
              </h3>

              {/* Quantified Metrics Highlight */}
              <div className="p-4 sm:p-5 bg-white/[0.025] border border-white/[0.08] rounded-2xl mb-6">
                <div className="flex items-center gap-2 mb-3 text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                  <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{language === 'tr' ? 'Ölçülebilir Çıktılar & Kazanımlar' : 'Measurable Outcomes & ROI'}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {selectedCaseStudy.metrics[language].split('·').map((metric, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-mono px-3.5 py-2 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 text-emerald-300 flex items-center gap-2 font-medium"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{metric.trim()}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Case Study Details */}
              <div className="space-y-5 text-sm text-zinc-300 leading-relaxed">
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-white font-semibold mb-2 flex items-center gap-2 font-mono">
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{language === 'tr' ? 'Mimari Yaklaşım & Çözüm Stratejisi' : 'Architecture & Solution Strategy'}</span>
                  </h4>
                  <div className="text-zinc-300 bg-white/[0.02] p-4 rounded-xl border border-white/[0.06] leading-relaxed">
                    {selectedCaseStudy.caseStudy[language]}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs uppercase tracking-wider text-white font-semibold mb-2 flex items-center gap-2 font-mono">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{language === 'tr' ? 'Proje Özeti & İş Kapsamı' : 'Project Summary'}</span>
                  </h4>
                  <p className="text-zinc-400 leading-relaxed">
                    {selectedCaseStudy.summary[language]}
                  </p>
                </div>
              </div>

              {/* Technologies */}
              <div className="mt-6 pt-5 border-t border-white/[0.08]">
                <h4 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-3 font-mono flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-white/60" />
                  <span>{language === 'tr' ? 'Kullanılan Teknolojiler' : 'Technologies & Infrastructure'}</span>
                </h4>
                <div className="flex flex-wrap gap-2 text-xs font-mono">
                  {selectedCaseStudy.technologies.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-white/[0.04] rounded-lg border border-white/[0.08] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Close Button at bottom */}
              <div className="mt-8 pt-5 border-t border-white/[0.08] flex items-center justify-end">
                <button
                  onClick={() => setSelectedCaseStudy(null)}
                  className="px-6 py-2.5 text-sm font-semibold rounded-xl bg-white text-black hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  {t.projects.closeModal}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
