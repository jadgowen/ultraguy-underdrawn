import { describe, expect, it } from 'vitest';
import { CORNER_AT, nineSays, type Told } from '../src/game/words';
import { areas, items } from '../src/world/level';
const t = (o: Partial<Told>): Told => ({ colours: 3, trail: 3, first: false, doubt: false, corners: 1, met9: 0, missing: [], ...o });
describe('the torn corners', () => {
  const lying = items.filter((i) => i.kind === 'corner');
  it('are each somewhere Nine can tell you about, by its proper name', () => { expect(Object.keys(CORNER_AT).sort()).toEqual(lying.map((i) => i.id).sort()); for (const i of lying) { const a = areas.filter((q) => i.x >= q.x0 && i.x <= q.x1 && i.z >= q.z0 && i.z <= q.z1); expect(a.some((q) => CORNER_AT[i.id].toLowerCase().includes(q.name.toLowerCase())), `${i.id}: ${a.map((q) => q.name)}`).toBe(true); } });
  it('get asked after, before and after the First, and only the ones you have not got', () => { for (const first of [false, true]) for (const i of lying) { const s = nineSays(t({ first, missing: [i.id] })); for (const j of lying) expect(s.includes(CORNER_AT[j.id])).toBe(i === j); } });
  it('are not brought up if you have them, or if it is too soon', () => { for (const q of [t({}), t({ first: true, corners: 4 }), t({ first: true, corners: 4, doubt: true }), t({ colours: 1, missing: ['n1', 'n2', 'n3'] })]) for (const w of Object.values(CORNER_AT)) expect(nineSays(q)).not.toContain(w); });
});
