import { Quaternion } from 'three';
import { describe, expect, it } from 'vitest';
import { DROPS, ITEMS, TEMPER_MAX, temperCost } from '../src/game/items';
import { DEFS, levelCost, RULES, WEAPON_ORDER, WEAPONS } from '../src/game/moves';
import { TRINKETS } from '../src/game/trinkets';
import { WHO } from '../src/game/who';
import { hasIcon } from '../src/ui/icons';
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
it('gives a save from the second version everything the third added, and loses nothing', () => { const old = { ...freshSave(), lv: 20, stats: { line: 6, weight: 4, edge: 8, charge: 5 }, trinkets: ['pin'], items: ['i2'] } as Record<string, unknown>; for (const k of ['bag', 'quick', 'temper', 'coat', 'spare', 'read', 'kills', 'coats']) delete old[k]; const s = mend(JSON.parse(JSON.stringify(old))); expect(s.stats).toEqual({ line: 6, weight: 4, edge: 8, charge: 5, press: 1, stock: 1, flourish: 1, pigment: 1 }); expect(s).toMatchObject({ lv: 20, trinkets: ['pin'], items: ['i2'], coat: 'own', spare: 0, temper: {}, read: [], kills: {} }); expect(s.bag.pins).toBeGreaterThan(0); });
it('introduces everybody once a page, to an old save too', () => { expect(mend({ lv: 5, read: ['1,2'] }).seen).toEqual([]); expect(nextCycle({ ...freshSave(), seen: ['proof'], read: ['1,2'] })).toMatchObject({ seen: [], read: ['1,2'] }); });
it('takes the bag and the edges with him over the page', () => { const s = { ...freshSave(), bag: { bomb: 3 }, temper: { edge: 4 }, coat: 'primer', spare: 2, read: ['1,2'], kills: { sketch: 9 } }; expect(nextCycle(s)).toMatchObject({ bag: { bomb: 3 }, temper: { edge: 4 }, coat: 'primer', spare: 2, read: ['1,2'], kills: { sketch: 9 } }); });
describe('the bag', () => {
  it('has a drawing of everything in it', () => { for (const id of [...Object.keys(ITEMS), ...Object.keys(TRINKETS), ...WEAPON_ORDER]) expect(hasIcon(id), id).toBe(true); });
  it('knows who everybody is', () => { for (const k of Object.keys(DEFS)) expect(WHO[k as keyof typeof WHO], k).toBeTruthy(); });
  it('only drops things there are', () => { for (const [k, d] of Object.entries(DROPS)) for (const id of d![1]) expect(ITEMS[id], k).toBeTruthy(); });
  it('charges more for each sharpening', () => { for (let i = 1; i < TEMPER_MAX; i++) expect(temperCost(i).ink).toBeGreaterThan(temperCost(i - 1).ink); });
  it('gives you time to get out when somebody has had enough of being crowded', () => { for (const d of Object.values(DEFS)) if (d.crowd) { const m = d.moves.find((q) => q.name === d.crowd)!; expect(m, d.name).toBeTruthy(); expect(m.hit, d.name).toBeGreaterThanOrEqual(0.95); expect(m.red).toBe(true); } });
});
