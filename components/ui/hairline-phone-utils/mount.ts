export type HairlineOptions = {
  intensity?: number;
  theme?: 'dark' | 'light' | 'auto';
  label?: string;
  onRead?: (text: string) => void;
};

export type Figure = {
  update: (options?: HairlineOptions) => void;
  destroy: () => void;
};

export type EngineContext = {
  stage: HTMLElement;
  svg: SVGSVGElement;
  read: (text: string) => void;
};

export type EngineInstance = {
  update?: (intensity: number) => void;
  destroy: () => void;
};

export type Engine = (
  ctx: EngineContext,
  opts: { intensity: number; rest: string }
) => EngineInstance;

export type FigureSpec = {
  id: string;
  label: string;
  rest: string;
  engine: Engine;
};

const STYLE_ID = 'hairline-phone-styles';

function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .hairline-figure {
      position: relative;
      display: block;
      user-select: none;
      --hl-plate: var(--hairline-plate, #090a0d);
      --hl-hi: var(--hairline-hi, #f7f8f8);
      --hl-edge: var(--hairline-edge, rgba(255, 255, 255, 0.36));
      --hl-mid: var(--hairline-mid, rgba(255, 255, 255, 0.18));
      --hl-lo: var(--hairline-lo, rgba(255, 255, 255, 0.13));
    }
    .hairline-figure svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .hairline-figure .hl-layer .hl-face {
      transition: fill 0.16s ease, stroke 0.16s ease, opacity 0.16s ease;
      stroke-linejoin: round;
      stroke-width: 0.75;
    }
    .hairline-figure .hl-layer .hl-top {
      fill: var(--hl-plate);
      fill-opacity: 0.86;
      stroke: var(--hl-edge);
    }
    .hairline-figure .hl-layer .hl-left {
      fill: var(--hl-plate);
      fill-opacity: 0.94;
      stroke: var(--hl-edge);
    }
    .hairline-figure .hl-layer .hl-right {
      fill: var(--hl-plate);
      fill-opacity: 0.98;
      stroke: var(--hl-mid);
    }
    .hairline-figure .hl-layer .hl-detail {
      fill: none;
      stroke: var(--hl-mid);
      stroke-width: 0.7;
      transition: stroke 0.16s ease, opacity 0.16s ease;
    }
    .hairline-figure .hl-layer .hl-detail-fill {
      fill: var(--hl-mid);
      fill-opacity: 0.18;
      stroke: var(--hl-mid);
      stroke-width: 0.7;
      transition: fill 0.16s ease, stroke 0.16s ease, opacity 0.16s ease;
    }
    .hairline-figure .hl-layer.is-dim {
      opacity: 0.45;
    }
    .hairline-figure .hl-layer.is-active .hl-top,
    .hairline-figure .hl-layer.is-active .hl-left,
    .hairline-figure .hl-layer.is-active .hl-right {
      stroke: var(--hl-hi);
      stroke-width: 0.95;
    }
    .hairline-figure .hl-layer.is-active .hl-detail {
      stroke: var(--hl-hi);
    }
    .hairline-figure .hl-layer.is-active .hl-detail-fill {
      stroke: var(--hl-hi);
      fill: var(--hl-hi);
      fill-opacity: 0.12;
    }
  `;
  document.head.appendChild(style);
}

export function create(
  spec: FigureSpec,
  host: HTMLElement,
  options?: HairlineOptions
): Figure {
  ensureStyles();

  let currentOpts: HairlineOptions = { ...options };
  host.classList.add('hairline-figure');
  host.dataset.figure = spec.id;
  host.setAttribute('role', 'img');
  host.setAttribute('aria-label', options?.label ?? spec.label);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 200 160');
  svg.setAttribute('aria-hidden', 'true');

  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = spec.rest;

  host.replaceChildren(svg, sr);

  const read = (text: string) => {
    if (sr.textContent !== text) {
      sr.textContent = text;
      currentOpts.onRead?.(text);
    }
  };

  const intensity = typeof options?.intensity === 'number' ? options.intensity : 0.6;
  const instance = spec.engine({ stage: host, svg, read }, { intensity, rest: spec.rest });

  return {
    update(next?: HairlineOptions) {
      currentOpts = { ...next };
      host.setAttribute('aria-label', next?.label ?? spec.label);
      const nextIntensity = typeof next?.intensity === 'number' ? next.intensity : 0.6;
      instance.update?.(nextIntensity);
    },
    destroy() {
      instance.destroy();
      host.replaceChildren();
    },
  };
}
