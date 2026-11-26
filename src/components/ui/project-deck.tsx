import { useRef, type ReactNode } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export type Project = {
  id?: string;
  name: string;
  /** One sentence for screen readers: what the project is. */
  summary: string;
  url: string;
  /** Short address shown on the button when the real one is long (a preview URL). */
  display?: string;
  /** A screenshot of the site, ideally 16:9. */
  image: string;
  /** The arrow's colour, from the project's own brand. */
  accent: string;
  /** Small label in the card's top corner (category, year…). */
  meta?: string;
};

const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type ProjectDeckProps = {
  projects: Project[];
  /** The page ground; the cut-out corner that holds the visit button is filled with it. */
  ground?: string;
  className?: string;
  children?: ReactNode;
  /** When set, clicking a card opens its case study. */
  onSelect?: (project: Project) => void;
  /** Screen-reader label for the card click target. */
  selectLabel?: string;
};

export function ProjectDeck({
  projects,
  ground = '#050506',
  className,
  children,
  onSelect,
  selectLabel = 'View project',
}: ProjectDeckProps) {
  const deck = useRef(null as HTMLElement | null);
  const reduce = useReducedMotion() ?? false;
  const count = projects.length;
  const { scrollYProgress } = useScroll({ target: deck, offset: ['start start', 'end end'] });
  // a light, critically damped smoothing: it follows the wheel closely and never overshoots
  const progress = useSpring(scrollYProgress, { stiffness: 380, damping: 48, mass: 0.35 });

  return (
    <MotionConfig reducedMotion="user">
      {/* one screen of scroll per card; the stage stays pinned while they are dealt onto it */}
      <section
        ref={deck}
        className={cn('relative w-full', className)}
        style={{ height: `${Math.max(1, count) * 100}svh` }}
        aria-label="Projects"
      >
        <div
          className="sticky top-0 grid h-[100svh] place-items-center overflow-hidden px-5 [perspective:1800px] sm:px-10 lg:px-14"
          style={{ background: ground }}
        >
          {projects.map((p, i) => (
            <Card
              key={p.id ?? p.url}
              p={p}
              i={i}
              count={count}
              progress={progress}
              still={reduce}
              ground={ground}
              onSelect={onSelect}
              selectLabel={selectLabel}
            />
          ))}
        </div>
      </section>
      {children}
    </MotionConfig>
  );
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const ENTER = 0.72; // share of each card's screen spent arriving; the rest it rests in place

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
  ground,
  onSelect,
  selectLabel,
}: {
  p: Project;
  i: number;
  count: number;
  progress: MotionValue<number>;
  still: boolean;
  ground: string;
  onSelect?: (project: Project) => void;
  selectLabel: string;
}) {
  // cards now lying on top of this one, counted smoothly
  const above = (v: number) => {
    let n = 0;
    for (let j = i + 1; j < count; j++) n += arrived(j, v, count);
    return Math.min(3, n);
  };
  const y = useTransform(progress, (v) => `${(1 - arrived(i, v, count)) * 108 - above(v) * 5}svh`); // covered cards lift so their edges show
  const rotateX = useTransform(progress, (v) => -(1 - arrived(i, v, count)) * 30 + above(v) * 5);
  const scale = useTransform(progress, (v) => 0.9 + 0.1 * arrived(i, v, count) - above(v) * 0.05);
  const filter = useTransform(progress, (v) => `blur(${((1 - arrived(i, v, count)) ** 2 * 12 + above(v) * 1.1).toFixed(2)}px)`);
  const dim = useTransform(progress, (v) => above(v) * 0.15);
  // reduced motion: no travel, each card simply appears in place when its turn comes
  const stillY = useTransform(progress, (v) => (arrived(i, v, count) >= 0.5 ? '0svh' : '110svh'));

  return (
    <motion.article
      aria-label={`${p.name}: ${p.summary}`}
      className="col-start-1 row-start-1 mt-[4svh] w-[min(100%,calc(78svh*16/9),1480px)] origin-[50%_25%] will-change-[transform,filter] max-sm:w-full"
      style={{ zIndex: i + 1, ...(still ? { y: stillY } : { y, rotateX, scale, filter }) }}
    >
      <div
        className="group relative overflow-hidden rounded-[24px] border border-white/[0.09] shadow-[0_50px_90px_-35px_rgba(0,0,0,0.9)]"
        style={{ background: ground }}
      >
        {/* the whole project, edge to edge */}
        <img
          src={p.image}
          alt={`${p.name} — ${p.summary}`}
          loading={i < 2 ? 'eager' : 'lazy'}
          decoding="async"
          className="block aspect-[16/9] w-full object-cover object-top max-sm:aspect-[4/5]"
        />

        {/* the whole card is a case-study target; the visit link sits above it */}
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(p)}
            aria-label={`${selectLabel}: ${p.name}`}
            className="absolute inset-0 z-[5] cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white/70"
          />
        )}

        {p.meta && (
          <div className="pointer-events-none absolute top-4 left-4 z-[6] flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-md border border-white/[0.12] bg-black/65 px-3 py-1.5 text-[10px] font-mono tracking-wide text-zinc-200 uppercase backdrop-blur-md">
            <span className="size-1.5 shrink-0 rounded-full bg-white/70" />
            <span className="truncate">{p.meta}</span>
          </div>
        )}

        <Visit p={p} ground={ground} />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[4] bg-[#050506]"
          style={{ opacity: still ? 0 : dim }}
        />
      </div>
    </motion.article>
  );
}

/** The visit button, set into a corner cut out of the card. */
function Visit({ p, ground }: { p: Project; ground: string }) {
  const R = 18;
  const corner = (
    <svg aria-hidden width={R} height={R} viewBox={`0 0 ${R} ${R}`} className="block">
      <path d={`M${R} 0 V${R} H0 A${R} ${R} 0 0 0 ${R} 0 Z`} fill={ground} />
    </svg>
  );
  return (
    <div className="absolute right-0 bottom-0 z-10">
      <div className="absolute right-0 bottom-full">{corner}</div>
      <div className="absolute right-full bottom-0">{corner}</div>
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit ${p.name} at ${host(p.url)} (opens in a new tab)`}
        className="group/visit flex items-center gap-4 rounded-tl-[20px] py-3 pr-1 pl-5 text-white outline-none sm:gap-5 sm:py-4 sm:pl-7"
        style={{ background: ground }}
      >
        <span className="flex max-w-[54vw] flex-col leading-tight sm:max-w-none">
          <span className="truncate text-[15px] font-semibold tracking-[-0.015em] sm:text-[19px]">{p.name}</span>
          <span className="truncate text-[12px] text-[#8a8f98] underline-offset-4 group-hover/visit:underline group-focus-visible/visit:underline sm:text-[15px]">
            {p.display ?? host(p.url)}
          </span>
        </span>
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full text-[#050506] transition-transform duration-200 ease-out group-hover/visit:rotate-45 group-active/visit:scale-90 group-focus-visible/visit:outline-2 group-focus-visible/visit:outline-offset-2 sm:size-[52px]"
          style={{ background: p.accent, outlineColor: p.accent }}
        >
          <ArrowUpRight className="size-5 sm:size-6" strokeWidth={2.2} />
        </span>
      </a>
    </div>
  );
}
