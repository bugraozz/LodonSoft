import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ServiceCategory } from '../../types';
import Rack from '@/components/ui/rack';
import HairlinePhone from '@/components/ui/hairline-phone';
import Laptop from '@/components/ui/laptop';
import { spring, step, type Spring } from '@/components/ui/rack-utils/motion';

// Isometric 3D projection: 30-degree axes around center (cx, cy)
const COS30 = 0.8660254;
const SIN30 = 0.5;

type Vec3 = [number, number, number];

export const SERVICE_ACCENTS: Record<ServiceCategory, string> = {
  web: '#a1a5ad',
  mobile: '#ef4444',
  enterprise: '#f97316',
  ai: '#c4b5fd',
  uiux: '#a1a5ad',
  cloud: '#67e8f9',
};

function project(cx: number, cy: number, [x, y, z]: Vec3): [number, number] {
  return [
    Number((cx + (x - y) * COS30).toFixed(2)),
    Number((cy + (x + y) * SIN30 - z).toFixed(2)),
  ];
}

function pts(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

function isoBoxFaces(
  cx: number,
  cy: number,
  x0: number,
  y0: number,
  z0: number,
  dx: number,
  dy: number,
  dz: number
) {
  const p001 = project(cx, cy, [x0, y0, z0 + dz]);
  const p101 = project(cx, cy, [x0 + dx, y0, z0 + dz]);
  const p111 = project(cx, cy, [x0 + dx, y0 + dy, z0 + dz]);
  const p011 = project(cx, cy, [x0, y0 + dy, z0 + dz]);

  const p100 = project(cx, cy, [x0 + dx, y0, z0]);
  const p110 = project(cx, cy, [x0 + dx, y0 + dy, z0]);
  const p010 = project(cx, cy, [x0, y0 + dy, z0]);

  return {
    top: pts([p001, p101, p111, p011]),
    right: pts([p101, p100, p110, p111]),
    left: pts([p011, p111, p110, p010]),
  };
}

function distToSegmentSq(
  px: number,
  py: number,
  [ax, ay]: [number, number],
  [bx, by]: [number, number]
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const len2 = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2));
  const dx = px - (ax + t * vx);
  const dy = py - (ay + t * vy);
  return dx * dx + dy * dy;
}

/** Smoothly interpolates between RGB triples for layered architectural gradients. */
function lerpColor(a: [number, number, number], b: [number, number, number], t: number) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `${r}, ${g}, ${bl}`;
}

const PHONE_TOKENS: React.CSSProperties = {
  '--hairline-plate': 'rgba(220, 38, 38, 0.10)',
  '--hairline-hi': '#fca5a5',
  '--hairline-edge': 'rgba(239, 68, 68, 0.65)',
  '--hairline-mid': 'rgba(248, 113, 113, 0.38)',
  '--hairline-lo': 'rgba(220, 38, 38, 0.22)',
} as React.CSSProperties;

const LAPTOP_TOKENS: React.CSSProperties = {
  '--hairline-plate': 'hsl(var(--background))',
  '--hairline-hi': 'hsl(var(--foreground))',
  '--hairline-edge': 'hsl(var(--muted-foreground))',
  '--hairline-mid': 'color-mix(in oklab, hsl(var(--muted-foreground)) 55%, hsl(var(--background)))',
  '--hairline-lo': 'hsl(var(--border))',
} as React.CSSProperties;

/**
 * FIG 0.3 — Symmetrical isometric wave fins (small -> peak -> small) in warm Amber->Coral->Terracotta
 * translucent glass tones with smooth cursor-driven wave ripple and zero glow.
 */
