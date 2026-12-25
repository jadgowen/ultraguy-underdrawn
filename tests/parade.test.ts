import { describe, expect, it } from 'vitest';
import { HAUL } from '../src/game/blimp';
import { DEFS, RULES } from '../src/game/moves';
import { FLOAT, floatAt, inParade, items, lamps, notes, spawns, SQUARE, winches } from '../src/world/level';
import { build, walk } from './ways';

describe('the Parade', () => {
  it('can be walked, from the kerb to the square', () => { expect(walk(build('fog29'), { x: 0, y: 3, z: 6093 }, [[0, 6119, 3], [0, 6146, 3], [0, 6170, 3], [0, 6222, 3], [0, 6245, 3], [0, 6248, 3], [0, 6261.4, 6], [0, 6264, 6], [0, SQUARE.z - 6, 6]]).stuck).toBeNull(); });
  it('always has a way past the floats, on one side', () => { for (let t = 0; t < 40; t += 0.1) for (let i = 0; i < FLOAT.n; i++) { const q = floatAt(i, t); expect(Math.max(12 - q.x1, q.x0 + 12)).toBeGreaterThan(8); } expect((FLOAT.gap - FLOAT.len) / FLOAT.v).toBeGreaterThan(2.5); });
  it('leaves whoever is waiting for you alone', () => { for (const q of spawns) if (inParade(q) && q.y < 3 + FLOAT.high && q.z > FLOAT.near - 2 && q.z < FLOAT.far + 2) expect(Math.abs(q.x), JSON.stringify(q)).toBeGreaterThan(FLOAT.out + 0.35); });
  it('leaves time to get out from under him', () => { expect(HAUL.lock * RULES.run).toBeGreaterThan(HAUL.foot + 0.3); expect(HAUL.flop * RULES.run).toBeGreaterThan(HAUL.wide + 0.5); const m = DEFS.blimp.moves; for (const q of m) expect(q.hit, q.name).toBeGreaterThan(1); expect(m.find((q) => q.name === 'flop')!.end - m.find((q) => q.name === 'flop')!.hit).toBeGreaterThan(2); });
  it('has four winches you can get to, and time to wind them', () => { expect(winches).toHaveLength(4); const w = build('fog29'); for (const q of winches) expect(walk(w, { x: SQUARE.x, y: 6, z: SQUARE.z }, [[SQUARE.x, q.z, 6], [q.x - Math.sign(q.x - SQUARE.x) * 1.5, q.z, 6]]).stuck).toBeNull(); expect(HAUL.down).toBeGreaterThan(7); });
  it('puts nothing where a winch is', () => { for (const q of [...items, ...notes, ...lamps]) if (inParade(q)) for (const w of winches) expect(Math.hypot(q.x - w.x, q.z - w.z)).toBeGreaterThan(1.4); });
});
