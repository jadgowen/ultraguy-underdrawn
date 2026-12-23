import { describe, expect, it } from 'vitest';
import { SQUARES } from '../src/game/house';
import { DEFS } from '../src/game/moves';
import { armAt, inGames, items, lamps, LAST, notes, pieceAt, ROUND, spawns, SPIN, squareAt } from '../src/world/level';
import { build, walk } from './ways';

describe('the Compendium', () => {
  it('can be walked, from the lid to the last square', () => { expect(walk(build('fog27'), { x: 0, y: 3, z: 4473 }, [[0, 4486, 3], [0, 4498, 3], [6, 4508.5, 3], [0, 4519, 3], [0, 4531, 3], [4, 4540, 3], [0, 4548.4, 3], [0, 4552, 3], [0, 4565.4, 6], [0, 4568, 6], [0, LAST.z - 6, 6]]).stuck).toBeNull(); });
  it('goes all the way round, a square at a time, and shows you which', () => { for (let i = 0; i < ROUND.n; i++) { const a = squareAt(i), b = squareAt(i + 1); expect(Math.hypot(a.x - b.x, a.z - b.z), String(i)).toBeCloseTo(ROUND.step, 5); } for (let p = 0; p < ROUND.pieces; p++) for (let t = 0; t < 45; t += 0.05) { const q = pieceAt(p, t); if (q.live) expect(q.y).toBeLessThan(0.01); expect(q.left).toBeLessThanOrEqual(ROUND.beat + 1e-6); } expect(ROUND.air).toBeGreaterThan(0.5); });
  it('lets you by the Spinner, over it or behind it', () => { expect(SPIN.high).toBeLessThan(1); expect((Math.PI / SPIN.v)).toBeGreaterThan(3); expect(armAt(3)).toBeGreaterThan(0); });
  it('gives you time to get off a square, and somewhere to go', () => { expect(SQUARES.wait * 5).toBeGreaterThan(SQUARES.cell); const m = DEFS.house.moves; expect(m.find((q) => q.name === 'spent')!.end).toBeGreaterThan(2.2); expect(m.find((q) => q.name === 'roll')!.w).toBe(0); expect(m.filter((q) => q.w > 0 && !q.only2).length).toBeGreaterThan(4); });
  it('leaves whoever is waiting for you alone', () => { for (const q of spawns) if (inGames(q)) { for (let i = 0; i < 36; i++) { const s = squareAt(i); expect(Math.hypot(q.x - s.x, q.z - s.z), JSON.stringify(q)).toBeGreaterThan(ROUND.r + 0.3); } expect(Math.hypot(q.x - SPIN.x, q.z - SPIN.z), JSON.stringify(q)).toBeGreaterThan(SPIN.r + 0.3); } });
  it('puts nobody on a square that is about to be landed on', () => { for (const q of [...items, ...notes, ...lamps]) if (inGames(q)) for (let i = 0; i < 36; i++) { const s = squareAt(i); expect(Math.hypot(q.x - s.x, q.z - s.z), JSON.stringify(q)).toBeGreaterThan(ROUND.r); } expect(spawns.filter((s) => s.k === 'house')).toHaveLength(1); });
});