const VelocityFinsVisual: React.FC<{ reduce: boolean }> = ({ reduce }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const cx = 160;
  const cy = 160;
  const count = 13;
  const mid = (count - 1) / 2;

  // Warm gold -> orange -> terracotta palette matching the reference diagram
  const warmEdge: [number, number, number] = [234, 179, 8];
  const warmPeak: [number, number, number] = [220, 76, 38];

  const fins = Array.from({ length: count }, (_, idx) => {
    const yPos = -60 + idx * 10;
    const dist = Math.abs(idx - mid) / mid;
    const height = 14 + 78 * Math.pow(1 - dist, 1.6);
    const faces = isoBoxFaces(cx, cy, -48, yPos, 0, 96, 4.8, height);
    const segA = project(cx, cy, [-44, yPos + 2.4, height * 0.55]);
    const segB = project(cx, cy, [44, yPos + 2.4, height * 0.55]);
    const rgb = lerpColor(warmEdge, warmPeak, 1 - dist);
    return { idx, height, faces, segA, segB, rgb };
  });

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const sx = ((e.clientX - rect.left) / rect.width) * 320;
    const sy = ((e.clientY - rect.top) / rect.height) * 240;

    let bestIdx = 0;
    let bestDist = Infinity;
    for (const fin of fins) {
      const d2 = distToSegmentSq(sx, sy, fin.segA, fin.segB);
      if (d2 < bestDist) {
        bestDist = d2;
        bestIdx = fin.idx;
      }
    }
    if (bestIdx !== hoveredIdx) {
      setHoveredIdx(bestIdx);
    }
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 240"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoveredIdx(null)}
      className="w-full h-full overflow-visible"
      aria-hidden="true"
    >
      {fins.map(({ idx, faces, rgb }) => {
        const d = hoveredIdx === null ? 99 : Math.abs(idx - hoveredIdx);
        const waveLift =
          hoveredIdx === null
            ? 0
            : d === 0
              ? -20
              : d === 1
                ? -12
                : d === 2
                  ? -5.5
                  : d === 3
                    ? -2
                    : 0;
        const boost = d === 0 ? 0.22 : d === 1 ? 0.1 : 0;

        return (
          <motion.g
            key={idx}
            animate={
              reduce || hoveredIdx !== null
                ? { y: 0 }
                : { y: [0, -5, 0] }
            }
            transition={
              reduce || hoveredIdx !== null
                ? { duration: 0.2 }
                : {
                    duration: 2.6,
                    delay: idx * 0.12,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <motion.g
              animate={{ y: waveLift }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 380, damping: 24, mass: 0.6 }
              }
            >
              <polygon
                points={faces.left}
                fill={`rgba(${rgb}, ${0.14 + boost * 0.6})`}
                stroke={`rgba(${rgb}, ${0.45 + boost})`}
                strokeWidth={d === 0 ? 1.05 : 0.85}
              />
              <polygon
                points={faces.right}
                fill={`rgba(${rgb}, ${0.10 + boost * 0.5})`}
                stroke={`rgba(${rgb}, ${0.38 + boost})`}
                strokeWidth={d === 0 ? 1.05 : 0.85}
              />
              <polygon
                points={faces.top}
                fill={`rgba(${rgb}, ${0.07 + boost * 0.5})`}
                stroke={`rgba(${rgb}, ${0.58 + boost})`}
                strokeWidth={d === 0 ? 1.1 : 0.9}
              />
            </motion.g>
          </motion.g>
        );
      })}
    </svg>
  );
};

/**
 * FIG 0.4 — Translucent isometric neural core & orbiting nodes (Indigo -> Violet -> Soft Lavender).
 * Continuous 60fps 3D levitation + pointer-reactive node elevation and live signal lines.
 */
