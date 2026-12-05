export type Vec3 = [number, number, number];
export type Vec2 = [number, number];
export type Projector = (x: number, y: number, z: number) => Vec2;

export type Camera = {
  cos: number;
  sin: number;
  pitch: number;
  scale: number;
  ox: number;
  oy: number;
};

export type BlockFaces = {
  top: Vec2[];
  left: Vec2[];
  right: Vec2[];
};

export const round = (n: number): number => Math.round(n * 100) / 100;

export const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

export function camera(deg: number, pitch: number, _zoom = 1): Camera {
  const rad = (deg * Math.PI) / 180;
  return {
    cos: Math.cos(rad),
    sin: Math.sin(rad),
    pitch,
    scale: 1,
    ox: 0,
    oy: 0,
  };
}

export function corners(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z0: number,
  z1: number
): Vec3[] {
  return [
    [x0, y0, z0],
    [x1, y0, z0],
    [x0, y1, z0],
    [x1, y1, z0],
    [x0, y0, z1],
    [x1, y0, z1],
    [x0, y1, z1],
    [x1, y1, z1],
  ];
}

function rawProject(c: Camera, x: number, y: number, z: number): Vec2 {
  return [
    (x - y) * c.cos,
    (x + y) * c.sin * c.pitch * 2 - z,
  ];
}

export function fit(
  c: Camera,
  pts: Vec3[],
  width: number,
  height: number,
  pad = 10
): Camera {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const [x, y, z] of pts) {
    const [px, py] = rawProject(c, x, y, z);
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }

  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);

  c.scale = scale;
  c.ox = width / 2 - ((minX + maxX) / 2) * scale;
  c.oy = height / 2 - ((minY + maxY) / 2) * scale;
  return c;
}

export function project(c: Camera): Projector {
  return (x: number, y: number, z: number): Vec2 => {
    const [px, py] = rawProject(c, x, y, z);
    return [c.ox + px * c.scale, c.oy + py * c.scale];
  };
}

export function block(
  P: Projector,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z0: number,
  z1: number
): BlockFaces {
  const p001 = P(x0, y0, z1);
  const p101 = P(x1, y0, z1);
  const p111 = P(x1, y1, z1);
  const p011 = P(x0, y1, z1);

  const p100 = P(x1, y0, z0);
  const p110 = P(x1, y1, z0);
  const p010 = P(x0, y1, z0);

  return {
    top: [p001, p101, p111, p011],
    left: [p011, p111, p110, p010],
    right: [p101, p100, p110, p111],
  };
}
