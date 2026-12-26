import { describe, expect, it } from 'vitest';
import { ENDINGS } from '../src/game/endings';
import { prizeIcon, PRIZES } from '../src/game/prizes';
import { hasIcon } from '../src/ui/icons';
import { DEFS } from '../src/game/moves';
import type { Kind } from '../src/world/kit';

// the cat and the balloon do it in their own files, and the First Draft isn't beaten so much as finished
const own: Kind[] = ['monday', 'blimp', 'word', 'first'], big = (Object.keys(DEFS) as Kind[]).filter((k) => DEFS[k].boss && !own.includes(k));
describe('how the big ones go', () => {
  it('has one for each of them, and only them', () => { expect(Object.keys(ENDINGS).sort()).toEqual([...big].sort()); });
  it('gives nobody anybody else\'s', () => { const s = Object.values(ENDINGS).map((e) => e!.run.toString()); expect(new Set(s).size).toBe(s.length); });
  it('is done before anything else wants to happen', () => { for (const [k, e] of Object.entries(ENDINGS)) { expect(e!.dur, k).toBeGreaterThan(3); expect(e!.dur, k).toBeLessThan(k === 'doubt' ? 6.8 : 6); } });
  it('has somebody for every body that can hold a pose', () => { for (const [k, e] of Object.entries(ENDINGS)) if (!['thaw', 'goldfish', 'hands', 'dragon'].includes(k)) for (const s of ['L', 'R'] as const) expect(e!.act!(s).dur, k).toBeGreaterThan(e!.dur); });
});
describe('what they leave you', () => { it('has a picture of all of it', () => { for (const [k, z] of Object.entries(PRIZES)) if (k !== 'first' && k !== 'doubt') expect(hasIcon(prizeIcon(z!)), k).toBe(true); }); });