const NeuralCoreVisual: React.FC<{ reduce: boolean }> = ({ reduce }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const satRefs = useRef<(SVGGElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const pulseRefs = useRef<(SVGCircleElement | null)[]>([]);
  const coreRef = useRef<SVGGElement | null>(null);
  const coreDotRef = useRef<SVGCircleElement | null>(null);

  const cx = 160;
  const cy = 148;
  const satellites: { x: number; y: number; z: number; phase: number }[] = [
    { x: -46, y: -46, z: 28, phase: 0 },
    { x: 32, y: -46, z: 34, phase: 1.5 },
    { x: -46, y: 32, z: 22, phase: 3.1 },
    { x: 32, y: 32, z: 30, phase: 4.6 },
  ];
  const nodeRgb = '167, 139, 250';
  const coreRgb = '196, 181, 253';

  const hoveredRef = useRef<number>(-1);

  useEffect(() => {
    const satSprings: Spring[] = satellites.map(() => spring(0, 180, 20, 0.02));
    const coreSpring: Spring = spring(0, 170, 20, 0.02);
    let raf = 0;
    let last = 0;
    let elapsed = 0;

    const renderFrame = (dt: number) => {
      elapsed += dt;
      const hovered = hoveredRef.current;

      const coreWave = reduce ? 0 : Math.sin(elapsed * 1.7) * 5.5;
      coreSpring.to = hovered === 4 ? 12 : hovered >= 0 ? 5 : 0;
      step(coreSpring, dt);
      const coreZ = 30 + coreWave + coreSpring.x;
      const coreCenter = project(cx, cy, [0, 0, coreZ + 14]);

      if (coreRef.current) {
        const faces = isoBoxFaces(cx, cy, -18, -18, coreZ, 36, 36, 26);
        const polys = coreRef.current.querySelectorAll('polygon');
        if (polys[0]) polys[0].setAttribute('points', faces.left);
        if (polys[1]) polys[1].setAttribute('points', faces.right);
        if (polys[2]) polys[2].setAttribute('points', faces.top);
      }
      if (coreDotRef.current) {
        const dotPos = project(cx, cy, [0, 0, coreZ + 26]);
        coreDotRef.current.setAttribute('cx', String(dotPos[0]));
        coreDotRef.current.setAttribute('cy', String(dotPos[1]));
      }

      satellites.forEach((sat, i) => {
        const wave = reduce ? 0 : Math.sin(elapsed * 2.1 + sat.phase) * 5.5;
        satSprings[i].to = hovered === i ? 14 : 0;
        step(satSprings[i], dt);
        const curZ = sat.z + wave + satSprings[i].x;

        const g = satRefs.current[i];
        if (g) {
          const faces = isoBoxFaces(cx, cy, sat.x, sat.y, curZ, 18, 18, 12);
          const polys = g.querySelectorAll('polygon');
          const boost = hovered === i ? 0.14 : 0;
          if (polys[0]) {
            polys[0].setAttribute('points', faces.left);
            polys[0].setAttribute('fill', `rgba(${nodeRgb}, ${0.16 + boost})`);
            polys[0].setAttribute('stroke', `rgba(${nodeRgb}, ${0.48 + boost * 2})`);
          }
          if (polys[1]) {
            polys[1].setAttribute('points', faces.right);
            polys[1].setAttribute('fill', `rgba(${nodeRgb}, ${0.11 + boost})`);
            polys[1].setAttribute('stroke', `rgba(${nodeRgb}, ${0.40 + boost * 2})`);
          }
          if (polys[2]) {
            polys[2].setAttribute('points', faces.top);
            polys[2].setAttribute('fill', `rgba(${nodeRgb}, ${0.07 + boost})`);
            polys[2].setAttribute('stroke', `rgba(${nodeRgb}, ${0.58 + boost * 2})`);
          }
        }

        const satTop = project(cx, cy, [sat.x + 9, sat.y + 9, curZ + 12]);
        const line = lineRefs.current[i];
        if (line) {
          line.setAttribute('x1', String(coreCenter[0]));
          line.setAttribute('y1', String(coreCenter[1]));
          line.setAttribute('x2', String(satTop[0]));
          line.setAttribute('y2', String(satTop[1]));
          line.setAttribute(
            'stroke',
            `rgba(${nodeRgb}, ${hovered === i ? 0.85 : 0.4})`
          );
        }

        const pulse = pulseRefs.current[i];
        if (pulse) {
          const t = reduce ? 0.5 : (elapsed * 0.55 + i * 0.25) % 1;
          const px = coreCenter[0] + (satTop[0] - coreCenter[0]) * t;
          const py = coreCenter[1] + (satTop[1] - coreCenter[1]) * t;
          pulse.setAttribute('cx', String(px.toFixed(2)));
          pulse.setAttribute('cy', String(py.toFixed(2)));
          pulse.setAttribute('opacity', hovered === i ? '0.95' : '0.6');
        }
      });
    };

    renderFrame(0);

    if (!reduce) {
      const tick = (now: number) => {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now;
        renderFrame(dt);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduce]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const sx = ((e.clientX - rect.left) / rect.width) * 320;
    const sy = ((e.clientY - rect.top) / rect.height) * 240;

    const targets: [number, number][] = [
      ...satellites.map((s) => project(cx, cy, [s.x + 9, s.y + 9, s.z + 6])),
      project(cx, cy, [0, 0, 44]),
    ];

    let best = 4;
    let bestD2 = Infinity;
    targets.forEach(([tx, ty], idx) => {
      const d2 = (sx - tx) ** 2 + (sy - ty) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = idx;
      }
    });
    hoveredRef.current = best;
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 240"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        hoveredRef.current = -1;
      }}
      className="w-full h-full overflow-visible"
      aria-hidden="true"
    >
      {[56, 38].map((r, i) => (
        <ellipse
          key={i}
          cx={cx}
          cy={cy + 2}
          rx={r * 1.15}
          ry={r * 0.66}
          fill={i === 1 ? `rgba(${nodeRgb}, 0.03)` : 'none'}
          stroke={`rgba(${nodeRgb}, ${i === 0 ? 0.25 : 0.38})`}
          strokeWidth={0.85}
          strokeDasharray={i === 0 ? '3 4' : undefined}
        />
      ))}

      {satellites.map((_, i) => (
        <React.Fragment key={`sig-${i}`}>
          <line
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            stroke={`rgba(${nodeRgb}, 0.4)`}
            strokeWidth={0.85}
            strokeDasharray="2 3"
          />
          <circle
            ref={(el) => {
              pulseRefs.current[i] = el;
            }}
            r={1.8}
            fill={`rgba(${coreRgb}, 0.85)`}
          />
        </React.Fragment>
      ))}

      {satellites.map((_, i) => (
        <g
          key={`sat-${i}`}
          ref={(el) => {
            satRefs.current[i] = el;
          }}
        >
          <polygon strokeWidth={0.85} />
          <polygon strokeWidth={0.85} />
          <polygon strokeWidth={0.85} />
        </g>
      ))}

      <g ref={coreRef}>
        <polygon fill={`rgba(${coreRgb}, 0.22)`} stroke={`rgba(${coreRgb}, 0.65)`} strokeWidth={0.95} />
        <polygon fill={`rgba(${coreRgb}, 0.16)`} stroke={`rgba(${coreRgb}, 0.52)`} strokeWidth={0.95} />
        <polygon fill={`rgba(${coreRgb}, 0.11)`} stroke={`rgba(${coreRgb}, 0.78)`} strokeWidth={1} />
        <circle ref={coreDotRef} r={3.5} fill={`rgba(${coreRgb}, 0.85)`} />
      </g>
    </svg>
  );
};

