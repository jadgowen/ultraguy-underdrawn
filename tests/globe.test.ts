import { describe, expect, it } from 'vitest';
import { TIP } from '../src/game/globe';
import { RULES } from '../src/game/moves';
import { FIR, houses, inGlobe, items, JOLT, joltAt, lamps, notes, onIce, POND, spawns } from '../src/world/level';
import { build, walk } from './ways';

describe('the Snow Globe', () => {
  it('can be walked, from the green to the top of the hill', () => { expect(walk(build('fog17'), { x: 0, y: 3, z: 3125.4 }, [[2.4, 3142, 3], [2.4, 3150, 3], [0, 3205, 3], [0, 3220, 3], [1, 3233, 3], [0, 3253, 9], [0, 3265, 9], [0, 3272, 9]]).stuck).toBeNull(); });
  it('tells you before it is picked up, and only once each time', () => { expect(JOLT.go - JOLT.warn).toBeGreaterThanOrEqual(1.2); let n = joltAt(0).n, k = 0; for (let t = 0; t < 44; t += 1 / 60) { const j = joltAt(t); if (j.n !== n) { k++; expect(j.n - n).toBe(1); expect(joltAt(t - 0.1).warn).toBeGreaterThan(0.8); n = j.n; } } expect(k).toBe(4); });
  it('has ice where the pond is, and nowhere else', () => { expect(onIce({ x: 0, y: POND.y, z: 3212 })).toBe(true); expect(onIce({ x: 0, y: POND.y, z: 3144 })).toBe(false); expect(onIce({ x: 0, y: 9, z: 3272 })).toBe(false); });
  it('leaves everybody outside', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inGlobe(q)) { for (const h of houses) expect(Math.abs(q.x - h.x) < h.w / 2 + 0.4 && Math.abs(q.z - h.z) < h.d / 2 + 0.4, JSON.stringify(q)).toBe(false); expect(Math.hypot(q.x - FIR.x, q.z - FIR.z), JSON.stringify(q)).toBeGreaterThan(1.5); } });
  it('can be jumped', () => { expect(TIP).toBeGreaterThan(0.8); expect(RULES.jump).toBeGreaterThan(6); });
});
