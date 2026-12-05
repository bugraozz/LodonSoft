import { round, type BlockFaces, type Vec2 } from './iso';

export type Solid = {
  g: SVGGElement;
  left: SVGPolygonElement;
  right: SVGPolygonElement;
  top: SVGPolygonElement;
};

export type MountContext = {
  stage: HTMLElement;
  svg: SVGSVGElement;
  read: HTMLElement;
};

export type MountInstance = {
  set: (v: number) => void;
  destroy: () => void;
};

export type Mount<T extends object = object> = (
  ctx: MountContext,
  reach: number,
  opts?: T
) => MountInstance;

const SVG_NS = 'http://www.w3.org/2000/svg';

export function bag() {
  const fns: (() => void)[] = [];
  return {
    add(fn: () => void) {
      fns.push(fn);
    },
    dispose() {
      for (let i = fns.length - 1; i >= 0; i--) {
        try {
          fns[i]();
        } catch {
          // ignore cleanup errors on unmount
        }
      }
      fns.length = 0;
    },
  };
}

export function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> | null,
  parent?: Element | null
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
  }
  if (parent) parent.appendChild(node);
  return node;
}

export function solid(parent: Element): Solid {
  const g = el('g', { class: 'solid' }, parent);
  const left = el('polygon', { class: 'face left' }, g);
  const right = el('polygon', { class: 'face right' }, g);
  const top = el('polygon', { class: 'face top' }, g);
  return { g, left, right, top };
}

function toPoints(face: Vec2[]): string {
  return face.map(([x, y]) => `${round(x)},${round(y)}`).join(' ');
}

export function draw(s: Solid, b: BlockFaces): void {
  s.left.setAttribute('points', toPoints(b.left));
  s.right.setAttribute('points', toPoints(b.right));
  s.top.setAttribute('points', toPoints(b.top));
}

export function loop(stage: HTMLElement, tick: (dt: number) => boolean) {
  let raf = 0;
  let last = 0;
  let alive = true;

  const frame = (now: number) => {
    raf = 0;
    if (!alive || !stage.isConnected) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (tick(dt)) {
      raf = requestAnimationFrame(frame);
    } else {
      last = 0;
    }
  };

  // Paint initial frame synchronously
  tick(0);

  return {
    wake() {
      if (!alive || raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      alive = false;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
  };
}

export function pointer(
  stage: HTMLElement,
  handlers: {
    move: (p: Vec2) => void;
    leave: () => void;
  }
) {
  const toViewBox = (e: PointerEvent): Vec2 => {
    const svg = stage.querySelector('svg');
    const target = svg ?? stage;
    const rect = target.getBoundingClientRect();
    const vb = svg?.viewBox.baseVal;
    const vw = vb && vb.width ? vb.width : 200;
    const vh = vb && vb.height ? vb.height : 160;
    const w = rect.width || 1;
    const h = rect.height || 1;
    return [((e.clientX - rect.left) / w) * vw, ((e.clientY - rect.top) / h) * vh];
  };

  const onMove = (e: PointerEvent) => handlers.move(toViewBox(e));
  const onLeave = () => handlers.leave();

  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerleave', onLeave);

  return () => {
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerleave', onLeave);
  };
}
