import { Quaternion } from 'three';
import { describe, expect, it } from 'vitest';
import { DEFS, levelCost, RULES, WEAPONS } from '../src/game/moves';
import { freshSave, mend, nextCycle } from '../src/game/save';
import { HERO } from '../src/rig/anims';
import { BONES, flat, N, quats, sampleAnim, standY } from '../src/rig/pose';

const moves = Object.values(DEFS).flatMap((d) => d.moves.map((m) => ({ d, m })));
describe('fair play', () => {
  it('every opening swing gives you time to see it', () => { for (const { d, m } of moves) if (m.w > 0) expect(m.hit, `${d.name}: ${m.name}`).toBeGreaterThanOrEqual(0.65); });
  it('red ones give you longer', () => { for (const { d, m } of moves) if (m.red) expect(m.hit, `${d.name}: ${m.name}`).toBeGreaterThanOrEqual(1); });
  it('every swing leaves an opening after it', () => { for (const { d, m } of moves) if (!m.next) expect(m.end - m.hit, `${d.name}: ${m.name}`).toBeGreaterThanOrEqual(0.55); });
  it('nothing kills you from full in one', () => { for (const { m } of moves) expect(m.dmg).toBeLessThan(RULES.hp * 0.6); });
  it('combos lead somewhere', () => { for (const { d, m } of moves) if (m.next) expect(d.moves.some((q) => q.name === m.next)).toBe(true); });
  it('his swings land inside their animations', () => { for (const w of Object.values(WEAPONS)) for (const m of Object.values(w.moves)) { expect(m.on[1]).toBeLessThan(m.cancel); expect(m.cancel).toBeLessThan(m.anim.dur); } });
  it('each level costs more', () => { for (let i = 1; i < 60; i++) expect(levelCost(i + 1)).toBeGreaterThan(levelCost(i)); });
});
describe('poses', () => {
  it('every key of every move is a real pose, with a foot on the floor', () => { const q = BONES.map(() => new Quaternion()), f = new Float32Array(N); for (const [n, a] of Object.entries(HERO)) for (let t = 0; t <= a.dur; t += 0.05) { quats(sampleAnim(a, t, f), q); for (const x of q) expect(Math.abs(x.length() - 1), n).toBeLessThan(1e-4); expect(standY(q), n).toBeGreaterThan(-0.01); } });
  it('straight legs stand 95 cm at the hip', () => { const q = BONES.map(() => new Quaternion()); quats(flat({}), q); expect(standY(q)).toBeCloseTo(0.95, 5); });
});
it('turning the page over keeps what you are, not where you were', () => { const s = { ...freshSave(), lv: 9, ink: 40, open: ['gate'], downed: ['first'], shards: 2, items: ['i2'], weapons: ['edge' as const, 'compass' as const] }; const n = nextCycle(s); expect(n).toMatchObject({ lv: 9, ink: 40, shards: 2, open: [], downed: [], cycle: 1, items: [], weapons: ['edge', 'compass'] }); });
it('reads a save from the first version', () => { const s = mend({ lv: 5, gate: true, proof: true, first: false }); expect(s).toMatchObject({ lv: 5, open: ['gate'], downed: ['proof'], weapon: 'edge' }); expect('proof' in s).toBe(false); });
