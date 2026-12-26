import { describe, expect, it } from 'vitest';
import { fogs, solids, spawns, zones } from '../src/world/level';

const inside = (x: number, y: number, z: number): boolean => solids.some((b) => x > b.x0 && x < b.x1 && z >= b.z0 && z <= b.z1 && y > b.y0 && y < (b.top ? b.top(x, z) ?? -99 : b.y1));
describe('the ways in to them', () => {
  for (const f of fogs) it(`${f.k}: you ask at the fog, and not somewhere else`, () => {
    const b = f.box, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, d = (p: readonly number[]): number => Math.hypot(Math.max(b.x0 - p[0], 0, p[0] - b.x1), Math.max(b.z0 - p[2], 0, p[2] - b.z1));
    expect(d(f.at), 'where you stand').toBeLessThan(3); expect(d(f.to), 'where you come out').toBeLessThan(7);
    // one on each side of it
    const s = (p: readonly number[]): number => (p[0] - cx) * Math.sin(f.yaw) + (p[2] - cz) * Math.cos(f.yaw); expect(s(f.at)).toBeLessThan(0); expect(s(f.to)).toBeGreaterThan(0);
    for (const p of [f.at, f.to]) { expect(inside(p[0], p[1] + 1, p[2])).toBe(false); /* his floor's in tiles, and they come up */ if (f.k !== 'slate') expect(inside(p[0], p[1] - 0.2, p[2]), 'something to stand on').toBe(true); }
    const e = spawns.find((q) => q.k === f.k); if (e) expect(Math.hypot(e.x - f.to[0], e.z - f.to[2]), 'whoever it is').toBeLessThan(45); expect(zones.length).toBeGreaterThan(0);
  });
});
