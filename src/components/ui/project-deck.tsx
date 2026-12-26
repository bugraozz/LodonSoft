import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { cn } from '../../lib/utils';

export type Project = {
  id?: string;
  name: string;
  /** One sentence for screen readers & card copy: what the project is. */
  summary: string;
  url: string;
  /** Short address shown in the browser bar when the real one is long. */
  display?: string;
  /** A screenshot of the site, ideally 16:9. */
  image: string;
  /** The accent colour for highlights. */
  accent: string;
  /** Small label in the card's top corner (category, year…). */
  meta?: string;
  client?: string;
  year?: string;
  category?: string;
  metrics?: string[];
  technologies?: string[];
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type ProjectDeckProps = {
  projects: Project[];
  /** The page ground. */
  ground?: string;
  className?: string;
  children?: ReactNode;
  /** When set, clicking a card or its CTA opens its case study. */
  onSelect?: (project: Project) => void;
  /** Label for the primary case-study button. */
  selectLabel?: string;
  /** Label for the external live link button. */
  visitLabel?: string;
  /** Called on mobile when the sticky full-screen deck enters or leaves active view. */
  onMobileActiveChange?: (active: boolean) => void;
};

export function ProjectDeck({
  projects,
  ground = '#0d1025',
  className,
  children,
  onSelect,
  selectLabel = 'View case study',
  visitLabel = 'Live Demo',
  onMobileActiveChange,
}: ProjectDeckProps) {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    onMobileActiveChange?.(false);
  }, [isMobile, onMobileActiveChange]);

  if (isMobile) {
    return (
      <>
        <MobileProjectCarousel
          projects={projects}
          ground={ground}
          className={className}
          onSelect={onSelect}
          selectLabel={selectLabel}
          visitLabel={visitLabel}
        />
        {children}
      </>
    );
  }

  return (
    <DesktopProjectDeck
      projects={projects}
      ground={ground}
      className={className}
      onSelect={onSelect}
      selectLabel={selectLabel}
      visitLabel={visitLabel}
    >
      {children}
    </DesktopProjectDeck>
  );
}

