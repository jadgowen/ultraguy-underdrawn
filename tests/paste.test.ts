import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { GUM } from '../src/game/gum';
import { BLADE, bladeAt, blades, inPaste, items, lamps, LEAD, notes, PASTE, spawns, stacks } from '../src/world/level';
import { build, walk } from './ways';

describe('the Paste-Up', () => {
  it('can be walked, from the light box to the board', () => { expect(walk(build('fog24'), { x: 0, y: 3, z: 4787 }, [[0, 4815, 3], [8, 4816, 3], [8, 4828, 3], [0, 4827.6, 3], [-8, 4828, 3], [-8, 4840.8, 3], [0, 4840.8, 3], [8, 4840.8, 3], [8, 4849, 3], [0, 4850, 3], [0, 4906, 3], [-3, 4907, 3], [-3, 4914, 3], [3.2, 4915, 3], [3.2, 4922, 3], [-3.8, 4923, 3], [-3.8, 4930, 3], [0, 4936, 3], [0, 4951, 6], [0, 4970, 6]]).stuck).toBeNull(); });
  it('tells you before a blade comes down, and leaves it up for long enough to go under', () => { for (const q of blades) { let up = 0, best = 0, warned = 0; for (let t = 0; t < BLADE.every * 2; t += 1 / 60) { const s = bladeAt(t, q.lag); if (s.live) { up = 0; if (t > BLADE.every) expect(warned).toBeGreaterThan(0.5); } else up += 1 / 60; best = Math.max(best, up); warned = s.warn ? warned + 1 / 60 : s.live ? warned : 0; } expect(best).toBeGreaterThan(2); } });
  it('has two of them, who each know about the other, and get one name between them', () => { expect(DEFS.cut.pair).toBe('paste'); expect(DEFS.paste.pair).toBe('cut'); expect(LEAD.paste).toBe('cut'); for (const k of ['cut', 'paste'] as const) { const s = spawns.filter((q) => q.k === k); expect(s).toHaveLength(1); expect(Math.abs(s[0].x) < PASTE.w && Math.abs(s[0].z - PASTE.z) < PASTE.d).toBe(true); expect(DEFS[k].moves.some((m) => m.only2)).toBe(true); } });
  it('gives you time to stop him, and leaves you your feet', () => { const m = DEFS.paste.moves.find((q) => q.special === 'mend')!; expect(m.hit).toBeGreaterThan(1.9); expect(GUM.mend).toBeLessThan(0.13); expect(GUM.k).toBeGreaterThan(0.25); });
  it('puts nothing inside the cuttings', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inPaste(q)) for (const f of stacks) expect(q.x > f.x0 - 0.35 && q.x < f.x1 + 0.35 && q.z > f.z0 - 0.35 && q.z < f.z1 + 0.35 && q.y < 3 + f.h - 0.1, JSON.stringify(q)).toBe(false); });
});
