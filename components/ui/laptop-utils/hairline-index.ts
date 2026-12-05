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
import {
  create,
  type Engine,
  type Figure,
  type HairlineOptions,
} from '@/components/ui/hairline-phone-utils/mount';

export type { Figure, HairlineOptions };

const LW = 76;
const LD = 52;
const BASE_H = 3.2;
const LID_T = 1.8;

function ptsAttr(pts: Vec2[]): string {
  return pts.map(([x, y]) => `${round(x)},${round(y)}`).join(' ');
}

function quadZ(
  P: Projector,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z: number
): Vec2[] {
  return [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)];
}

const laptopEngine: Engine = ({ stage, svg, read }, opts) => {
  const b = bag();
  const c = camera(30, 0.5, 1.5);
  // Bounding volume includes lid swung back up to ~135°
  fit(c, corners(0, -34, LW, LD, 0, BASE_H + LD + 4), 200, 160, 12);
  const P = project(c);

  let intensity = clamp(opts.intensity, 0, 1);
  let hovering = false;
  const restAngle = 104;
  const angleSpring: Spring = spring(restAngle, 145, 20, 0.05);

  const rootG = el('g', { class: 'hl-layer' }, svg);

  // Base chassis (drawn once, static)
  const baseFaces = block(P, 0, 0, LW, LD, 0, BASE_H);
  el('polygon', { class: 'hl-face hl-left', points: ptsAttr(baseFaces.left) }, rootG);
  el('polygon', { class: 'hl-face hl-right', points: ptsAttr(baseFaces.right) }, rootG);
  el('polygon', { class: 'hl-face hl-top', points: ptsAttr(baseFaces.top) }, rootG);

  // Keyboard well & keycap grid rows
  el(
    'polygon',
    {
      class: 'hl-detail',
      points: ptsAttr(quadZ(P, 7, 6, LW - 7, LD - 20, BASE_H)),
    },
    rootG
  );
  for (let r = 0; r < 4; r++) {
    const ky = 9.5 + r * 4.4;
    const p1 = P(9, ky, BASE_H);
    const p2 = P(LW - 9, ky, BASE_H);
    el(
      'line',
      {
        class: 'hl-detail',
        x1: round(p1[0]),
        y1: round(p1[1]),
        x2: round(p2[0]),
        y2: round(p2[1]),
        'stroke-opacity': '0.6',
      },
      rootG
    );
  }
  for (let col = 1; col < 8; col++) {
    const kx = 7 + (col * (LW - 14)) / 8;
    const p1 = P(kx, 6, BASE_H);
    const p2 = P(kx, LD - 20, BASE_H);
    el(
      'line',
      {
        class: 'hl-detail',
        x1: round(p1[0]),
        y1: round(p1[1]),
        x2: round(p2[0]),
        y2: round(p2[1]),
        'stroke-opacity': '0.35',
      },
      rootG
    );
  }

  // Trackpad & thumb notch
  el(
    'polygon',
    {
      class: 'hl-detail-fill',
      points: ptsAttr(quadZ(P, 25, LD - 16.5, LW - 25, LD - 3.5, BASE_H)),
    },
    rootG
  );
  const notchA = P(LW / 2 - 6, LD, BASE_H - 0.8);
  const notchB = P(LW / 2 + 6, LD, BASE_H - 0.8);
  el(
    'line',
    {
      class: 'hl-detail',
      x1: round(notchA[0]),
      y1: round(notchA[1]),
      x2: round(notchB[0]),
      y2: round(notchB[1]),
      'stroke-width': '1',
    },
    rootG
  );

  // Dynamic Lid group (re-projected every animation step)
  const lidG = el('g', null, rootG);
  const lidSideRight = el('polygon', { class: 'hl-face hl-right' }, lidG);
  const lidTopRim = el('polygon', { class: 'hl-face hl-top' }, lidG);
  const lidScreenShell = el('polygon', { class: 'hl-face hl-left' }, lidG);
  const lidScreenInner = el('polygon', { class: 'hl-detail-fill' }, lidG);
  const lidBezelTopBar = el('line', { class: 'hl-detail' }, lidG);
  const lidUiCardA = el('polygon', { class: 'hl-detail' }, lidG);
  const lidUiCardB = el('polygon', { class: 'hl-detail' }, lidG);
  const lidCam = el('circle', { class: 'hl-detail', r: '0.9' }, lidG);

  function lidPoint(x: number, u: number, w: number, thetaRad: number): Vec2 {
    const y = u * Math.cos(thetaRad) - w * Math.sin(thetaRad);
    const z = BASE_H + u * Math.sin(thetaRad) + w * Math.cos(thetaRad);
    return P(x, y, z);
  }

  function lidQuad(
    x0: number,
    u0: number,
    x1: number,
    u1: number,
    w: number,
    thetaRad: number
  ): Vec2[] {
    return [
      lidPoint(x0, u0, w, thetaRad),
      lidPoint(x1, u0, w, thetaRad),
      lidPoint(x1, u1, w, thetaRad),
      lidPoint(x0, u1, w, thetaRad),
    ];
  }

  const L = loop(stage, (dt) => {
    const moving = step(angleSpring, dt);
    const rad = (angleSpring.x * Math.PI) / 180;

    // Right edge thickness of lid (x = LW)
    const rightFace = [
      lidPoint(LW, 0, 0, rad),
      lidPoint(LW, LD, 0, rad),
      lidPoint(LW, LD, LID_T, rad),
      lidPoint(LW, 0, LID_T, rad),
    ];
    // Top rim edge of lid (u = LD)
    const topRim = [
      lidPoint(0, LD, 0, rad),
      lidPoint(LW, LD, 0, rad),
      lidPoint(LW, LD, LID_T, rad),
      lidPoint(0, LD, LID_T, rad),
    ];
    // Inner screen face (w = 0)
    const screenFace = lidQuad(0, 0, LW, LD, 0, rad);

    lidSideRight.setAttribute('points', ptsAttr(rightFace));
    lidTopRim.setAttribute('points', ptsAttr(topRim));
    lidScreenShell.setAttribute('points', ptsAttr(screenFace));

    // Inner display viewport & clean UI wireframe cards
    lidScreenInner.setAttribute('points', ptsAttr(lidQuad(3.2, 3.2, LW - 3.2, LD - 3.2, 0, rad)));
    const barA = lidPoint(6, LD - 8.5, 0, rad);
    const barB = lidPoint(LW - 6, LD - 8.5, 0, rad);
    lidBezelTopBar.setAttribute('x1', String(round(barA[0])));
    lidBezelTopBar.setAttribute('y1', String(round(barA[1])));
    lidBezelTopBar.setAttribute('x2', String(round(barB[0])));
    lidBezelTopBar.setAttribute('y2', String(round(barB[1])));

    lidUiCardA.setAttribute('points', ptsAttr(lidQuad(7, 8, 34, LD - 12, 0, rad)));
    lidUiCardB.setAttribute('points', ptsAttr(lidQuad(38, 8, LW - 7, LD - 12, 0, rad)));

    const camPt = lidPoint(LW / 2, LD - 1.6, 0, rad);
    lidCam.setAttribute('cx', String(round(camPt[0])));
    lidCam.setAttribute('cy', String(round(camPt[1])));

    rootG.classList.toggle('is-active', hovering);
    return moving;
  });
  b.add(L.stop);

  function retarget(py: number | null) {
    if (py === null) {
      hovering = false;
      angleSpring.to = restAngle;
      read(opts.rest);
    } else {
      hovering = true;
      // Top of stage opens lid wider; bottom closes lid toward keyboard
      const t = clamp(1 - (py - 16) / 128, 0, 1);
      const minAngle = 18;
      const maxAngle = 112 + intensity * 22;
      const target = minAngle + t * (maxAngle - minAngle);
      angleSpring.to = target;
      read(`${Math.round(target)}°`);
    }
    L.wake();
  }

  b.add(
    pointer(stage, {
      move: ([, py]) => retarget(py),
      leave: () => retarget(null),
    })
  );

  b.add(() => svg.replaceChildren());

  return {
    update(nextIntensity: number) {
      intensity = clamp(nextIntensity, 0, 1);
    },
    destroy: b.dispose,
  };
};

/**
 * A thin laptop: the pointer's height sets how far the lid stands open,
 * and the lid follows it on a spring.
 */
export function laptop(elNode: HTMLElement, options?: HairlineOptions): Figure {
  return create(
    {
      id: 'laptop',
      label:
        "A thin laptop: the pointer's height sets how far the lid stands open, and the lid follows it on a spring.",
      rest: 'rest',
      engine: laptopEngine,
    },
    elNode,
    options
  );
}
