import { describe, expect, it } from 'vitest';
import { CHAIR } from '../src/game/committee';
import { DEFS } from '../src/game/moves';
import { DRAWER, drawerAt, drawers, inOffice, items, lamps, notes, spawns, typists } from '../src/world/level';
import { build, walk } from './ways';

describe('Head Office', () => {
  it('can be walked, from the lift to the boardroom', () => { expect(walk(build('fog26'), { x: 0, y: 3, z: 5293 }, [[0, 5318, 3], [0, 5352, 3], [0, 5436, 3], [0, 5449.4, 6], [0, 5451, 6], [0, 5460, 6], [6, 5463, 6], [6, 5476, 6]]).stuck).toBeNull(); });
  it('tells you before a drawer comes out, and lets you by', () => { for (const q of drawers) { let warned = 0, clear = 0, best = 0; for (let t = 0; t < DRAWER.every * 2; t += 1 / 60) { const s = drawerAt(t, q.lag); if (s.live && t > DRAWER.every) expect(warned).toBeGreaterThan(0.5); if (s.warn) warned += 1 / 60; else if (!s.live) warned = 0; clear = s.k < 0.05 ? clear + 1 / 60 : 0; best = Math.max(best, clear); } expect(best).toBeGreaterThan(1.4); } });
  it('has one gavel, and it goes round', () => { expect(CHAIR.seats).toBe(4); expect(spawns.filter((s) => s.k === 'chair')).toHaveLength(1); expect(spawns.some((s) => s.k === 'member')).toBe(false); const p = DEFS.chair.moves.find((m) => m.special === 'pass')!; expect(p.w).toBe(0); expect(p.end - p.hit).toBeGreaterThan(CHAIR.fly); });
  it('puts nothing inside the desks', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inOffice(q)) for (const f of typists) expect(Math.abs(q.x - f.x) < 1.85 && Math.abs(q.z - f.z) < 1.1, JSON.stringify(q)).toBe(false); });
});
