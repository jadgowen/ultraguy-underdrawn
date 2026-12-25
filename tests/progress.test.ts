import { POWERS } from '../src/game/prizes';
import { hasIcon } from '../src/ui/icons';
import { describe, expect, it } from 'vitest';
import { CHAPTERS, chapterOf, goalOf, needs, nextUp, opens, plan, stateOf, Way, wayIn, wayUp } from '../src/game/chapters';
import { roam } from './onward';
import { freshSave, mend } from '../src/game/save';
import { nineAt } from '../src/game/words';
import { PRIZES } from '../src/game/prizes';
import { type Kind, fogs, gates, inFlip, items, lamps, spawns } from '../src/world/level';

/** Everybody who's in between you and the end. */
const LONG: Kind[] = ['proof', 'rule', 'bleed', 'sitter', 'slate', 'phone', 'maestro', 'postmaster', 'king', 'poser', 'dragon', 'editor', 'thaw'];
describe('getting on', () => {
  it('has a chapter for every boss, and a way to be told where each of them is', () => {
    expect(CHAPTERS.map((c) => c.k).sort()).toEqual((Object.keys(PRIZES) as string[]).sort()); for (const f of fogs) expect(chapterOf(f.k), f.k).toBeTruthy(); for (const c of CHAPTERS) { expect(c.where.length).toBeGreaterThan(20); expect(spawns.some((s) => s.k === c.k), c.k).toBe(true); }
  });
  it('opens the right things as each of them goes down', () => {
    const names = (k: Kind, ...d: string[]) => opens(k, [...d, k]).map((c) => c.k); expect(CHAPTERS.filter((c) => stateOf(c, []) === 'open').map((c) => c.k)).toEqual(['proof']);
    expect(names('proof')).toEqual(['rule', 'bleed']); expect(names('rule', 'proof')).toEqual(['sitter', 'eight']); expect(names('bleed', 'proof')).toEqual(['phone', 'tween']); expect(names('bleed', 'proof', 'rule')).toEqual(['slate', 'phone', 'tween']); expect(names('rule', 'proof', 'bleed')).toEqual(['sitter', 'slate', 'eight']);
    expect(nextUp([])?.k).toBe('proof'); expect(nextUp(['proof'])?.k).toBe('rule'); expect(nextUp(CHAPTERS.map((c) => c.k))).toBeUndefined(); expect(names('slate', 'proof', 'rule', 'bleed')).toEqual(['king', 'lamp']); expect(names('first', ...LONG)).toEqual(['doubt']); for (const k of ['poser', 'postmaster', 'thaw'] as Kind[]) { expect(names(k, ...LONG.filter((q) => q !== k))).toContain('first'); expect(stateOf(chapterOf('first')!, LONG.filter((q) => q !== k))).toBe('shut'); } { const d: string[] = []; for (let c = nextUp(d); c && c.k !== 'first'; c = nextUp(d)) { expect(c.side, c.k).toBeFalsy(); d.push(c.k); } expect([...d].sort()).toEqual([...LONG].sort()); } expect(names('sitter', 'proof', 'rule')).toEqual(['maestro']); expect(names('king', 'proof', 'rule', 'bleed', 'slate')).toEqual(['dragon']); expect(names('maestro', 'proof', 'rule', 'sitter')).toEqual(['poser']); expect(names('dragon', 'proof', 'rule', 'bleed', 'slate', 'king')).toEqual(['editor']); expect(names('poser', 'proof', 'rule', 'sitter', 'maestro')).toEqual(['p2']); expect(names('phone', 'proof', 'rule', 'bleed')).toEqual(['postmaster']); expect(names('editor', 'proof', 'rule', 'bleed', 'slate', 'king', 'dragon')).toEqual(['thaw']); expect(names('p2', 'proof', 'rule', 'sitter', 'maestro', 'poser')).toEqual(['goldfish']); expect(names('postmaster', 'proof', 'bleed', 'phone')).toEqual(['punch']); expect(names('thaw', 'proof', 'rule', 'bleed', 'slate', 'king')).toEqual(expect.arrayContaining(['dad'])); for (const [k, next] of [['goldfish', 'teacher'], ['punch', 'weather'], ['dad', 'hands'], ['teacher', 'cut'], ['weather', 'monday'], ['hands', 'chair'], ['cut', 'voice'], ['monday', 'house'], ['chair', 'blimp']] as [Kind, Kind][]) expect(names(k, 'proof', 'rule', 'bleed', 'slate')).toEqual([next]); for (const k of ['house', 'voice', 'blimp', 'eight', 'tween', 'lamp'] as Kind[]) expect(names(k, 'proof', 'rule', 'bleed', 'slate')).toEqual([]);
  });
  it('has all four corners where you can get at them by the time you want them', () => {
    const d = [...LONG, 'first'], r = roam(d); for (const i of items.filter((q) => q.kind === 'corner')) expect(r.way.reached([i.x, i.y, i.z]), i.id).toBe(true); expect(items.filter((q) => q.kind === 'corner')).toHaveLength(3); for (const t of [{ colours: 3, first: false }, { colours: 3, first: true }]) expect(r.way.reached(nineAt({ ...t, trail: 3, doubt: false, corners: 3, met9: 0 }))).toBe(true);
  }, 240000);
  it('lets you out again once you have beaten them', () => {
    const d = CHAPTERS.map((c) => c.k).filter((k) => k !== 'doubt'), all = gates.map((g) => g.id), w = plan(all, d); for (const f of fogs) { if (f.k === 'tween') continue; const way = new Way(w, f.to, [0, 3, 33], d); way.work(1e9); expect(way.got, `out from ${f.k}`).toBe(true); }
  }, 300000);
  it('has a way straight back up from every one of them, on solid ground', () => {
    const w = plan(gates.map((g) => g.id), CHAPTERS.map((c) => c.k)); for (const f of fogs) for (const side of [1, -1] as const) { const p = wayUp(f.k, side), way = new Way(w, f.to, p, []); way.work(1e9); expect(way.got, f.k).toBe(true); expect(Math.abs(w.floor(p[0], p[2], p[1] + 0.3, 0.85) - p[1]), f.k).toBeLessThan(0.1); const i = wayIn(f.k); expect(Math.abs(w.floor(i.to[0], i.to[2], i.to[1] + 0.3, 0.3) - i.to[1]), `${f.k} in`).toBeLessThan(0.1); if (chapterOf(f.k)!.picture) expect(Math.hypot(i.to[0] - f.to[0], i.to[2] - f.to[2]), f.k).toBeGreaterThan(50); expect(i.name, f.k).toBeTruthy(); } for (const c of CHAPTERS) if (c.side) expect(c.say, c.k).toBeTruthy();
  }, 240000);
  it('can draw a line to anybody whose door is open', () => {
    const court = lamps.find((l) => l.id === 'court')!, d = [...LONG]; for (const c of CHAPTERS) { if (stateOf(c, d) !== 'open') continue; const w = new Way(plan([], d), [court.x, court.y, court.z - 2], goalOf(c), d); w.work(1e9); expect(w.path.length, c.k).toBeGreaterThan(10); if (c.k === 'tween') expect(inFlip({ z: w.path.at(-1)![2] } as never)).toBe(true); else expect(w.got, c.k).toBe(true); }
    for (const c of CHAPTERS) expect(needs(c)).not.toContain(c.k);
  }, 240000);
});
describe('what they leave you with', () => { it('says what it does, and has a picture', () => { for (const p of Object.values(PRIZES)) if (p.gives && p.gives !== 'hook') { expect(POWERS[p.gives], p.gives).toBeTruthy(); expect(hasIcon(p.gives), p.gives).toBe(true); } }); });
describe('the one who used to come with you', () => { it('has been found something else, in a book from before', () => { const s = mend({ ...freshSave(), items: ['frame', 'pup'], downed: ['dad'] }); expect(s.items).toEqual(['frame', 'didnot']); expect(mend(s).items).toEqual(['frame', 'didnot']); expect(PRIZES.dad!.gives).toBe('didnot'); }); });
