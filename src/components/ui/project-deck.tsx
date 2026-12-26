import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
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
  const deck = useRef<HTMLElement | null>(null);
  const lastMobileActiveRef = useRef(false);
  const reduce = useReducedMotion() ?? false;
  const count = projects.length;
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
    if (!onMobileActiveChange) return;

    const setActive = (next: boolean) => {
      if (lastMobileActiveRef.current !== next) {
        lastMobileActiveRef.current = next;
        onMobileActiveChange(next);
      }
    };

    if (!isMobile || count === 0) {
      setActive(false);
      return;
    }

    const checkActive = () => {
      const el = deck.current;
      if (!el) {
        setActive(false);
        return;
      }
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      setActive(rect.top <= 56 && rect.bottom >= vh - 56);
    };

    checkActive();
    window.addEventListener('scroll', checkActive, { passive: true });
    window.addEventListener('resize', checkActive, { passive: true });

    return () => {
      window.removeEventListener('scroll', checkActive);
      window.removeEventListener('resize', checkActive);
      setActive(false);
    };
  }, [isMobile, count, onMobileActiveChange]);

  const { scrollYProgress } = useScroll({ target: deck, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 360, damping: 44, mass: 0.35 });

  return (
    <MotionConfig reducedMotion="user">
      {/* Scroll runway: sticky 100svh stage deals cards vertically on desktop and slides full-screen left on mobile */}
      <section
        ref={deck}
        className={cn('relative w-full', className)}
        style={{ height: `${Math.max(1, count) * 100}${isMobile ? 'dvh' : 'svh'}` }}
        aria-label="Projeler"
      >
        <div
          className={cn(
            'sticky top-0 grid w-full place-items-center overflow-hidden',
            isMobile
              ? 'h-[100dvh] min-h-[100svh] px-0 pt-0 pb-0'
              : 'h-[100svh] px-6 pt-16 pb-10 sm:px-10 lg:px-14 [perspective:1800px]'
          )}
          style={{ background: ground }}
        >
          {projects.map((p, i) => (
            <Card
              key={`${p.id ?? p.url}-${isMobile ? 'm' : 'd'}`}
              p={p}
              i={i}
              count={count}
              progress={progress}
              still={reduce}
              isMobile={isMobile}
              ground={ground}
              onSelect={onSelect}
              selectLabel={selectLabel}
              visitLabel={visitLabel}
            />
          ))}

          {/* Bottom scroll progress indicator */}
          {count > 1 && <ProgressBar count={count} progress={progress} isMobile={isMobile} />}
        </div>
      </section>
      {children}
    </MotionConfig>
  );
}

function ProgressBar({
  count,
  progress,
  isMobile,
}: {
  count: number;
  progress: MotionValue<number>;
  isMobile: boolean;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    return progress.on('change', (v) => {
      const idx = Math.min(count - 1, Math.max(0, Math.round(v * (count - 1))));
      setActive((prev) => (prev === idx ? prev : idx));
    });
  }, [progress, count]);

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-x-0 z-30 flex items-center justify-center px-4',
        isMobile ? 'bottom-3' : 'bottom-3.5 sm:bottom-5'
      )}
    >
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

function Card({
  p,
  i,
  count,
  progress,
  still,
  isMobile,
  ground,
  onSelect,
  selectLabel,
  visitLabel,
}: {
  p: Project;
  i: number;
  count: number;
  progress: MotionValue<number>;
  still: boolean;
  isMobile: boolean;
  ground: string;
  onSelect?: (project: Project) => void;
  selectLabel: string;
  visitLabel: string;
}) {
  const span = Math.max(1, count - 1);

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

  // Mobile: full-screen edge-to-edge card sliding cleanly to the LEFT (-100%) as new card enters from RIGHT (+100% -> 0%)
  const mobX = useTransform(progress, (v) => `${(i - v * span) * 100}%`);
  const mobStillX = useTransform(progress, (v) => `${(i - Math.round(v * span)) * 100}%`);

  const displayTech = (p.technologies ?? []).slice(0, isMobile ? 4 : 5);

  return (
    <motion.article
      aria-label={`${p.name}: ${p.summary}`}
      className={cn(
        'col-start-1 row-start-1',
        isMobile
          ? 'h-full w-full will-change-transform'
          : 'h-[min(78svh,760px)] w-[min(100%,calc(78svh*16/9),1520px)] origin-[50%_25%] will-change-[transform,filter]'
      )}
      style={
        isMobile
          ? { x: still ? mobStillX : mobX, y: 0, rotateX: 0, scale: 1, filter: 'none', zIndex: i + 1 }
          : { x: 0, zIndex: i + 1, ...(still ? { y: deskStillY, filter: 'none' } : { y: deskY, rotateX: deskRotateX, scale: deskScale, filter: deskFilter }) }
      }
    >
      <div
        className={cn(
          'group relative h-full w-full overflow-hidden bg-[#0a0b0f]',
          isMobile
            ? 'rounded-none border-0'
            : 'rounded-none border border-white/[0.12] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.95)]'
        )}
        style={{ background: '#08090d' }}
      >
        {/* Split project card: editorial copy on the left, project visual on the right */}
        <div
          className={cn(
            'grid h-full w-full',
            isMobile
              ? 'grid-rows-[minmax(0,46%)_minmax(0,54%)]'
              : 'grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]'
          )}
        >
          {/* Left: project details */}
          <div
            className={cn(
              'relative z-10 flex min-h-0 flex-col justify-center bg-[#0a0b0f]',
              isMobile ? 'px-5 py-6' : 'px-8 py-10 sm:px-10 lg:px-14 xl:px-16'
            )}
          >
            <div className={cn('max-w-xl', isMobile ? 'max-h-full overflow-hidden' : '')}>
              {p.meta && (
                <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 sm:text-[11px]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                  <span>{p.meta}</span>
                </div>
              )}

              <h3 className="text-[clamp(1.75rem,4vw,4.25rem)] leading-[0.98] font-bold tracking-[-0.045em] text-white">
                {p.name}
              </h3>

              <p className={cn('max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base lg:text-lg', isMobile ? 'mt-3 line-clamp-3' : 'mt-5')}>
                {p.summary}
              </p>

              {displayTech.length > 0 && (
                <div className={cn('flex flex-wrap gap-2', isMobile ? 'mt-4' : 'mt-7')}>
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

              <div className={cn('flex items-center gap-3', isMobile ? 'mt-5' : 'mt-8')}>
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
              'relative min-h-0 overflow-hidden border-white/[0.12] bg-[#050506]',
              isMobile ? 'border-t' : 'border-l',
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
        {!isMobile && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[12] bg-[#050506]"
            style={{ opacity: still ? 0 : deskDim }}
          />
        )}
      </div>
    </motion.article>
  );
}
