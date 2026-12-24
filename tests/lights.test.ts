import { describe, expect, it } from 'vitest';
import { NIGHT, SHADE } from '../src/game/lights';
import { bits, CHECK, checkAt, inLights, items, lamps, notes, spawns } from '../src/world/level';
import { build, walk } from './ways';

describe('After Lights Out', () => {
  it('can be walked, from the landing to under the covers', () => { expect(walk(build('fog23'), { x: 0, y: 3, z: 4544 }, [[0, 4612, 3], [0, 4630, 3], [0, 4650, 3], [0, 4666, 3], [0, 4684, 7], [0, 4700, 7]]).stuck).toBeNull(); });
  it('lets you hear them coming before the door opens', () => { expect(CHECK.open - CHECK.hear).toBeGreaterThan(2.5); expect(CHECK.shut - CHECK.open).toBeGreaterThan(3); expect(checkAt(CHECK.open - 0.1)).toMatchObject({ open: false }); expect(checkAt(CHECK.open + 0.1).open).toBe(true); expect(checkAt(CHECK.hear + 1).hear).toBeGreaterThan(0); expect(checkAt(1).hear).toBe(0); });
  it('makes the help help, without doing it for you', () => { expect(SHADE.k).toBeLessThan(0.4); expect(NIGHT.upTo).toBeLessThan(0.4); });
  it('puts nothing inside the toys', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inLights(q)) for (const f of bits) expect(q.x > f.x0 - 0.35 && q.x < f.x1 + 0.35 && q.z > f.z0 - 0.35 && q.z < f.z1 + 0.35 && q.y < 3 + f.h - 0.1, JSON.stringify(q)).toBe(false); });
});
