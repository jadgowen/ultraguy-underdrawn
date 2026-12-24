import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { heaps, inPost, items, lamps, notes, SLOT, slotAt, slots, spawns, tubes } from '../src/world/level';
import { build, walk } from './ways';

describe('Dead Letters', () => {
  it('can be walked, from the sorting office to the counter', () => { const w = build('fog16'); expect(walk(w, { x: 0, y: 3, z: 2893.4 }, [[0, 2918, 3], [0, 2994, 3], [3.6, 3002, 3], [3.6, 3008, 3], [4.4, 3016, 3], [0, 3023.6, 3]]).stuck).toBeNull(); expect(walk(w, { x: 0, y: 10, z: 3036.6 }, [[0, 3044, 10], [0, 3051, 10]]).stuck).toBeNull(); });
  it('puts you down on some floor, and not in the mouth of another one', () => { const w = build(); for (const q of tubes) { for (const p of [q.at, q.to]) expect(w.floor(p[0], p[2], p[1] + 0.5), q.id).toBeCloseTo(p[1], 1); for (const o of tubes) expect(Math.hypot(o.at[0] - q.to[0], o.at[2] - q.to[2]) > 1.6 || Math.abs(o.at[1] - q.to[1]) > 1, `${q.id} into ${o.id}`).toBe(true); } });
  it('has nobody standing in a tube', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inPost(q)) for (const t of tubes) expect(Math.hypot(q.x - t.at[0], q.z - t.at[2]) > 1.3 || Math.abs(q.y - t.at[1]) > 1, `${JSON.stringify(q)} in ${t.id}`).toBe(true); });
  it('lifts the flap before anything comes out, and leaves time to go by', () => { expect(SLOT.go - SLOT.warn).toBeGreaterThanOrEqual(0.7); expect(SLOT.period - SLOT.fly).toBeGreaterThan(2.4); for (const q of slots) for (let t = 0; t < 8; t += 1 / 60) if (slotAt(q, t).x !== null) expect(slotAt(q, t - SLOT.fly - 0.1).warn).toBeGreaterThan(0); });
  it('leaves somewhere to stand between one slot and the next', () => { for (let i = 1; i < slots.length; i++) expect(slots[i].z - slots[i - 1].z - SLOT.half * 2).toBeGreaterThan(1.6); });
  it('keeps everybody out of the heaps', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inPost(q) && q.y < 4) for (const [x, z, r] of heaps) expect(Math.abs(q.x - x) < r * 0.8 + 0.4 && Math.abs(q.z - z) < r * 0.8 + 0.4, JSON.stringify(q)).toBe(false); });
  it('has something to send back, and holds its hand out long enough to notice', () => { const m = DEFS.postmaster.moves, r = m.find((q) => q.special === 'return')!; expect(r.dmg).toBe(0); expect(r.hit).toBeGreaterThan(1.5); expect(m.find((q) => q.name === 'sent')!.hit).toBeGreaterThanOrEqual(0.65); });
});
