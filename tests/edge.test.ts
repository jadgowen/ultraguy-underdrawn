import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { GALE, galeAt, inEdge, isles, items, LAIR, lamps, LEE, LEES, notes, sheltered, spawns } from '../src/world/level';
import { build, walk } from './ways';

describe('the Edge of the Map', () => {
  it('can be walked from where you are to where nobody has been', () => {
    const r = walk(build('fog12'), { x: 0, y: 3, z: 1962.6 }, [[0, 1989, 3], [0, 1999.4, 6], [0, 2005.4, 4.2], [0, 2011.4, 6], [0, 2018, 3], [5, 2024], [5, 2040], [0, 2045, 3], [0, 2106, 3], [0, 2112.4, 3]]); expect(r.stuck).toBeNull();
  });
  it('takes a breath in before it blows, and leaves time to get to the next mountain', () => {
    expect(GALE.blow - GALE.warn).toBeGreaterThanOrEqual(1.2); let calm = 0, best = 0; for (let t = 0; t < 18; t += 1 / 60) { const w = galeAt(t); expect(w.warn * w.blow).toBe(0); calm = w.blow ? 0 : calm + 1 / 60; best = Math.max(best, calm); }
    for (let i = 0; i + 1 < LEES.length; i++) expect((LEES[i + 1].z - LEES[i].z - LEE * 2) / 4).toBeLessThan(best); expect(sheltered({ z: LEES[0].z })).toBe(true); expect(sheltered({ z: 1995 })).toBe(false);
  });
  it('does not blow harder than he can walk', () => { expect(GALE.push).toBeLessThan(4.4); });
  it('puts nobody, and nothing you want, inside an island', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inEdge(q)) for (const i of isles) expect(Math.abs(q.x - i.x) < i.w * 0.42 + 0.35 && Math.abs(q.z - i.z) < 0.75, `${JSON.stringify(q)} in the ${i.k}`).toBe(false); });
  it('has room in it for what is in it', () => { expect(LAIR.w).toBeGreaterThan(DEFS.dragon.r * 8); for (const m of DEFS.dragon.moves) if (m.reach) expect(m.max, m.name).toBeLessThanOrEqual(m.reach + 1.2); expect(DEFS.dragon.moves.some((m) => m.name === DEFS.dragon.crowd && m.red)).toBe(true); });
});
