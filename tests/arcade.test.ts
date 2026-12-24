import { describe, expect, it } from 'vitest';
import { CONTINUE, fair, fallOn, LIT, middleOf, SHAPES, squareOf } from '../src/game/arcade';
import { BOARD, BOLT, boltAt, DOTS, inArcade, items, LANES, lamps, maze, notes, shields, spawns } from '../src/world/level';
import { build, flood, walk } from './ways';

describe('the Cabinet', () => {
  it('can be walked, from the coin slot to the board', () => { expect(walk(build('fog15'), { x: 0, y: 3, z: 2669.4 }, [[1.2, 2690, 3], [1.2, 2720, 3], [5.6, 2725, 3], [5.6, 2732, 3], [1.9, 2732, 3], [1.9, 2740, 3], [2.4, 2747, 3], [5.6, 2747, 3], [5.6, 2752.6, 3], [0, 2752.6, 3], [0, 2809, 3], [0, 2816, 3]]).stuck).toBeNull(); });
  it('stops every shot at whatever is green, and leaves room behind it', () => { for (const s of shields) for (let t = 0; t < BOLT.period; t += 1 / 60) { const z = boltAt(s.lane, t); if (z !== null) expect(z).toBeGreaterThan(Math.max(...shields.filter((k) => k.lane === s.lane).map((k) => k.z))); } });
  it('never fires down two lanes next to each other at the same place', () => { for (let t = 0; t < BOLT.period; t += 1 / 60) for (let i = 0; i < LANES.length - 1; i++) { const a = boltAt(i, t), b = boltAt(i + 1, t); if (a !== null && b !== null) expect(Math.abs(a - b), `${i} ${t}`).toBeGreaterThan(3); } expect(BOLT.half * 2).toBeLessThan(LANES[1] - LANES[0] - 0.7); });
  it('has dots that can all be got to', () => { const f = flood(build('high')).filter((b) => b.z > 2721 && b.z < 2803); for (const [x, z] of DOTS) expect(f.some((b) => Math.abs(b.x - x) < 0.95 && Math.abs(b.z - z) < 0.95), `${x},${z}`).toBe(true); expect(DOTS.length).toBeGreaterThan(90); }, 60000);
  it('puts nobody, and nothing you want, inside a wall', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inArcade(q)) for (const [x0, x1, z0, z1] of maze) expect(q.x > x0 - 0.35 && q.x < x1 + 0.35 && q.z > z0 - 0.35 && q.z < z1 + 0.35, JSON.stringify(q)).toBe(false); });
  it('knows which square you are on, and gives you time to get off it', () => { for (let i = 0; i < BOARD.n; i++) for (let j = 0; j < BOARD.n; j++) expect(squareOf(...middleOf(i, j))).toEqual([i, j]); expect((LIT - 0.25) * 5.8).toBeGreaterThan(BOARD.cell); });
  it('always leaves you somewhere to go when something falls', () => { for (let i = 0; i < BOARD.n; i++) for (let j = 0; j < BOARD.n; j++) { let ok = 0; SHAPES.forEach((_, s) => { for (let k = 0; k < 4; k++) { const at = fallOn(i, j, s, k); expect(at.some(([a, b]) => a === i && b === j)).toBe(true); if (fair(i, j, at)) ok++; } }); expect(ok, `${i} ${j}`).toBeGreaterThan(9); expect(fair(i, j, fallOn(i, j, 0, 1)), `${i} ${j}`).toBe(true); } });
  it('gives you time to finish him', () => { expect(CONTINUE.over - CONTINUE.safe).toBeGreaterThan(4); expect(CONTINUE.back).toBeLessThan(0.4); });
});
