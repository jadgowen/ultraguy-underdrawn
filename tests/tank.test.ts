import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { RULES } from '../src/game/moves';
import { SWIM } from '../src/game/tank';
import { DEPTH, inTank, items, lamps, lidAt, LUNG, notes, spawns, stoneAt, stones, towers } from '../src/world/level';
import { build, walk } from './ways';

describe('the Fish Tank', () => {
  it('can be walked, from the gravel to the deep end', () => { expect(walk(build('fog18'), { x: 0, y: 3, z: 2838 }, [[0, 2846, 3], [0, 2867, 3], [0, 2890, 3], [0, 2904, 0], [0, 2912, 0], [0, 2920, 0]]).stuck).toBeNull(); });
  it('has bubbles near enough together to walk between on half a breath', () => { const way = [{ x: 0, z: 2838 }, ...stones.slice(0, 4), stones[4]]; for (let i = 1; i < way.length; i++) expect(Math.hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z) / RULES.run, String(i)).toBeLessThan(LUNG / 5); for (const s of stones) expect(stoneAt({ x: s.x, y: s.y, z: s.z })).toBe(s); });
  it('has two in with him, and neither is where you come in', () => { const l = stones.filter((s) => Math.hypot(s.x - DEPTH.x, s.z - DEPTH.z) < DEPTH.w); expect(l).toHaveLength(2); for (const s of l) expect(s.z - 2918).toBeGreaterThan(6); });
  it('lets you go up quicker than you come down, and never over anything that matters', () => { expect(SWIM.up).toBeGreaterThan(SWIM.sink); for (const z of [2840, 2900, 2935]) expect(lidAt({ z })).toBeLessThan(34); const e = DEFS.goldfish; expect(e.moves.find((m) => m.name === 'gulp')!.hit).toBeGreaterThan(1.8); expect(e.moves.find((m) => m.name === 'blank')!.w).toBe(0); });
  it('leaves everything clear of the castle', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inTank(q)) for (const [x, z, r] of towers) expect(Math.hypot(q.x - x, q.z - z), JSON.stringify(q)).toBeGreaterThan(r); });
});
