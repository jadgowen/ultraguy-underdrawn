import { describe, expect, it } from 'vitest';
import { BOONS, budget, crowd, CROWD, GUESTS } from '../src/game/margin';
import { hasIcon } from '../src/ui/icons';
import { DEFS } from '../src/game/moves';
import { PRIZES } from '../src/game/prizes';
import { MARGIN, solids, spawns } from '../src/world/level';
import { World } from '../src/world/collide';
describe('the Margin', () => {
  it('spends what it has, on people it is allowed', () => { let q = 1; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let w = 1; w < 40; w++) for (let i = 0; i < 20; i++) { const c = crowd(w, rnd); expect(c.length).toBeGreaterThan(0); expect(c.length).toBeLessThanOrEqual(14); let n = 0; for (const k of c) { const d = CROWD.find((z) => z[0] === k)!; expect(d[2]).toBeLessThanOrEqual(w); n += d[1]; } expect(n).toBeLessThanOrEqual(budget(w)); } });
  it('has a picture for everything you can pick up', () => { for (const b of Object.values(BOONS)) expect(hasIcon(b.icon), b.icon).toBe(true); });
  it('only asks people who can come', () => { for (const k of GUESTS) { expect(DEFS[k].boss).toBe(true); expect(PRIZES[k]).toBeTruthy(); } });
  it('keeps you in', () => { const w = new World(); for (const s of solids) w.add({ ...s }); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, b = { x: MARGIN.x, y: MARGIN.y, z: MARGIN.z, vy: 0, r: 0.36, h: 1.7, grounded: true }; for (let j = 0; j < 400; j++) { w.slide(b, Math.sin(a) * 0.1, Math.cos(a) * 0.1); w.fall(b, 1 / 60); } expect(Math.hypot(b.x - MARGIN.x, b.z - MARGIN.z)).toBeLessThan(MARGIN.r + 2); expect(b.y).toBeCloseTo(MARGIN.y, 1); } });
  it('can bring back everybody it says it can', () => { for (const k of Object.keys(PRIZES)) { expect(spawns.some((s) => s.k === k), k).toBe(true); expect(DEFS[k as keyof typeof DEFS].title, k).toBeTruthy(); } });
});
