import {
  block,
  camera,
  clamp,
  corners,
  fit,
  project,
  round,
  type Projector,
  type Vec2,
} from '@/components/ui/rack-utils/iso';
import { spring, step, type Spring } from '@/components/ui/rack-utils/motion';
import { bag, el, loop, pointer } from '@/components/ui/rack-utils/stage';
import type { Engine } from './mount';

const PW = 46;
const PD = 90;
const BASE_Z = 6;
const MAX_GAP = 22;

type LayerId = 'shell' | 'battery' | 'board' | 'glass';

type LayerSpec = {
  id: LayerId;
  thickness: number;
  baseIdx: number;
};

const LAYERS: LayerSpec[] = [
  { id: 'shell', thickness: 4.5, baseIdx: 0 },
  { id: 'battery', thickness: 2.6, baseIdx: 1 },
  { id: 'board', thickness: 2.2, baseIdx: 2 },
  { id: 'glass', thickness: 1.8, baseIdx: 3 },
];

function ptsAttr(pts: Vec2[]): string {
  return pts.map(([x, y]) => `${round(x)},${round(y)}`).join(' ');
}

function quadOnZ(
  P: Projector,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z: number
): Vec2[] {
  return [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)];
}

export const mount: Engine = ({ stage, svg, read }, opts) => {
  const b = bag();
  const c = camera(30, 0.5, 1.4);
  const maxHeight = BASE_Z + 4 * 5 + 3 * MAX_GAP + 14;
  fit(c, corners(0, 0, PW, PD, 0, maxHeight), 200, 160, 14);
  const P = project(c);

  let intensity = clamp(opts.intensity, 0, 1);
  let activeIdx = -1;

  const restGap = () => 9 + intensity * 6;
  const gapSpring: Spring = spring(restGap(), 170, 24, 0.04);
  const liftSprings: Spring[] = LAYERS.map(() => spring(0, 210, 25, 0.04));

  const rootG = el('g', null, svg);

  // Subtle floor footprint guide
  const floorPoly = el(
    'polygon',
    {
      points: ptsAttr(quadOnZ(P, 0, 0, PW, PD, 0)),
      fill: 'none',
      stroke: 'var(--hl-lo)',
      'stroke-width': '0.6',
      'stroke-dasharray': '2 3',
    },
    rootG
  );
  void floorPoly;

  // Vertical corner alignment hairlines connecting shell to glass
  const cornerCoords: [number, number][] = [
    [0, 0],
    [PW, 0],
    [PW, PD],
    [0, PD],
  ];
  const guides = cornerCoords.map(() =>
    el(
      'line',
      {
        stroke: 'var(--hl-lo)',
        'stroke-width': '0.55',
        'stroke-dasharray': '2 3',
      },
      rootG
    )
  );

  // Create 4 layer groups (bottom-to-top painter's order: shell -> battery -> board -> glass)
  const layerGroups = LAYERS.map((layer) => {
    const g = el('g', { class: 'hl-layer', 'data-layer': layer.id }, rootG);
    const left = el('polygon', { class: 'hl-face hl-left' }, g);
    const right = el('polygon', { class: 'hl-face hl-right' }, g);
    const top = el('polygon', { class: 'hl-face hl-top' }, g);
    const details = el('g', null, g);
    return { layer, g, left, right, top, details };
  });

  function renderDetails(id: LayerId, detailsG: SVGGElement, zTop: number) {
    const nodes: SVGElement[] = [];

    if (id === 'shell') {
      // Camera island cutout on top-left corner + subtle recessed cavity
      const cavity = el('polygon', {
        class: 'hl-detail',
        points: ptsAttr(quadOnZ(P, 4, 4, PW - 4, PD - 4, zTop)),
      });
      const camBump = el('polygon', {
        class: 'hl-detail-fill',
        points: ptsAttr(quadOnZ(P, 6, 6, 22, 24, zTop)),
      });
      const lensA = P(11, 11, zTop);
      const lensB = P(11, 19, zTop);
      const cA = el('circle', {
        class: 'hl-detail',
        cx: round(lensA[0]),
        cy: round(lensA[1]),
        r: '2.2',
      });
      const cB = el('circle', {
        class: 'hl-detail',
        cx: round(lensB[0]),
        cy: round(lensB[1]),
        r: '2.2',
      });
      // Side buttons on left edge
      const btnA1 = P(0, 22, zTop - 2);
      const btnA2 = P(0, 31, zTop - 2);
      const btnB1 = P(0, 35, zTop - 2);
      const btnB2 = P(0, 44, zTop - 2);
      const b1 = el('line', {
        class: 'hl-detail',
        x1: round(btnA1[0]),
        y1: round(btnA1[1]),
        x2: round(btnA2[0]),
        y2: round(btnA2[1]),
        'stroke-width': '1.2',
      });
      const b2 = el('line', {
        class: 'hl-detail',
        x1: round(btnB1[0]),
        y1: round(btnB1[1]),
        x2: round(btnB2[0]),
        y2: round(btnB2[1]),
        'stroke-width': '1.2',
      });
      nodes.push(cavity, camBump, cA, cB, b1, b2);
    } else if (id === 'battery') {
      // L-shaped battery cell outline + MagSafe induction coil ring
      const cell = el('polygon', {
        class: 'hl-detail-fill',
        points: ptsAttr(quadOnZ(P, 7, 24, PW - 10, PD - 9, zTop)),
      });
      const coilCenter = P(PW / 2, PD * 0.56, zTop);
      const coilOuter = el('ellipse', {
        class: 'hl-detail',
        cx: round(coilCenter[0]),
        cy: round(coilCenter[1]),
        rx: '10.5',
        ry: '6.1',
      });
      const coilInner = el('ellipse', {
        class: 'hl-detail',
        cx: round(coilCenter[0]),
        cy: round(coilCenter[1]),
        rx: '6.2',
        ry: '3.6',
      });
      // Flex connector ribbon
      const f1 = P(PW - 10, PD * 0.42, zTop);
      const f2 = P(PW - 4, PD * 0.42, zTop);
      const flex = el('line', {
        class: 'hl-detail',
        x1: round(f1[0]),
        y1: round(f1[1]),
        x2: round(f2[0]),
        y2: round(f2[1]),
      });
      nodes.push(cell, coilOuter, coilInner, flex);
    } else if (id === 'board') {
      // SoC silicon die + NAND chip + PCB bus traces
      const soc = el('polygon', {
        class: 'hl-detail-fill',
        points: ptsAttr(quadOnZ(P, 13, 28, 31, 46, zTop)),
      });
      const nand = el('polygon', {
        class: 'hl-detail-fill',
        points: ptsAttr(quadOnZ(P, 12, 54, 28, 68, zTop)),
      });
      const camMod = el('polygon', {
        class: 'hl-detail',
        points: ptsAttr(quadOnZ(P, 8, 8, 22, 21, zTop)),
      });
      // Trace lines
      for (const tx of [16, 21, 26]) {
        const a = P(tx, 21, zTop);
        const bPt = P(tx, 28, zTop);
        nodes.push(
          el('line', {
            class: 'hl-detail',
            x1: round(a[0]),
            y1: round(a[1]),
            x2: round(bPt[0]),
            y2: round(bPt[1]),
          })
        );
      }
      for (const ty of [34, 39]) {
        const a = P(31, ty, zTop);
        const bPt = P(40, ty, zTop);
        nodes.push(
          el('line', {
            class: 'hl-detail',
            x1: round(a[0]),
            y1: round(a[1]),
            x2: round(bPt[0]),
            y2: round(bPt[1]),
          })
        );
      }
      nodes.push(soc, nand, camMod);
    } else if (id === 'glass') {
      // Display bezel + Dynamic Island + Home indicator + subtle glass sheen lines
      const bezel = el('polygon', {
        class: 'hl-detail',
        points: ptsAttr(quadOnZ(P, 3.5, 4.5, PW - 3.5, PD - 4.5, zTop)),
      });
      const island = el('polygon', {
        class: 'hl-detail-fill',
        points: ptsAttr(quadOnZ(P, 16, 8.5, 30, 12.5, zTop)),
      });
      const hb1 = P(16, PD - 8, zTop);
      const hb2 = P(30, PD - 8, zTop);
      const home = el('line', {
        class: 'hl-detail',
        x1: round(hb1[0]),
        y1: round(hb1[1]),
        x2: round(hb2[0]),
        y2: round(hb2[1]),
        'stroke-width': '1.1',
      });
      const sheen1A = P(7, 26, zTop);
      const sheen1B = P(24, 15, zTop);
      const sheen2A = P(12, 34, zTop);
      const sheen2B = P(34, 20, zTop);
      const s1 = el('line', {
        class: 'hl-detail',
        x1: round(sheen1A[0]),
        y1: round(sheen1A[1]),
        x2: round(sheen1B[0]),
        y2: round(sheen1B[1]),
        'stroke-opacity': '0.45',
      });
      const s2 = el('line', {
        class: 'hl-detail',
        x1: round(sheen2A[0]),
        y1: round(sheen2A[1]),
        x2: round(sheen2B[0]),
        y2: round(sheen2B[1]),
        'stroke-opacity': '0.3',
      });
      nodes.push(bezel, island, home, s1, s2);
    }

    detailsG.replaceChildren(...nodes);
  }

  function layerZ(idx: number, gap: number): number {
    let z = BASE_Z;
    for (let i = 0; i < idx; i++) {
      z += LAYERS[i].thickness + gap;
    }
    return z + liftSprings[idx].x;
  }

  function computeLayerYs(): number[] {
    return LAYERS.map((_, idx) => {
      const z = layerZ(idx, gapSpring.x);
      return P(PW / 2, PD / 2, z + LAYERS[idx].thickness / 2)[1];
    });
  }

  const L = loop(stage, (dt) => {
    let moving = false;
    if (step(gapSpring, dt)) moving = true;
    for (const sp of liftSprings) {
      if (step(sp, dt)) moving = true;
    }

    const zBottom = layerZ(0, gapSpring.x);
    const zTopGlass = layerZ(LAYERS.length - 1, gapSpring.x) + LAYERS[LAYERS.length - 1].thickness;

    guides.forEach((line, i) => {
      const [cx, cy] = cornerCoords[i];
      const p0 = P(cx, cy, zBottom);
      const p1 = P(cx, cy, zTopGlass);
      line.setAttribute('x1', String(round(p0[0])));
      line.setAttribute('y1', String(round(p0[1])));
      line.setAttribute('x2', String(round(p1[0])));
      line.setAttribute('y2', String(round(p1[1])));
    });

    layerGroups.forEach(({ layer, g, left, right, top, details }, idx) => {
      const z0 = layerZ(idx, gapSpring.x);
      const z1 = z0 + layer.thickness;
      const faces = block(P, 0, 0, PW, PD, z0, z1);

      left.setAttribute('points', ptsAttr(faces.left));
      right.setAttribute('points', ptsAttr(faces.right));
      top.setAttribute('points', ptsAttr(faces.top));
      renderDetails(layer.id, details, z1);

      g.classList.toggle('is-active', activeIdx === idx);
      g.classList.toggle('is-dim', activeIdx !== -1 && activeIdx !== idx);
    });

    return moving;
  });
  b.add(L.stop);

  function retarget(px: number | null, py: number | null) {
    if (px === null || py === null) {
      activeIdx = -1;
      gapSpring.to = restGap();
      liftSprings.forEach((sp) => {
        sp.to = 0;
      });
      read(opts.rest);
    } else {
      const xRatio = clamp(px / 200, 0, 1);
      gapSpring.to = 5 + xRatio * (10 + intensity * 14);

      const ys = computeLayerYs();
      let best = 0;
      ys.forEach((y, idx) => {
        if (Math.abs(y - py) < Math.abs(ys[best] - py)) best = idx;
      });
      activeIdx = best;
      liftSprings.forEach((sp, idx) => {
        sp.to = idx === best ? 4 : idx > best ? 3 : 0;
      });
      read(LAYERS[best].id);
    }
    L.wake();
  }

  b.add(
    pointer(stage, {
      move: ([px, py]) => retarget(px, py),
      leave: () => retarget(null, null),
    })
  );

  b.add(() => svg.replaceChildren());

  return {
    update(nextIntensity: number) {
      intensity = clamp(nextIntensity, 0, 1);
      if (activeIdx === -1) {
        gapSpring.to = restGap();
        L.wake();
      }
    },
    destroy: b.dispose,
  };
};
