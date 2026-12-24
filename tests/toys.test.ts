import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { gapFor, laneX, ROW } from '../src/game/toys';
import { blocks, BOX, inToys, items, LAP, lamps, marbleAt, marbles, notes, railAt, RUN, spawns, TRACK, trainAt } from '../src/world/level';
import { build, walk } from './ways';

describe('the Toy Cupboard', () => {
  it('can be walked, from the shelf to the box', () => { const r = walk(build('fog13'), { x: 0, y: 3, z: 2200.8 }, [[0, 2225, 3], [0, 2236, 6], [0, 2247, 3], [0, 2262, 3], [0, 2277, 3], [2, 2344.6, 9], [0, 2351, 9]]); expect(r.stuck).toBeNull(); });
  it('has a railway that joins up', () => { for (let u = 0; u < LAP; u += 0.1) { const a = railAt(u), b = railAt(u + 0.1), d = Math.hypot(a.x - b.x, a.z - b.z); expect(d, `${u}`).toBeGreaterThan(0.08); expect(d, `${u}`).toBeLessThan(0.115); expect(Math.sin(a.yaw) * (b.x - a.x) + Math.cos(a.yaw) * (b.z - a.z), `${u}`).toBeGreaterThan(0.08); } });
  it('leaves time to cross behind the train', () => { let best = 0, clear = 0; for (let t = 0; t < 40; t += 1 / 30) { const hit = trainAt(t).some((q) => Math.abs(q.x) < 2 && q.z < TRACK.z); clear = hit ? 0 : clear + 1 / 30; best = Math.max(best, clear); } expect(best).toBeGreaterThan(4); });
  it('parks nobody, and nothing you want, on the line, or inside a brick', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inToys(q)) { for (let u = 0; u < LAP; u += 0.2) { const r = railAt(u); expect(q.y === 3 && Math.hypot(q.x - r.x, q.z - r.z) < 1.4, JSON.stringify(q)).toBe(false); } for (const b of blocks) expect(Math.abs(q.x - b.x) < b.s / 2 + 0.4 && Math.abs(q.z - b.z) < b.s / 2 + 0.4 && q.y < b.y + b.s, `${JSON.stringify(q)} in ${b.t}`).toBe(false); } });
  it('always leaves one side of the stairs clear', () => { for (let t = 0; t < 12; t += 1 / 30) for (let z = RUN.z0; z < RUN.z1; z += 1) expect(marbles.filter((m) => { const q = marbleAt(m, t); return q && Math.abs(q.z - z) < RUN.r + 0.4; }).length, `${t} ${z}`).toBeLessThan(2); for (const m of marbles) expect(RUN.w - (Math.abs(m.x) - RUN.r)).toBeGreaterThan(RUN.w / 2); });
  it('leaves a gap in the marbles that he can get to', () => { for (let x = -16; x <= 16; x += 0.25) for (const roll of [0.1, 0.9]) { const k = gapFor(x, roll); expect(k).toBeGreaterThanOrEqual(0); expect(k + 1).toBeLessThan(ROW.lanes); const mid = (laneX(k) + laneX(k + 1)) / 2; expect(Math.abs(mid - x), `${x} ${roll}`).toBeLessThan(4.6 * (ROW.warn + 0.7)); expect(ROW.gap * 3 - ROW.r * 2).toBeGreaterThan(2); expect(Math.abs(mid)).toBeLessThan(BOX.w - 1); } });
  it('has something to say for everything he starts with', () => { for (const m of DEFS.poser.moves) expect(!!m.say, m.name).toBe(m.w > 0); });
});
