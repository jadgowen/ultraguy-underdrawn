// Everything that isn't a box: floors with corners cut off them, floors with no corners, things that go up as you go along, and hills.
// Each one's a box with something to say about how high the top of it is. How it's drawn is worked out from the same figures, in formed.ts.
import { DEEP, type Mat, type Solid, solids } from './kit';

export type P2 = readonly [number, number]; export type P3 = readonly [number, number, number];
export type Drawn = { zone: string; m: Mat; /** Edged, and with what stands on it left off. */ plain?: boolean } & (
  | { k: 'flat'; pts: P2[]; holes: P2[][]; y0: number; y1: number }
  | { k: 'sweep'; at: { l: P2; r: P2; y: number }[]; th: number }
  | { k: 'hill'; x0: number; x1: number; z0: number; z1: number; h: (x: number, z: number) => number });
export const drawn: Drawn[] = [];
export const inside = (p: readonly P2[], x: number, z: number): boolean => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
/** The same answer as `inside`, and a great deal sooner: it's in squares, and only the ones that the edge goes through have to be worked out every time. */
export function within(p: readonly P2[], C = 0.5): (x: number, z: number) => boolean {
  const { x0, x1, z0, z1 } = span(p), w = Math.floor((x1 - x0) / C) + 1, h = Math.floor((z1 - z0) / C) + 1; if (p.length < 5 || w * h > 60000) return (x, z) => inside(p, x, z);
  let q: Uint8Array | null = null; const E = 1e-6, col = (v: number): number => Math.max(0, Math.min(w - 1, Math.floor((v - x0) / C))), row = (v: number): number => Math.max(0, Math.min(h - 1, Math.floor((v - z0) / C)));
  const rule = (): Uint8Array => { const g = new Uint8Array(w * h); for (let i = 0; i < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / C)); for (let k = 0; k < n; k++) { const ux = ax + ((bx - ax) * k) / n, uz = az + ((bz - az) * k) / n, vx = ax + ((bx - ax) * (k + 1)) / n, vz = az + ((bz - az) * (k + 1)) / n; for (let c = col(Math.min(ux, vx) - E); c <= col(Math.max(ux, vx) + E); c++) for (let r = row(Math.min(uz, vz) - E); r <= row(Math.max(uz, vz) + E); r++) g[r * w + c] = 3; } } return g; };
  return (x, z) => { if (x < x0 || x > x1 || z < z0 || z > z1) return false; q ??= rule(); const i = row(z) * w + col(x), k = q[i]; if (k === 3) return inside(p, x, z); if (k) return k === 1; const r = inside(p, x, z); q[i] = r ? 1 : 2; return r; };
}
const span = (p: readonly P2[]): { x0: number; x1: number; z0: number; z1: number } => ({ x0: Math.min(...p.map((q) => q[0])), x1: Math.max(...p.map((q) => q[0])), z0: Math.min(...p.map((q) => q[1])), z1: Math.max(...p.map((q) => q[1])) });
type O = Partial<Solid> & { plain?: boolean };
/** Level on top, and whatever shape you like round the outside. Down to the bottom of everything, unless it's told how thick. */
export function flat(zone: string, m: Mat, pts: P2[], y1: number, th = y1 - DEEP, holes: P2[][] = [], o: O = {}): Solid {
  const { plain, ...e } = o, on = within(pts), out = holes.map((h) => within(h)), b: Solid = { m: 'none', as: m, zone, ...span(pts), y0: y1 - th, y1, top: (x, z) => (on(x, z) && !out.some((h) => h(x, z)) ? y1 : null), ...e }; solids.push(b); drawn.push({ zone, m, k: 'flat', pts, holes, y0: y1 - th, y1, plain }); return b;
}
/** Along a line, so wide, going up or down as it goes. Bends are cut across the corner. */
export function sweep(zone: string, m: Mat, line: P3[], w: number, th = 0.5, o: O = {}): void {
  const { plain, ...e } = o, at = line.map(([x, z, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], u = (p: P3, q: P3): [number, number] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, q = i ? u(a, line[i]) : u(line[i], b), r = i < line.length - 1 ? u(line[i], b) : q, tx = q[0] + r[0], tz = q[1] + r[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, k = w / 2 / Math.max(0.5, nx * -q[1] + nz * q[0]); return { l: [x + nx * k, z + nz * k] as P2, r: [x - nx * k, z - nz * k] as P2, y }; });
  for (let i = 0; i + 1 < at.length; i++) { const a = at[i], b = at[i + 1], pts = [a.l, a.r, b.r, b.l], ax = (a.l[0] + a.r[0]) / 2, az = (a.l[1] + a.r[1]) / 2, dx = (b.l[0] + b.r[0]) / 2 - ax, dz = (b.l[1] + b.r[1]) / 2 - az, L = dx * dx + dz * dz; const B = span(pts);
    solids.push({ m: 'none', as: m, zone, x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, y0: Math.min(a.y, b.y) - th, y1: Math.max(a.y, b.y), th, hop: true, top: (x, z) => (inside(pts, x, z) ? a.y + (b.y - a.y) * Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : null), ...e }); }
  drawn.push({ zone, m, k: 'sweep', at, th, plain });
}
/** Ground, with some shape to it. */
export function hill(zone: string, m: Mat, x0: number, x1: number, z0: number, z1: number, h: (x: number, z: number) => number, o: O = {}): void {
  const { plain, ...e } = o; let y1 = -99; for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) y1 = Math.max(y1, h(x, z)); solids.push({ m: 'none', as: m, zone, x0, x1, z0, z1, y0: DEEP, y1: y1 + 0.02, hop: true, top: h, ...e }); drawn.push({ zone, m, k: 'hill', x0, x1, z0, z1, h, plain });
}
const TAU = Math.PI * 2;
/** Round the edge of a circle, from one angle to another: nought's out along x, and a quarter of the way's out along z. */
export const bow = (x: number, z: number, r: number, a0 = 0, a1 = TAU, n = Math.max(8, Math.ceil((Math.abs(a1 - a0) * r) / 0.9))): P2[] => Array.from({ length: n + (Math.abs(a1 - a0) > TAU - 0.01 ? 0 : 1) }, (_, i): P2 => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** A slice of a ring. */
export const slice = (x: number, z: number, r0: number, r1: number, a0: number, a1: number): P2[] => [...bow(x, z, r1, a0, a1), ...bow(x, z, r0, a1, a0)];
/** A rectangle that hasn't been put down straight. */
export const askew = (x: number, z: number, w: number, d: number, deg: number): P2[] => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]): P2 => [x + a * c - b * s, z + a * s + b * c]); };
/** Nobody drew it with a ruler. */
export const blob = (x: number, z: number, r: number, seed: number, by = 0.22): P2[] => Array.from({ length: 22 }, (_, i): P2 => { const a = (i / 22) * TAU, q = r * (1 + by * (0.6 * Math.sin(a * 2 + seed) + 0.4 * Math.sin(a * 5 + seed * 2.3))); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; });
/** Round and round, and up. */
export const coil = (x: number, z: number, r0: number, r1: number, a0: number, a1: number, y0: number, y1: number): P3[] => { const n = Math.ceil(Math.abs(a1 - a0) / 0.22); return Array.from({ length: n + 1 }, (_, i): P3 => { const k = i / n, a = a0 + (a1 - a0) * k, r = r0 + (r1 - r0) * k; return [x + Math.cos(a) * r, z + Math.sin(a) * r, y0 + (y1 - y0) * k]; }); };
