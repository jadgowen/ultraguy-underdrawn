// Coming in somewhere new: time to look about, a lamp to hand, and nobody on top of you. And the doors kept apart.
import { describe, expect, it } from 'vitest';
import { sheetAt } from '../src/game/atlas';
import { zoneAt } from '../src/game/rooms';
import { mend } from '../src/game/save';
import { areas, crossAt, dropAt, jetAt, lamps, movers, pictures, rooms, spawns } from '../src/world/level';
import { SPACE } from '../src/world/crowds';

const near = (p: readonly number[]): { d: number; id: string } => spawns.filter((s) => Math.abs(s.y - p[1]) < 7 && zoneAt(s.x, s.z) === zoneAt(p[0], p[2])).map((s) => ({ d: Math.hypot(s.x - p[0], s.z - p[2]), id: s.id })).sort((a, b) => a.d - b.d)[0] ?? { d: 99, id: 'nobody' };
describe('arriving', () => {
  it('leaves you be for a bit, on the far side of a picture', () => { for (const p of pictures) { if (sheetAt(p.to[0], p.to[2]) === 'main') continue; const n = near(p.to); expect(n.d, `${p.id}: ${n.id}`).toBeGreaterThanOrEqual(zoneAt(p.to[0], p.to[2]) === 'picture' ? 11 : SPACE.in); } });
  it('and on the way back out of one', () => { for (const p of pictures) if (sheetAt(p.to[0], p.to[2]) === 'main') { const n = near(p.to); expect(n.d, `${p.id}: ${n.id}`).toBeGreaterThanOrEqual(SPACE.out); } });
  it('has a lamp there, that you can get to first', () => { for (const p of pictures) { const z = zoneAt(p.to[0], p.to[2]); if (sheetAt(p.to[0], p.to[2]) === 'main' || z === 'picture' || z === 'eight') continue; const l = lamps.filter((q) => zoneAt(q.x, q.z) === z).map((q) => Math.hypot(q.x - p.to[0], q.z - p.to[2])).sort((a, b) => a - b)[0]; expect(l, p.id).toBeLessThan(9); expect(near(p.to).d, p.id).toBeGreaterThan(l + 4); } });
  it('has nobody stood over a lamp', () => { for (const l of lamps) { const n = near([l.x, l.y, l.z]); expect(n.d, `${l.id}: ${n.id}`).toBeGreaterThanOrEqual(SPACE.lamp); } });
  it('does not have two doors on top of one another', () => { const l = pictures.filter((p) => sheetAt(p.at[0], p.at[2]) === 'main' && p.after); for (const a of l) for (const b of l) if (a !== b && Math.abs(a.at[1] - b.at[1]) < 3 && zoneAt(a.at[0], a.at[2]) === zoneAt(b.at[0], b.at[2])) expect(Math.hypot(a.at[0] - b.at[0], a.at[2] - b.at[2]), `${a.id} ${b.id}`).toBeGreaterThan(4); });
});
describe('the rooms that were put in', () => {
  it('has one for every place that wanted it, with something in it', () => { expect(rooms.length).toBeGreaterThanOrEqual(21); expect(new Set(rooms.map((r) => r.name)).size).toBe(rooms.length); for (const r of rooms) { expect(areas.some((a) => a.name === r.name), r.name).toBe(true); expect(spawns.filter((s) => s.z > r.z && s.z < r.z + 48 && zoneAt(s.x, s.z) === r.zone).length, r.name).toBeGreaterThan(4); } });
  it('says so before anything lands on you, and lets you by', () => { for (const m of movers) { let told = 0, live = 0, clear = 0; const f = (t: number): { warn: number; on: boolean } => { if (m.act === 'drop') { const s = dropAt(m, t); return { warn: s.warn, on: s.live }; } if (m.act === 'cross') { const s = crossAt(m, t); return { warn: s.warn, on: s.v !== 0 }; } const s = jetAt(m, t); return { warn: s.warn, on: s.live }; }; let was = false; for (let t = 0; t < 60; t += 0.02) { const s = f(t); if (s.on && !was) { live++; if (f(t - 0.3).warn > 0 || f(t - 0.1).warn > 0) told++; } if (!s.on) clear += 0.02; was = s.on; } expect(live).toBeGreaterThan(3); expect(told).toBeGreaterThanOrEqual(live - 1); expect(clear).toBeGreaterThan(20); } });
});
describe('somebody who was here before it was longer', () => { it('finds what they left where they left it', () => { const s = mend({ lit: ['court', 'nosuch'], downed: ['proof'], open: ['gate'], rev: 13 } as never); expect(s.lit).toContain('court'); expect(s.rev).toBe(14); }); });
