// The middle of everywhere, and what's off the side: that you can get across it, and to everything in it.
import { expect, it } from 'vitest';
import { mend } from '../src/game/save';
import { build, type P, walk } from './ways';
import { fogs, gates, items, movers, nooks, notes, rooms, spawns, stood, strewn, through } from '../src/world/level';
const w = build(...gates.map((g) => g.box.id!), ...fogs.map((f) => f.box.id!));
for (const q of rooms) it(`${q.zone}: ${q.name}`, () => {
  const out: string[] = []; const r = walk(w, { x: 0, y: 3, z: q.z - 1.5 }, [[0, q.z + 0.6], ...(through[q.zone] as P[]), [0, q.z + 48.5]]); if (r.stuck) out.push(r.stuck);
  const seen = new Set<string>(), G = 0.5, key = (b: { x: number; y: number; z: number }) => `${Math.round(b.x / G)},${Math.round(b.y)},${Math.round(b.z / G)}`, st = [{ x: 0, y: 3, z: q.z + 0.7, vy: 0, r: 0.36, h: 1.7, grounded: true }]; const all = [...st]; while (st.length) { const b = st.pop()!; for (const [dx, dz] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const n = { ...b }; for (let i = 0; i < 6; i++) { w.slide(n, dx / 6, dz / 6); w.fall(n, 1 / 60); } for (let i = 0; i < 90 && !n.grounded && n.y > -7; i++) w.fall(n, 1 / 60); if (n.y < -7 || n.z < q.z || n.z > q.z + 48) continue; const k = key(n); if (!seen.has(k)) { seen.add(k); st.push(n); all.push(n); } } }
  const can = (p: { x: number; y: number; z: number }, r = 1) => all.some((b) => Math.hypot(b.x - p.x, b.z - p.z) < r && Math.abs(b.y - p.y) < 0.6); const I = (z: number) => z > q.z && z < q.z + 48;
  const chk = (n: string, l: { x: number; y: number; z: number }[], r?: number, stand = true) => { for (const p of l) if (I(p.z) && !can(p, r)) out.push(`${n} ${p.x.toFixed(1)},${(p.z - q.z).toFixed(1)} y${p.y} floor ${w.floor(p.x, p.z, p.y).toFixed(2)}/${w.floor(p.x, p.z, 14).toFixed(2)}`); else if (I(p.z) && stand && !w.room(p.x, p.z, p.y, 0.4)) out.push(`${n} tight ${p.x.toFixed(1)},${(p.z - q.z).toFixed(1)}`); };
  chk('spawn', spawns); chk('item', items); chk('note', notes, 0.7); chk('prop', stood.map((s) => s), 1.6, false); chk('junk', strewn, 1); chk('mover', movers, 0.9);
  expect(out.join(' | ')).toBe('');
});
nooks.forEach((n, i) => it(`${n.zone}: ${n.name}`, () => {
  const out: string[] = [], G = 0.5, key = (b: { x: number; y: number; z: number }) => `${Math.round(b.x / G)},${Math.round(b.y)},${Math.round(b.z / G)}`, st = [{ x: n.k * (n.x - 3), y: 3, z: n.z + (n.sort === 'tower' ? -5 : 0), vy: 0, r: 0.36, h: 1.7, grounded: true }]; const all = [...st], seen = new Set<string>(); while (st.length) { const b = st.pop()!; for (const [dx, dz] of [[G, 0], [-G, 0], [0, G], [0, -G]]) { const m = { ...b }; for (let i = 0; i < 6; i++) { w.slide(m, dx / 6, dz / 6); w.fall(m, 1 / 60); } for (let i = 0; i < 90 && !m.grounded && m.y > -7; i++) w.fall(m, 1 / 60); if (m.y < -7 || Math.abs(m.z - n.z) > 14 || m.x * n.k < n.x - 5) continue; const k = key(m); if (!seen.has(k)) { seen.add(k); st.push(m); all.push(m); } } }
  const L = [...spawns.filter((s) => s.id.startsWith(`nk${i}_`)), items.find((q) => q.id === `nk${i}`)!, ...notes.filter((q) => q.text === n.note)];
  for (const p of L) { if (!all.some((b) => Math.hypot(b.x - p.x, b.z - p.z) < 0.9 && Math.abs(b.y - p.y) < 0.6)) out.push(`cant ${p.x.toFixed(1)},${p.z.toFixed(1)} y${p.y.toFixed(2)} f${w.floor(p.x, p.z, p.y).toFixed(2)}`); else if (!w.room(p.x, p.z, p.y, 0.42)) out.push(`tight ${p.x.toFixed(1)},${p.z.toFixed(1)}`); const f = w.floor(p.x, p.z, p.y); if (Math.abs(f - p.y) > 0.2) out.push(`float ${(p.y - f).toFixed(2)}`); }
    expect(out.join(' | ')).toBe('');
}));
it('ink that was dropped where there isn\'t a floor any more is outside the door', () => { const q = rooms[3], s = mend({ rev: 14, stain: { x: 9, y: 3, z: q.z + 20, ink: 5 } } as never); expect(s.stain).toEqual({ x: 0, y: 3, z: q.z - 1.5, ink: 5 }); expect(w.floor(0, q.z - 1.5, 3)).toBeCloseTo(3); });
