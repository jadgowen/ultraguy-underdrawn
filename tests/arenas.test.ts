// Where they're all waiting: that no two are alike, that he can get to all of it, and that whoever it is can get to him.
import { ExtrudeGeometry, Shape, Vector2 } from 'three';
import { describe, expect, it } from 'vitest';
import { arenas, fogs, gates, solids, spawns } from '../src/world/level';
import { drawn, inside, within } from '../src/world/shapes';
import { DEFS } from '../src/game/moves';
import { Field } from '../src/game/paths';
import { build } from './ways';

const w = build(...gates.map((g) => g.box.id!), ...fogs.map((f) => f.box.id!));
describe('where each of them is waiting', () => {
  it('is all facing some way or other', () => { // anything that isn't goes black, and takes the whole screen with it
    const bad: string[] = []; for (const d of drawn) if (d.k === 'flat') { const g = new ExtrudeGeometry(new Shape(d.pts.map(([x, z]) => new Vector2(x, z))), { depth: d.y1 - d.y0, bevelEnabled: false, steps: 1 }).toNonIndexed(), n = g.attributes.normal; let z = 0; for (let i = 0; i < n.count; i++) if (!(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 0.5)) z++; if (z) bad.push(`${d.zone} ${z}`); } expect(bad).toEqual([]); });
  it('says the same thing quickly as it does slowly', () => { let s = 11, n = 0; const rnd = (): number => (s = (s * 16807) % 2147483647) / 2147483647; for (const d of drawn) if (d.k === 'flat') { const f = within(d.pts), X = d.pts.map((p) => p[0]), Z = d.pts.map((p) => p[1]), x0 = Math.min(...X), z0 = Math.min(...Z), w = Math.max(...X) - x0, h = Math.max(...Z) - z0; for (let i = 0; i < 1500; i++) { const x = x0 - 0.2 + rnd() * (w + 0.4), z = z0 - 0.2 + rnd() * (h + 0.4); if (f(x, z) !== inside(d.pts, x, z)) n++; } } expect(n).toBe(0); });
  it('has a shape of its own for nearly all of them, and a name', () => { expect(arenas.length).toBeGreaterThan(22); expect(new Set(arenas.map((a) => a.name)).size).toBe(arenas.length); const sig = arenas.map((a) => JSON.stringify(drawn.filter((d) => d.k === 'flat' && d.zone === a.zone && d.pts.every(([x, z]) => x >= a.x0 - 0.01 && x <= a.x1 + 0.01 && z >= a.z0 - 0.01 && z <= a.z1 + 0.01)).map((d) => d.k === 'flat' && d.pts.map(([x, z]) => [Math.round(x - a.x), Math.round(z - a.z)])))); expect(new Set(sig.filter((s) => s !== '[]')).size).toBe(sig.filter((s) => s !== '[]').length); });
  for (const a of arenas) it(`${a.k}: ${a.name}`, () => {
    const f = fogs.find((q) => q.k === a.k)!, [x, y, z] = f.to; expect(w.floor(x, z, y), 'the way in').toBeCloseTo(y, 1); expect(w.room(x, z, y, 0.6), 'nothing in the way of the door').toBe(true);
    for (const e of spawns.filter((q) => q.k === a.k || (a.k === 'cut' && q.k === 'paste'))) { const d = DEFS[e.k]; if (d.giant) continue; const fl = w.floor(e.x, e.z, e.y + 0.3); expect(Math.abs(fl - e.y), 'on the floor').toBeLessThan(0.15); expect(w.room(e.x, e.z, e.y, d.r + 0.3), 'room to stand').toBe(true);
      // from where he comes in, for somebody that wide: to nearly everywhere that there's any floor
      const go = new Field(w, { x, y, z }, Math.min(0.85, d.r)); go.work(1e9, []); const got = go.ways().filter((q) => q.c < 200), at = new Set(got.map((q) => `${Math.round(q.x * 2)},${Math.round(q.z * 2)}`)); expect(got.some((q) => Math.hypot(q.x - e.x, q.z - e.z) < 0.8 && Math.abs(q.y - e.y) < 0.6), 'he can get to you').toBe(true); expect(got.length / 4, 'big enough to fight in').toBeGreaterThan(340);
      /* anywhere that you could stand, and he couldn't follow you */ const you = new Field(w, { x, y, z }, 0.36); you.work(1e9, []); let n = 0; const miss: string[] = []; const up = solids.filter((b) => b.top && b.hop && b.zone === a.zone); /* not the tops of things: you can't get up there */ const floor = (q: { x: number; y: number; z: number }): boolean => Math.abs(q.y - a.y) < 0.05 || up.some((b) => q.x >= b.x0 && q.x <= b.x1 && q.z >= b.z0 && q.z <= b.z1 && Math.abs((b.top!(q.x, q.z) ?? -99) - q.y) < 0.05); for (const q of you.ways()) if (q.c < 200 && floor(q) && q.x > a.x0 + 0.5 && q.x < a.x1 - 0.5 && q.z > a.z0 + 0.5 && q.z < a.z1 - 0.5 && w.room(q.x, q.z, q.y, d.r + 0.4)) { n++; if (!at.has(`${Math.round(q.x * 2)},${Math.round(q.z * 2)}`)) miss.push(`${(q.x - a.x).toFixed(1)},${(q.z - a.z).toFixed(1)}`); } expect(miss.length / n, `corners he couldn't follow you into: ${miss.slice(0, 8).join(' ')}`).toBeLessThan(0.02); }
  });
});