/**
 * FIG 0.6 — Translucent isometric cluster pillars inside perimeter guard (Teal -> Cyan).
 * Grounded 3D pillars telescope smoothly in height continuously and react to pointer proximity.
 */
const CloudClusterVisual: React.FC<{ reduce: boolean }> = ({ reduce }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const pillarRefs = useRef<(SVGGElement | null)[]>([]);
  const hoveredRef = useRef<number>(-1);

  const cx = 160;
  const cy = 154;
  // Ordered back-to-front (ascending x + y) for accurate 3D isometric occlusion
  const pillars: { x: number; y: number; h: number; phase: number; rgb: string }[] = [
    { x: -16, y: -56, h: 46, phase: 0.4, rgb: '34, 211, 238' },
    { x: -56, y: -16, h: 38, phase: 1.4, rgb: '20, 184, 166' },
    { x: -16, y: -16, h: 66, phase: 0, rgb: '103, 232, 249' },
    { x: 24, y: -16, h: 42, phase: 2.4, rgb: '56, 189, 248' },
    { x: -16, y: 24, h: 34, phase: 3.4, rgb: '45, 212, 191' },
  ];

  useEffect(() => {
    const springs: Spring[] = pillars.map(() => spring(0, 190, 22, 0.02));
    let raf = 0;
    let last = 0;
    let elapsed = 0;

    const renderFrame = (dt: number) => {
      elapsed += dt;
      const hovered = hoveredRef.current;

      pillars.forEach((p, idx) => {
        const isCenter = p.x === -16 && p.y === -16;
        const idleWave = reduce ? 0 : Math.sin(elapsed * 2.0 + p.phase) * 8;
        let hoverBoost = 0;
        if (hovered >= 0) {
          const hp = pillars[hovered];
          const dist3d = Math.hypot(p.x - hp.x, p.y - hp.y);
          hoverBoost = hovered === idx ? 22 : Math.max(0, 14 - dist3d * 0.25);
        }

        springs[idx].to = hoverBoost;
        step(springs[idx], dt);

        const totalH = Math.max(12, p.h + idleWave + springs[idx].x);
        const faces = isoBoxFaces(cx, cy, p.x, p.y, 0, 28, 28, totalH);
        const g = pillarRefs.current[idx];
        if (g) {
          const polys = g.querySelectorAll('polygon');
          const hi = hovered === idx ? 0.12 : 0;
          if (polys[0]) {
            polys[0].setAttribute('points', faces.left);
            polys[0].setAttribute('fill', `rgba(${p.rgb}, ${(isCenter ? 0.22 : 0.14) + hi})`);
            polys[0].setAttribute('stroke', `rgba(${p.rgb}, ${(isCenter ? 0.68 : 0.45) + hi * 2})`);
          }
          if (polys[1]) {
            polys[1].setAttribute('points', faces.right);
            polys[1].setAttribute('fill', `rgba(${p.rgb}, ${(isCenter ? 0.16 : 0.10) + hi})`);
            polys[1].setAttribute('stroke', `rgba(${p.rgb}, ${(isCenter ? 0.55 : 0.38) + hi * 2})`);
          }
          if (polys[2]) {
            polys[2].setAttribute('points', faces.top);
            polys[2].setAttribute('fill', `rgba(${p.rgb}, ${(isCenter ? 0.11 : 0.06) + hi})`);
            polys[2].setAttribute('stroke', `rgba(${p.rgb}, ${(isCenter ? 0.78 : 0.55) + hi * 2})`);
          }
        }
      });
    };

    renderFrame(0);

    if (!reduce) {
      const tick = (now: number) => {
        const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
        last = now;
        renderFrame(dt);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduce]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const sx = ((e.clientX - rect.left) / rect.width) * 320;
    const sy = ((e.clientY - rect.top) / rect.height) * 240;

    let best = 0;
    let bestD2 = Infinity;
    pillars.forEach((p, idx) => {
      const [tx, ty] = project(cx, cy, [p.x + 14, p.y + 14, p.h * 0.55]);
      const d2 = (sx - tx) ** 2 + (sy - ty) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = idx;
      }
    });
    hoveredRef.current = best;
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 240"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        hoveredRef.current = -1;
      }}
      className="w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <polygon
        points={pts([
          project(cx, cy, [-66, -66, 0]),
          project(cx, cy, [66, -66, 0]),
          project(cx, cy, [66, 66, 0]),
          project(cx, cy, [-66, 66, 0]),
        ])}
        fill="rgba(34, 211, 238, 0.02)"
        stroke="rgba(103, 232, 249, 0.35)"
        strokeWidth={0.85}
        strokeDasharray="3 4"
      />

      {pillars.map((_, idx) => (
        <g
          key={idx}
          ref={(el) => {
            pillarRefs.current[idx] = el;
          }}
        >
          <polygon strokeWidth={0.85} />
          <polygon strokeWidth={0.85} />
          <polygon strokeWidth={0.9} />
        </g>
      ))}
    </svg>
  );
};

export const LinearIsometricVisual: React.FC<{ category: ServiceCategory }> = ({ category }) => {
  const reduce = useReducedMotion() ?? false;

  switch (category) {
    case 'web':
      return <Rack intensity={0.6} className="h-full w-full max-w-[270px]" />;
    case 'mobile':
      return (
        <HairlinePhone
          style={{ ...PHONE_TOKENS }}
          className="h-full w-full max-w-[270px]"
          aria-label="Cam, devre kartı, pil ve dış gövdeden oluşan dört katmanlı telefon"
        />
      );
    case 'enterprise':
      return <VelocityFinsVisual reduce={reduce} />;
    case 'ai':
      return <NeuralCoreVisual reduce={reduce} />;
    case 'uiux':
      return (
        <Laptop
          intensity={0.6}
          style={{ ...LAPTOP_TOKENS }}
          className="h-full w-full max-w-[270px]"
          aria-label="Ekranı açılan ince dizüstü bilgisayar"
        />
      );
    case 'cloud':
      return <CloudClusterVisual reduce={reduce} />;
    default:
      return <Rack intensity={0.6} className="h-full w-full max-w-[270px]" />;
  }
};
