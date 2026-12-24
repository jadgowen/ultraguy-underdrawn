import { describe, expect, it } from 'vitest';
import { WORD } from '../src/game/funnies';
import { RULES } from '../src/game/moves';
import { inFunnies, items, lamps, NOISE, noiseAt, noises, notes, panelOf, panels, props, spawns } from '../src/world/level';
import { build, walk } from './ways';

describe('the Funnies', () => {
  it('can be read, from Monday to Sunday', () => { expect(walk(build('fog19'), { x: 0, y: 3, z: 3620 }, [...panels.map((p): [number, number, number] => [0, (p.z0 + p.z1) / 2, 3]), [0, 3715, 3], [0, 3770, 3]]).stuck).toBeNull(); });
  it('has a day in every panel, and nothing in between', () => { expect(panels).toHaveLength(6); panels.forEach((p, i) => { expect(panelOf({ x: 0, z: (p.z0 + p.z1) / 2 })).toBe(i); if (i < 5) expect(panelOf({ x: 0, z: p.z1 + 0.7 })).toBe(-1); }); expect(panelOf({ x: 0, z: 3785 })).toBe(6); for (const s of spawns) if (inFunnies(s) && !s.id.startsWith("mo")) expect(panelOf(s), s.id).toBeGreaterThanOrEqual(0); });
  it('tells you before anything lands, for long enough to get out from under it', () => { expect(NOISE.land - NOISE.warn).toBeGreaterThan(1); expect((NOISE.land - NOISE.warn) * RULES.run).toBeGreaterThan((NOISE.deep + 0.8) * 1.6); expect(WORD.warn * RULES.run).toBeGreaterThan((WORD.deep + 0.8) * 1.6); let n = noiseAt(noises[0], 0).n, k = 0; for (let t = 0; t < 40; t += 1 / 60) { const q = noiseAt(noises[0], t); if (q.n !== n) { k++; expect(q.n - n).toBe(1); expect(noiseAt(noises[0], t - 0.1).warn).toBeGreaterThan(0.85); n = q.n; } } expect(k).toBe(8); });
  it('puts nobody, and nothing you want, under a noise or in the furniture', () => { for (const q of [...items, ...notes, ...lamps, ...spawns]) if (inFunnies(q)) { for (const w of noises) expect(Math.abs(q.x - w.x) < w.w / 2 + 0.2 && Math.abs(q.z - w.z) < NOISE.deep + 0.3, `${w.text} ${JSON.stringify(q)}`).toBe(false); for (const f of props) expect(q.x > f.x0 - 0.5 && q.x < f.x1 + 0.5 && q.z > f.z0 - 0.5 && q.z < f.z1 + 0.5, JSON.stringify(q)).toBe(false); } });
});
