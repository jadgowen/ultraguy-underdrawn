import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { ON, swell } from '../src/game/score';
import { BEAT, inEdge, inPop, inScore, items, keyAt, KEYS, lamps, notes, runnerAt, runners, spawns, STAVE } from '../src/world/level';
import { build, walk } from './ways';

describe('the Score', () => {
  it('can be walked from the first bar to the last', () => {
    const r = walk(build('fog11'), { x: 0, y: 3, z: 1722.6 }, [[0, 1749, 3], [0, 1764, 3], [0, 1783, 3], [0, 1842, 3], [0, 1852], [0, 1862, 6], [0, 1872, 6], [0, 1878, 6]]); expect(r.stuck).toBeNull();
    for (const x of [-14, 14]) expect(walk(build(), { x: 0, y: 3, z: 1838 }, [[x, 1838, 3]]).stuck).toBeNull();
  });
  it('sends the notes down the lines, always on one, always on the beat', () => {
    for (const r of runners) for (let b = 0; b < 40; b += 0.05) { const p = runnerAt(r, b), n = runnerAt(r, b + 0.05); expect(STAVE.xs).toContain(p.x); expect(p.y).toBeGreaterThanOrEqual(STAVE.y - 1e-9); if (p.k === 1 && n.k === 1) { expect(n.z).toBeLessThanOrEqual(p.z + 1e-9); expect(p.z - n.z).toBeLessThan(0.4); } if (b % 1 > 0.6 && b % 1 < 0.95) expect(p.y).toBeCloseTo(STAVE.y, 5); }
  });
  it('leaves somewhere to stand on every bar line, and a gap to get along in', () => {
    for (const z of STAVE.bars) for (const x of [-3.6, -1.2, 1.2, 3.6]) for (let b = 0; b < 36; b += 0.05) for (const r of runners) { const p = runnerAt(r, b); if (p.k > 0.5) expect(Math.hypot(p.x - x, p.z - z)).toBeGreaterThan(0.95); }
    // one bar to the next is eight metres; there has to be a time to go
    for (let lane = 0; lane < 5; lane++) { let gap = 0, best = 0; for (let b = 0; b < 40; b += 0.1) { const near = runners.some((r) => r.lane === lane && Math.abs(runnerAt(r, b).z - 1762) < 4.6 && runnerAt(r, b).k > 0.5); gap = near ? 0 : gap + 0.1; best = Math.max(best, gap); } expect(best * BEAT).toBeGreaterThan(8 / 5); }
  });
  it('never plays the key next to the one it is playing, and says so first', () => {
    expect(KEYS.warn * BEAT).toBeGreaterThanOrEqual(1.2); for (let b = 0; b < 32; b += 0.05) for (let i = 0; i + 1 < KEYS.n; i++) { const p = keyAt(i, b), q = keyAt(i + 1, b); expect(p.down && q.down).toBe(false); if (p.down) expect(q.warn).toBe(0); }
  });
  it('puts nobody, and nothing you want, on a line that has notes on it', () => { for (const q of [...items, ...notes, ...lamps]) if (inScore(q) && q.z > STAVE.z0 && q.z < STAVE.z1) expect(STAVE.bars.some((z) => Math.abs(q.z - z) < 0.6), JSON.stringify(q)).toBe(true); for (const s of spawns) expect([inScore(s), inPop(s), inEdge(s)].filter(Boolean).length).toBeLessThan(2); });
  it('has him cut on the beat, all the way through a bar', () => {
    const m = (n: string) => DEFS.maestro.moves.find((q) => q.name === n)!; let q = m('down'); while (q.next) { const n = m(q.next), gap = (q.end - 0.45 - q.hit + n.hit) / BEAT; expect(Math.abs(gap - Math.round(gap)), `${q.name} to ${n.name}`).toBeLessThan(0.06); q = n; }
  });
  it('makes being in time worth it, and possible', () => { expect(ON * 2).toBeGreaterThan(0.2); expect(ON * 2).toBeLessThan(BEAT * 0.45); expect(swell(1)).toBeGreaterThan(1.2); expect(swell(40)).toBeLessThan(1.7); });
});