function MobileProjectCarousel({
  projects,
  ground,
  className,
  onSelect,
  selectLabel,
  visitLabel,
}: {
  projects: Project[];
  ground: string;
  className?: string;
  onSelect?: (project: Project) => void;
  selectLabel: string;
  visitLabel: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const count = projects.length;

  useEffect(() => {
    const root = trackRef.current;
    if (!root || count <= 1) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) {
              setActive((prev) => (prev === idx ? prev : idx));
            }
          }
        }
      },
      { root, threshold: 0.55 }
    );

    slideRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [count, projects]);

  const scrollToSlide = useCallback(
    (index: number) => {
      const clamped = Math.min(count - 1, Math.max(0, index));
      const track = trackRef.current;
      if (!track) return;
      track.scrollTo({
        left: clamped * track.clientWidth,
        behavior: 'smooth',
      });
    },
    [count]
  );

  if (count === 0) return null;

  return (
    <section
      className={cn('relative w-full pb-12', className)}
      style={{ background: ground }}
      aria-label="Projeler"
      aria-roledescription="carousel"
    >
      {/* Native compositor-thread horizontal scroll-snap track */}
      <div
        ref={trackRef}
        className="flex w-full overflow-x-auto snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {projects.map((p, i) => {
          const displayTech = (p.technologies ?? []).slice(0, 4);
          return (
            <article
              key={p.id ?? p.url ?? i}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              data-index={i}
              aria-label={`${p.name}: ${p.summary}`}
              className="w-full shrink-0 snap-center snap-always border-y border-white/[0.1] bg-[#0d1025] [contain:layout_paint_style]"
            >
              <div className="flex flex-col">
                {/* Project details */}
                <div className="px-5 pt-6 pb-5">
                  {p.meta && (
                    <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                      <span>{p.meta}</span>
                    </div>
                  )}

                  <h3 className="text-[clamp(1.6rem,7vw,2.25rem)] leading-[1.04] font-bold tracking-[-0.04em] text-white">
                    {p.name}
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                    {p.summary}
                  </p>

                  {displayTech.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {displayTech.map((tech, idx) => (
                        <span
                          key={idx}
                          className="rounded-none border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 text-[10px] font-mono text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    {onSelect && (
                      <button
                        type="button"
                        onClick={() => onSelect(p)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-none bg-white px-4 py-2.5 text-xs font-semibold text-black active:bg-zinc-200"
                      >
                        {selectLabel}
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    )}
                    {/^https?:\/\//i.test(p.url) && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-none border border-white/[0.14] px-4 py-2.5 text-xs font-semibold text-white active:bg-white/[0.08]"
                      >
                        {visitLabel}
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Project visual */}
                <button
                  type="button"
                  onClick={() => onSelect?.(p)}
                  className={cn(
                    'relative aspect-[16/10] w-full overflow-hidden border-t border-white/[0.12] bg-[#0a0b0f]',
                    onSelect ? 'cursor-pointer' : 'cursor-default'
                  )}
                  aria-label={`${p.name}: ${p.summary}`}
                >
                  <img
                    src={p.image}
                    alt={`${p.name} — ${p.summary}`}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute right-3 top-3 border border-white/[0.14] bg-[#0a0b0f]/90 px-2.5 py-1 font-mono text-[10px] text-zinc-200">
                    {String(i + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightweight navigation bar: prev/next + dots (no backdrop-blur) */}
      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3 px-4">
          <button
            type="button"
            onClick={() => scrollToSlide(active - 1)}
            disabled={active === 0}
            aria-label="Önceki proje"
            className="flex h-9 w-9 items-center justify-center border border-white/[0.14] bg-[#0a0b0f] text-white transition-opacity disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 border border-white/[0.1] bg-[#0a0b0f] px-3.5 py-2">
            <span className="font-mono text-[10px] text-zinc-300">
              {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-1.5">
              {projects.map((p, idx) => (
                <button
                  key={p.id ?? idx}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`${idx + 1}. projeye git`}
                  aria-current={idx === active ? 'true' : undefined}
                  className={cn(
                    'h-1.5 rounded-full transition-[width,background-color] duration-200',
                    idx === active ? 'w-5 bg-white' : 'w-1.5 bg-white/25'
                  )}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSlide(active + 1)}
            disabled={active === count - 1}
            aria-label="Sonraki proje"
            className="flex h-9 w-9 items-center justify-center border border-white/[0.14] bg-[#0a0b0f] text-white transition-opacity disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}

function DesktopProjectDeck({
  projects,
  ground = '#0d1025',
  className,
  children,
  onSelect,
  selectLabel = 'View case study',
  visitLabel = 'Live Demo',
}: Omit<ProjectDeckProps, 'onMobileActiveChange'>) {
  const deck = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion() ?? false;
  const count = projects.length;

  const { scrollYProgress } = useScroll({ target: deck, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 360, damping: 44, mass: 0.35 });

  return (
    <MotionConfig reducedMotion="user">
      {/* Scroll runway: sticky 100svh stage deals cards vertically on desktop */}
      <section
        ref={deck}
        className={cn('relative w-full', className)}
        style={{ height: `${Math.max(1, count) * 100}svh` }}
        aria-label="Projeler"
      >
        <div
          className="sticky top-0 grid h-[100svh] w-full place-items-center overflow-hidden px-6 pt-16 pb-10 sm:px-10 lg:px-14 [perspective:1800px]"
          style={{ background: ground }}
        >
          {projects.map((p, i) => (
            <DesktopCard
              key={p.id ?? p.url}
              p={p}
              i={i}
              count={count}
              progress={progress}
              still={reduce}
              onSelect={onSelect}
              selectLabel={selectLabel}
              visitLabel={visitLabel}
            />
          ))}

          {/* Bottom scroll progress indicator */}
          {count > 1 && <ProgressBar count={count} progress={progress} />}
        </div>
      </section>
      {children}
    </MotionConfig>
  );
}

function ProgressBar({
  count,
  progress,
}: {
  count: number;
  progress: MotionValue<number>;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    return progress.on('change', (v) => {
      const idx = Math.min(count - 1, Math.max(0, Math.round(v * (count - 1))));
      setActive((prev) => (prev === idx ? prev : idx));
    });
  }, [progress, count]);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3.5 z-30 flex items-center justify-center px-4 sm:bottom-5">
      <div className="flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#0a0b0f]/85 px-3.5 py-1.5 backdrop-blur-md">
        <span className="font-mono text-[10px] text-zinc-300">
          {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </span>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: count }, (_, idx) => (
            <span
              key={idx}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                idx === active ? 'w-5 bg-white' : 'w-1.5 bg-white/25'
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const ENTER = 0.72; // share of each card's screen spent arriving on desktop

/** How far card `j` has arrived (0 below the window, 1 landed) at deck progress `v`. */
function arrived(j: number, v: number, count: number) {
  if (j <= 0) return 1;
  const span = Math.max(1, count - 1);
  return easeOut(clamp01((v * span - (j - 1)) / ENTER));
}

function DesktopCard({
  p,
  i,
  count,
  progress,
  still,
  onSelect,
  selectLabel,
  visitLabel,
}: {
  p: Project;
  i: number;
  count: number;
  progress: MotionValue<number>;
  still: boolean;
  onSelect?: (project: Project) => void;
  selectLabel: string;
  visitLabel: string;
}) {
  // Desktop vertical stacking transforms
  const above = (v: number) => {
    let n = 0;
    for (let j = i + 1; j < count; j++) n += arrived(j, v, count);
    return Math.min(3, n);
  };
  const deskY = useTransform(progress, (v) => `${(1 - arrived(i, v, count)) * 108 - above(v) * 4.5}svh`);
  const deskRotateX = useTransform(progress, (v) => -(1 - arrived(i, v, count)) * 26 + above(v) * 4.5);
  const deskScale = useTransform(progress, (v) => 0.9 + 0.1 * arrived(i, v, count) - above(v) * 0.045);
  const deskFilter = useTransform(
    progress,
    (v) => `blur(${((1 - arrived(i, v, count)) ** 2 * 12 + above(v) * 1.1).toFixed(2)}px)`
  );
  const deskDim = useTransform(progress, (v) => above(v) * 0.22);
  const deskStillY = useTransform(progress, (v) => (arrived(i, v, count) >= 0.5 ? '0svh' : '110svh'));

  const displayTech = (p.technologies ?? []).slice(0, 5);

  return (
    <motion.article
      aria-label={`${p.name}: ${p.summary}`}
      className="col-start-1 row-start-1 h-[min(78svh,760px)] w-[min(100%,calc(78svh*16/9),1520px)] origin-[50%_25%] will-change-[transform,filter]"
      style={{
        x: 0,
        zIndex: i + 1,
        ...(still
          ? { y: deskStillY, filter: 'none' }
          : { y: deskY, rotateX: deskRotateX, scale: deskScale, filter: deskFilter }),
      }}
    >
      <div
        className="group relative h-full w-full overflow-hidden rounded-none border border-white/[0.12] bg-[#0d1025] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.95)]"
        style={{ background: '#0d1025' }}
      >
        {/* Split project card: editorial copy on the left, project visual on the right */}
        <div className="grid h-full w-full grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
          {/* Left: project details */}
          <div className="relative z-10 flex min-h-0 flex-col justify-center bg-[#0d1025] px-8 py-10 sm:px-10 lg:px-14 xl:px-16">
            <div className="max-w-xl">
              {p.meta && (
                <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 sm:text-[11px]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                  <span>{p.meta}</span>
                </div>
              )}

              <h3 className="text-[clamp(1.75rem,4vw,4.25rem)] leading-[0.98] font-bold tracking-[-0.045em] text-white">
                {p.name}
              </h3>

              <p className="mt-5 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base lg:text-lg">
                {p.summary}
              </p>

              {displayTech.length > 0 && (
                <div className="mt-7 flex flex-wrap gap-2">
                  {displayTech.map((tech, idx) => (
                    <span
                      key={idx}
                      className="rounded-none border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-[10px] font-mono text-zinc-300 sm:text-[11px]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-8 flex items-center gap-3">
                {onSelect && (
                  <button
                    type="button"
                    onClick={() => onSelect(p)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-none bg-white px-4 py-3 text-xs font-semibold text-black transition-colors hover:bg-zinc-200 sm:text-sm"
                  >
                    {selectLabel}
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                )}
                {/^https?:\/\//i.test(p.url) && (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-none border border-white/[0.14] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/[0.06] sm:text-sm"
                  >
                    {visitLabel}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right: project visual */}
          <button
            type="button"
            onClick={() => onSelect?.(p)}
            className={cn(
              'relative min-h-0 overflow-hidden border-l border-white/[0.12] bg-[#0d1025]',
              onSelect ? 'cursor-pointer' : 'cursor-default'
            )}
            aria-label={`${p.name}: ${p.summary}`}
          >
            <img
              src={p.image}
              alt={`${p.name} — ${p.summary}`}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.015]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent"
            />
            <span className="absolute right-4 top-4 border border-white/[0.12] bg-black/70 px-3 py-1.5 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
              {String(i + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </button>
        </div>

        {/* Desktop depth dimming when covered by next card */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[12] bg-[#050506]"
          style={{ opacity: still ? 0 : deskDim }}
        />
      </div>
    </motion.article>
  );
}
