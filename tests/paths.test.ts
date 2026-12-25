import { describe, expect, it } from 'vitest';
import { clear, Field, footing, HOP, Paths } from '../src/game/paths';
import { plan } from '../src/game/chapters';
import { fogs, gates, type Kind, solids, spawns } from '../src/world/level';
import { DEFS } from '../src/game/moves';
import { type Body, World } from '../src/world/collide';

const body = (x: number, y: number, z: number, r = 0.4): Body => ({ x, y, z, vy: 0, r, h: 1.7, grounded: true });
/** On foot, all the way, doing what it's told. */
function go(w: World, b: Body, to: { x: number; y: number; z: number }, secs = 30): number {
  const p = new Paths(w), o = {}; let t = 0; for (; t < secs; t += 1 / 60) { p.update(1 / 60, to); const d = Math.hypot(to.x - b.x, to.z - b.z); if (d < 1.3 && Math.abs(b.y - to.y) < 0.8) return t; const q = p.way(o, b, to, 1 / 60, true), a = footing(w, b, q ? q.a : Math.atan2(to.x - b.x, to.z - b.z), 1, HOP); if (a !== null) w.slide(b, Math.sin(a) * 4 / 60, Math.cos(a) * 4 / 60); w.fall(b, 1 / 60); } return Infinity;
}
const room = (): World => { const w = new World(); w.add({ x0: -20, x1: 20, z0: -20, z1: 20, y0: -1, y1: 0 }); return w; };
describe('going round', () => {
  it('goes round a wall', () => { const w = room(); w.add({ x0: -8, x1: 8, z0: -0.3, z1: 0.3, y0: 0, y1: 4 }); expect(clear(w, { x: 0, y: 0, z: -5 }, { x: 0, y: 0, z: 5 }, 0.4)).toBe(false); expect(go(w, body(0, 0, -5), { x: 0, y: 0, z: 5 })).toBeLessThan(9); });
  it('comes out of a dead end', () => { const w = room(); w.add({ x0: -4, x1: 4, z0: 0, z1: 0.5, y0: 0, y1: 4 }); w.add({ x0: -4.5, x1: -4, z0: -8, z1: 0.5, y0: 0, y1: 4 }); w.add({ x0: 4, x1: 4.5, z0: -8, z1: 0.5, y0: 0, y1: 4 }); expect(go(w, body(0, 0, -1), { x: 0, y: 0, z: 5 })).toBeLessThan(12); });
  it('finds the bottom of the stairs, from the side of them', () => { const w = room(); w.add({ x0: -2, x1: 2, z0: 4, z1: 9, y0: 0, y1: 3 }); for (let i = 0; i < 6; i++) w.add({ x0: -2, x1: 2, z0: 1 + i * 0.5, z1: 1.5 + i * 0.5, y0: 0, y1: (i + 1) * 0.5 }); const b = body(6, 0, 7); expect(go(w, b, { x: 0, y: 3, z: 7 })).toBeLessThan(12); expect(b.y).toBeGreaterThan(2.5); });
  it('gets as near as it can to somewhere it can\'t', () => { const w = room(); w.add({ x0: 5, x1: 8, z0: -2, z1: 2, y0: 0, y1: 2 }); const b = body(-8, 0, 0); go(w, b, { x: 6, y: 2, z: 0 }, 8); expect(Math.hypot(b.x - 5, b.z)).toBeLessThan(1.6); });
  it('won\'t be sent off an edge', () => { const w = new World(); w.add({ x0: -10, x1: 10, z0: -10, z1: -1, y0: -1, y1: 0 }); w.add({ x0: -10, x1: 10, z0: 1, z1: 10, y0: -1, y1: 0 }); w.add({ x0: 7, x1: 10, z0: -2, z1: 2, y0: -1, y1: 0 }); const b = body(-8, 0, -4); expect(go(w, b, { x: -8, y: 0, z: 4 })).toBeLessThan(14); expect(b.y).toBeCloseTo(0); });
});
describe('down here', () => {
  it('everybody can get to wherever they can be seen from', () => {
    const big = fogs.map((f) => f.k as string), w = plan(gates.map((g) => g.id), big); void solids; const lost: string[] = []; let n = 0;
    for (const s of spawns.filter((q) => !DEFS[q.k as Kind].boss && !DEFS[q.k as Kind].fixed)) { const f = new Field(w, s, 0.42, 14); f.work(400, []); n++; if (f.n < 12) lost.push(`${s.k} ${s.x},${s.z} ${f.n}`); } expect(n).toBeGreaterThan(200); expect(lost.length, lost.join(' | ')).toBeLessThan(n * 0.03);
  }, 90000);
  it('gets there, from round the corner, nearly every time', () => {
    const w = plan(gates.map((g) => g.id), fogs.map((f) => f.k as string)), l = spawns.filter((q) => !DEFS[q.k as Kind].boss && !DEFS[q.k as Kind].fixed).filter((_, i) => i % 9 === 4); let n = 0, ok = 0, s0 = 7; const rnd = (): number => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
    for (const s of l) { const f = new Field(w, s, 0.42, 14); f.work(400, []); const from = f.ways().filter((c) => c.c > 7 && c.c < 20 && !clear(w, c, s, 0.4)); if (!from.length) continue; const c = from[Math.floor(rnd() * from.length)]; n++; if (go(w, body(c.x, c.y, c.z), s, 14) < 14) ok++; } expect(n).toBeGreaterThan(40); expect(ok / n).toBeGreaterThan(0.95);
  }, 60000);
});
