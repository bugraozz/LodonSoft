export type Spring = {
  x: number;
  v: number;
  to: number;
  k: number;
  d: number;
  eps: number;
};

export function spring(
  init: number,
  stiffness: number,
  damping: number,
  eps = 0.05
): Spring {
  return {
    x: init,
    v: 0,
    to: init,
    k: stiffness,
    d: damping,
    eps,
  };
}

export function step(sp: Spring, dt: number): boolean {
  const f = -sp.k * (sp.x - sp.to) - sp.d * sp.v;
  sp.v += f * dt;
  sp.x += sp.v * dt;

  if (Math.abs(sp.x - sp.to) < sp.eps && Math.abs(sp.v) < sp.eps) {
    sp.x = sp.to;
    sp.v = 0;
    return false;
  }
  return true;
}
