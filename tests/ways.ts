// Getting about, for the tests: walking in straight lines, and everywhere he could possibly get to.
import { type Body, CLIMB, World } from '../src/world/collide';
import { curls, fogs, gates, lamps, leaves, pictures, ports, rooms, scenery, solids, START, through, TILE } from '../src/world/level';
export const build = (...open: string[]): World => { const w = new World(); for (const s of solids) w.add({ ...s }); w.add({ x0: TILE.x0, x1: TILE.x0 + TILE.n * TILE.size, z0: TILE.z0, z1: TILE.z0 + TILE.n * TILE.size, y0: 14, y1: TILE.y }); for (const l of leaves) w.add({ x0: l.x0, x1: l.x1, y0: l.y - 0.4, y1: l.y, z0: l.z0, z1: l.z1, hop: true }); for (const p of scenery) if (!p.din) w.add({ x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y1, z0: p.z0, z1: p.z1 }); for (const b of [...gates.map((g) => g.box), ...fogs.map((f) => f.box)]) w.add({ ...b, off: open.includes(b.id!) }); return w; };
export type P = [number, number] | [number, number, number];
/** A straight line through one of the extra rooms isn't one: this is the way that goes round what's in it. */
const round = (from: { x: number; z: number }, path: P[]): P[] => path.flatMap((p, i) => { const a = i ? path[i - 1][1] : from.z, q = rooms.find((r) => a < r.z + 1 && p[1] > r.z + 47); return q ? [[0, q.z + 0.6], ...(through[q.zone] as P[]), [0, q.z + 47.4], p] : [p]; });
/** Walks in straight lines from point to point (a third number checks how high up it's got); says where it got stuck. */
export function walk(w: World, from: { x: number; y: number; z: number }, path: P[]): { b: Body; stuck: string | null } {
  const b: Body = { x: from.x, y: from.y, z: from.z, vy: 0, r: 0.36, h: 1.7, grounded: true };
  for (const [x, z, y] of round(from, path)) { let t = 0; while (Math.hypot(x - b.x, z - b.z) > 0.4) { const l = Math.hypot(x - b.x, z - b.z); w.slide(b, ((x - b.x) / l) * 5 / 60, ((z - b.z) / l) * 5 / 60); w.fall(b, 1 / 60); if (++t > 60 * 30 || b.y < -7) return { b, stuck: `on the way to ${x},${z}: at ${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)}` }; } if (y !== undefined && Math.abs(b.y - y) > 0.5) return { b, stuck: `at ${x},${z} but ${b.y.toFixed(1)} up, not ${y}` }; }
  return { b, stuck: null };
}
export const lamp = (id: string) => lamps.find((l) => l.id === id)!;
export const at = (id: string) => gates.find((g) => g.id === id)!;
export const LOOP: P[] = [[0, 8], [0, 28], [8, 39], [33, 39], [61, 40], [61, 60], [60, 68.5], [29, 68.5], [25, 77], [20, 77], [20, 61], [16, 61], [16, 66], [8, 66], [1.6, 50]];
export const near = (b: Body, p: { x: number; z: number }) => Math.hypot(b.x - p.x, b.z - p.z);

export const flood = (w: World): Body[] => {
  const G = 0.5; const seen = new Map<string, Body>(); const key = (b: Body) => `${Math.round(b.x / G)},${Math.round(b.y)},${Math.round(b.z / G)}`;
  const q: Body[] = [{ x: START.x, y: START.y, z: START.z, vy: 0, r: 0.36, h: 1.7, grounded: true }]; seen.set(key(q[0]), q[0]);
  while (q.length) { const b = q.pop()!; for (const p of [...pictures, ...ports]) if (Math.hypot(p.at[0] - b.x, p.at[2] - b.z) < 1 && Math.abs(p.at[1] - b.y) < 1) { const n = { ...b, x: p.to[0], y: p.to[1], z: p.to[2] }, k = key(n); if (!seen.has(k)) { seen.set(k, n); q.push(n); } } for (const [dx, dz] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const n = { ...b }; for (let i = 0; i < 6; i++) { w.slide(n, dx / 6, dz / 6); w.fall(n, 1 / 60); } for (let i = 0; i < 90 && !n.grounded && n.y > -7; i++) w.fall(n, 1 / 60); if (n.y < -7) continue; const k = key(n); if (!seen.has(k)) { seen.set(k, n); q.push(n); } } }
  return [...seen.values()];
};
/** The same, but he can run, jump, and dash once in the air. Only tries it where walking won't do. */
export const leaps = (w: World, twice = false): Body[] => {
  const G = 0.5, seen = new Map<string, Body>(), key = (b: Body) => `${Math.round(b.x / G)},${Math.round(b.y)},${Math.round(b.z / G)}`, tried = new Set<string>(); const q: Body[] = [{ x: START.x, y: START.y, z: START.z, vy: 0, r: 0.36, h: 1.7, grounded: true }]; seen.set(key(q[0]), q[0]);
  const add = (n: Body) => { if (n.y < -7 || !n.grounded) return; n.lim = undefined; const k = key(n); if (!seen.has(k)) { seen.set(k, n); q.push(n); } };
  while (q.length) {
    const b = q.pop()!; for (const p of [...pictures, ...ports]) if (Math.hypot(p.at[0] - b.x, p.at[2] - b.z) < 1 && Math.abs(p.at[1] - b.y) < 1) add({ ...b, x: p.to[0], y: p.to[1], z: p.to[2] });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { ...b }; for (let i = 0; i < 6; i++) { w.slide(n, (dx * G) / 6, (dz * G) / 6); w.fall(n, 1 / 60); } const plain = n.grounded && Math.hypot(n.x - b.x, n.z - b.z) > 0.4; for (let i = 0; i < 90 && !n.grounded && n.y > -7; i++) w.fall(n, 1 / 60); add(n);
      if (plain && !curls.some((c) => Math.hypot(c.x - b.x, c.z - b.z) < c.r && Math.abs(c.y - b.y) < 0.4)) continue; const tk = `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.z)},${dx},${dz}`; if (tried.has(tk)) continue; tried.add(tk);
      const up = curls.find((c) => Math.hypot(c.x - b.x, c.z - b.z) < c.r && Math.abs(c.y - b.y) < 0.4)?.v;
      for (const dashAt of [99, 12, 26]) for (const a of [0, 0.5, -0.5]) { const j = { ...b, vy: up ?? 7.6, grounded: false, lim: b.y + CLIMB }, c = Math.cos(a), s = Math.sin(a), ux = dx * c - dz * s, uz = dx * s + dz * c; for (let i = 0; i < 190 && !j.grounded && j.y > -7; i++) { if (twice && i === 32) j.vy = 7.6; const d = i >= dashAt && i < dashAt + 16; if (d) j.vy = Math.max(0, i < dashAt + 12 ? 0.2 : j.vy); const v = (d ? 14.2 : 8.4) / 60; w.slide(j, ux * v, uz * v); w.fall(j, 1 / 60); } add(j); }
    }
  }
  return [...seen.values()];
};
