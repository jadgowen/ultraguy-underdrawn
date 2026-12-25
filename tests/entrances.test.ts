import { describe, expect, it } from 'vitest';
import { DEFS } from '../src/game/moves';
import { ENTRANCES, lurks } from '../src/game/entrances';
import * as endings from '../src/game/endings';
import type { Kind } from '../src/world/kit';

const bosses = (Object.keys(DEFS) as Kind[]).filter((k) => DEFS[k].boss), all = bosses.map((k) => [k, ENTRANCES[k]!] as const);
describe('how they come in', () => {
  it('has one for every boss, and nobody has anybody else\'s', () => { for (const [k, a] of all) expect(a, k).toBeTruthy(); expect(new Set(all.map(([, a]) => a.run.toString())).size).toBe(bosses.length); });
  it('tells you who it is while they\'re on, and gets on with it', () => { for (const [k, a] of all) { expect(a.dur, k).toBeGreaterThan(3.5); expect(a.dur, k).toBeLessThan(6); expect(a.named, k).toBeGreaterThan(1.5); expect(a.dur - a.named, k).toBeGreaterThan(1.4); } });
  it('keeps most of them back until you\'re in there', () => { expect(bosses.filter(lurks).length).toBeGreaterThan(bosses.length * 0.7); expect(lurks('proof')).toBe(false); expect(lurks('penguin')).toBe(false); });
  it('looks at every one of them from somewhere different', () => { const seen = new Set<string>(); for (const [k, a] of all) { if (DEFS[k].giant) continue; expect(a.cam.length, k).toBeGreaterThan(1); expect(a.cam[0].t, k).toBe(0); expect(a.cam.at(-1)!.t, k).toBeLessThan(a.dur); a.cam.forEach((s, i) => i && expect(s.t, k).toBeGreaterThan(a.cam[i - 1].t)); seen.add(JSON.stringify(a.cam)); } expect(seen.size).toBe(all.filter(([k]) => !DEFS[k].giant).length); });
  it('has something for whoever\'s got a body to do with it', () => { for (const [k, a] of all) if (a.act) for (const s of ['L', 'R'] as const) { const n = a.act(s); expect(n.keys.at(-1)!.t, k).toBeLessThan(a.dur); n.keys.forEach((q, i) => i && expect(q.t, k).toBeGreaterThanOrEqual(n.keys[i - 1].t)); } });
  /* A module with one of those in it never finishes loading. */ it('is not a promise', () => { expect('then' in endings).toBe(false); });
});
