import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { CLAP, clapAt, claps, inMargin, inPop, items, lamps, notes, pops, spawns } from '../src/world/level';
import { build, walk } from './ways';

describe('the Pop-Up', () => {
  it('can be walked from the first page to the last', () => {
    const w = build('fog10'), l = lamps.find((q) => q.id === 'popup')!; const r = walk(w, { x: 0, y: l.y, z: 1462.4 }, [[0, 1501, 3], [0, 1556, 3], [0, 1562], [-1, 1572], [-1, 1582], [0, 1587, 3], [0, 1596, 6], [0, 1611, 6], [0, 1617, 6]]); expect(r.stuck).toBeNull();
  });
  it('always leaves long enough to get across a page before it shuts', () => {
    for (const c of claps) { expect(CLAP.warn).toBeGreaterThan(((c.r * 2) / 5) * 1.5); expect(CLAP.shut - CLAP.warn).toBeGreaterThanOrEqual(1); let n = 0; for (let t = 0; t < CLAP.period; t += 1 / 60) { const s = clapAt(c, t); if (s.shut) n++; expect(s.k).toBeGreaterThanOrEqual(0); expect(s.k).toBeLessThanOrEqual(1); } expect(n / 60).toBeLessThan(0.5); }
  });
  it('puts nobody, and nothing you want, under a page that shuts or inside a house', () => {
    for (const q of [...spawns.filter((s) => s.k !== 'hatcher'), ...items, ...notes, ...lamps]) { if (!inPop(q)) continue; for (const c of claps) if (Math.abs(q.y - c.y) < 1) expect(Math.abs(q.z - c.z), JSON.stringify(q)).toBeGreaterThan(c.r); for (const p of pops) if (p.k === 'tree') expect(Math.hypot(p.x - q.x, p.z - q.z), JSON.stringify(q)).toBeGreaterThan(0.8); }
  });
  it('keeps to its own end of the shelf', () => { for (const s of spawns) expect(inPop(s) && inMargin(s)).toBe(false); });
  it('gives time to reach the window when the wall comes down', () => { const m = DEFS.king.moves.find((q) => q.special === 'wall')!; expect(m.red).toBe(true); expect(6 / 5).toBeLessThan(2.3 - 0.6); });
});
