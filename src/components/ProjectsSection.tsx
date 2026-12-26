import React, { useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronsDown, ChevronsRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectDeck, type Project } from './ui/project-deck';
import { ProjectDetailModal } from './ProjectDetailModal';

export const ProjectsSection: React.FC = () => {
  const { t, portfolioProjects, selectedCaseStudy, setSelectedCaseStudy } = useApp();

  const deckProjects = useMemo<Project[]>(
    () =>
      portfolioProjects.map((p) => ({
        id: p.id,
        // "Aura Fintech – Çok Para Birimli…" -> "Aura Fintech"
        name: p.title.split(' – ')[0]?.trim() || p.title,
        summary: p.summary.tr,
        url: p.demoUrl?.trim() || '#projects',
        display: p.demoUrl ? p.demoUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : p.client,
        image: p.image,
        accent: '#ffffff',
        meta: `${p.categoryLabel.tr} · ${p.year}`,
        client: p.client,
        year: p.year,
        category: p.categoryLabel.tr,
        metrics: p.metrics.tr
          .split('·')
          .map((m) => m.trim())
          .filter(Boolean),
        technologies: p.technologies,
      })),
    [portfolioProjects]
  );

  const handleSelectProject = useCallback(
    (project: Project) => {
      setSelectedCaseStudy(portfolioProjects.find((item) => item.id === project.id) ?? null);
    },
    [portfolioProjects, setSelectedCaseStudy]
  );

  return (
    <section id="projects" className="relative bg-[#0d1025] pt-24 sm:pt-28 overflow-x-clip">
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
            SEÇİLMİŞ ÇALIŞMALAR & PROJELER
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f7f8f8] tracking-tight text-balance">
            {t.projects.sectionTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#8a8f98] leading-relaxed">
            {t.projects.sectionSubtitle}
          </p>

          <div className="mt-6 flex md:hidden items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#9ca3af]">
            <ChevronsRight className="w-4 h-4 text-[#9ca3af]" />
            <span>Yana kaydırarak projeleri keşfedin</span>
          </div>
          <div className="mt-6 hidden md:flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#9ca3af]">
            <ChevronsDown className="w-4 h-4 animate-bounce text-[#9ca3af]" />
            <span>Kaydırarak projeleri keşfedin</span>
          </div>
        </motion.div>
      </div>

      {/* Desktop: scroll-dealt deck · Mobile: native horizontal scroll-snap carousel */}
      <ProjectDeck
        projects={deckProjects}
        ground="#0d1025"
        className="mt-8"
        onSelect={handleSelectProject}
        selectLabel="Vaka Analizini Aç"
        visitLabel="Canlı Demo"
      />

      {/* Case Study Detail Modal */}
      <ProjectDetailModal
        project={selectedCaseStudy}
        closeLabel={t.projects.closeModal}
        onClose={() => setSelectedCaseStudy(null)}
      />
    </section>
  );
};
