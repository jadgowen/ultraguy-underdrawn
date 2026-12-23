import { describe, expect, it } from 'vitest';
import { BOIL } from '../src/game/fridge';
import { RULES } from '../src/game/moves';
import { cushions, HIGH, HOME, inFridge, items, lamps, LAVA, lavaAt, mats5, notes, PAGE1, spawns, sticks } from '../src/world/level';
import { CLIMB } from '../src/world/collide';
import { build, walk } from './ways';

describe('the Fridge Door', () => {
  it('can be walked, from the garden to the middle of the page', () => { expect(walk(build('fog20'), { x: 0, y: 3, z: 3177 }, [[0, 3190, 3], [0, 3209, 3], [2, 3214, 3.42], [1, 3228, 3], [-2, 3234, 3], [0, 3239, 3], [0, 3245, 3], [0, 3258, 6], [0, 3270, 6]]).stuck).toBeNull(); });
  it('says so before the floor is lava', () => { expect(LAVA.on - LAVA.warn).toBeGreaterThan(2); expect(LAVA.period - LAVA.on).toBeLessThan(3); expect(lavaAt(LAVA.on + 0.1).on).toBe(true); expect(lavaAt(LAVA.warn + 0.1).warn).toBeGreaterThan(0); expect(lavaAt(1)).toMatchObject({ on: false, warn: 0 }); });
  it('has a cushion within reach of wherever you are when he says it', () => { expect(HIGH).toBeLessThan(CLIMB); const far = (l: typeof cushions, x: number, z: number) => Math.min(...l.map(([a, b, w, d]) => Math.hypot(Math.max(0, Math.abs(x - a) - w), Math.max(0, Math.abs(z - b) - d)))); for (let x = HOME.x0 + 1; x < HOME.x1; x++) for (let z = HOME.z0 + 2; z < HOME.z1 - 1; z++) expect(far(cushions, x, z), `${x},${z}`).toBeLessThan((LAVA.on - LAVA.warn) * RULES.run * 0.8); for (let x = -18; x <= 18; x++) for (let z = PAGE1.z - 18; z <= PAGE1.z + 18; z++) expect(far(mats5, x, z), `${x},${z}`).toBeLessThan((BOIL.warn - 0.4) * RULES.sprint); });
  it('leaves everything clear of the furniture', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inFridge(q)) for (const f of sticks) expect(q.x > f.x0 - 0.4 && q.x < f.x1 + 0.4 && q.z > f.z0 - 0.4 && q.z < f.z1 + 0.4, JSON.stringify(q)).toBe(false); });
});
