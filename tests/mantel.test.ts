import { describe, expect, it } from 'vitest';
import { PAW } from '../src/game/monday';
import { DEFS, RULES } from '../src/game/moves';
import { inMantel, items, lamps, notes, ornaments, PEND, pendAt, pends, SIDE, spawns } from '../src/world/level';
import { build, walk } from './ways';

describe('the Mantelpiece', () => {
  it('can be walked, from the grate to the sideboard', () => { expect(walk(build('fog25'), { x: 0, y: 3, z: 5035 }, [[0, 5062, 3], [0, 5132, 9], [0, 5141, 9], [0, 5162, 9], [0.6, 5170, 9], [1, 5178, 9], [0.8, 5186, 9], [1.4, 5189, 9], [0.6, 5194, 9], [0, 5198, 9], [0, 5210, 9]]).stuck).toBeNull(); });
  it('lets you by between the pendulums', () => { for (const q of pends) { let clear = 0, best = 0; for (let t = 0; t < PEND.every * 3; t += 1 / 60) { const s = pendAt(t, q); clear = Math.hypot(s.x) > 1.3 ? clear + 1 / 60 : 0; best = Math.max(best, clear); expect(s.y).toBeGreaterThan(9); } expect(best).toBeGreaterThan(0.6); } });
  it('has somebody who is not in the room, and what she does lands in it', () => { const s = spawns.find((q) => q.k === 'monday')!, d = DEFS.monday; expect(d.giant && d.fixed).toBe(true); expect(s.z).toBeGreaterThan(SIDE.z + SIDE.d); expect(s.x).toBe(SIDE.x); });
  it('stops following you in time for you to get out from under it', () => { expect(PAW.lock * RULES.run).toBeGreaterThan(PAW.r + 0.2); for (const m of DEFS.monday.moves) if (['slam', 'both', 'bite'].includes(m.name)) expect(m.end - m.hit, m.name).toBeGreaterThan(3); });
  it('leaves room round what is on the shelf', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inMantel(q)) for (const f of ornaments) expect(Math.abs(q.x - f.x) < f.r + 0.35 && Math.abs(q.z - f.z) < f.r + 0.35 && q.y < 9 + f.h && q.y > 8, JSON.stringify(q)).toBe(false); });
});
