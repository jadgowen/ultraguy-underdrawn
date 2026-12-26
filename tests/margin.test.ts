import { describe, expect, it } from 'vitest';
import { BOONS, budget, crowd, CROWD, choices, host, hosts, lastOf, LAYOUTS, owed, starts, WAYS } from '../src/game/margin';
import { PAIRS, pairOf, TRICKS, twist, TWISTS } from '../src/game/tricks';
import { Field } from '../src/game/paths';
import { due, FAR, reward } from '../src/game/far';
import { COATS } from '../src/game/items';
import { freshSave, mend, nextCycle } from '../src/game/save';
import { hasIcon } from '../src/ui/icons';
import { DEFS } from '../src/game/moves';
import { PRIZES } from '../src/game/prizes';
import { fogs, MARGIN, solids, spawns } from '../src/world/level';
import { World } from '../src/world/collide';
describe('the Margin', () => {
  it('spends what it has, on people it is allowed', () => { let q = 1; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let w = 1; w < 40; w++) for (let i = 0; i < 20; i++) { const c = crowd(w, rnd); expect(c.length).toBeGreaterThan(0); expect(c.length).toBeLessThanOrEqual(14); let n = 0; for (const k of c) { const d = CROWD.find((z) => z[0] === k)!; expect(d[2]).toBeLessThanOrEqual(w); n += d[1]; } expect(n).toBeLessThanOrEqual(budget(w)); } });
  it('has a picture for everything you can pick up', () => { for (const b of Object.values(BOONS)) expect(hasIcon(b.icon), b.icon).toBe(true); });
  it('only calls on people who are in, and not the same ones over and over', () => {
    const all = Object.keys(PRIZES); for (const k of hosts(all)) { expect(DEFS[k].boss, k).toBe(true); expect(spawns.some((s) => s.k === k), k).toBe(true); expect(k === 'proof' || fogs.some((f) => f.k === k), k).toBe(true); } expect(hosts(all)).not.toContain('doubt'); expect(hosts(all).length).toBeGreaterThan(20); expect(hosts(['proof'])).toEqual(['proof']);
    const seen: string[] = []; for (let i = 0; i < 200; i++) { const k = host(all, seen); expect(seen.slice(-8)).not.toContain(k); seen.push(k); } expect(host(['proof'], ['proof'], 'proof')).toBe('proof'); expect(host(['proof', 'rule'], ['proof', 'rule'], 'rule')).toBe('proof');
  });
  it('always has something to choose that does something', () => {
    for (let i = 0; i < 300; i++) { const c = choices({}, i % 2 ? 3 : 5, false); expect(new Set(c).size).toBe(i % 2 ? 3 : 5); expect(c.some((id) => id in TRICKS)).toBe(true); expect(choices({}, 3, true).every((id) => id in TRICKS)).toBe(true); }
    const full = Object.fromEntries(Object.entries(TRICKS).map(([k, t]) => [k, t.most!])); for (let i = 0; i < 100; i++) { const c = choices(full, 5, true); expect(c.length).toBe(5); expect(c.some((id) => id in TRICKS)).toBe(false); }
  });
  it('pairs things there really are, and only says so once', () => { for (const p of PAIRS) { expect(BOONS[p.a], p.name).toBeTruthy(); expect(BOONS[p.b], p.name).toBeTruthy(); expect(pairOf({ [p.a]: 1 }, p.b)).toBe(p); expect(pairOf({ [p.b]: 2 }, p.a)).toBe(p); expect(pairOf({ [p.a]: 1, [p.b]: 1 }, p.b)).toBeNull(); expect(pairOf({}, p.a)).toBeNull(); } for (const id of Object.keys(BOONS)) expect(PAIRS.filter((p) => p.a === id || p.b === id).length, id).toBeLessThan(2); });
  it('leaves the first pages alone, and the ones that are somebody’s', () => { const seen = new Set<string>(); let n = 0; for (let i = 0; i < 4000; i++) { for (const w of [1, 2, 5, 40]) expect(twist(w, '')).toBe(''); const t = twist(8, 'rain'); expect(t).not.toBe('rain'); if (t) { n++; seen.add(t); } } expect(seen.size).toBe(Object.keys(TWISTS).length - 1); expect(n / 4000).toBeGreaterThan(0.3); expect(n / 4000).toBeLessThan(0.46); });
  it('knows where the chapters are', () => { expect([4, 5, 6, 10].map(lastOf)).toEqual([false, true, false, true]); expect(lastOf(0)).toBe(false); expect(starts(0)).toEqual([1]); expect(starts(4)).toEqual([1]); expect(starts(12)).toEqual([1, 6, 11]); expect(owed(1)).toBe(0); for (const n of starts(60).slice(1)) expect(owed(n)).toBeLessThan(n - 1); });
  it('brings more when more is asked for', () => { for (let i = 0; i < 40; i++) expect(crowd(40, Math.random, 1.35).length).toBeLessThanOrEqual(19); for (const [k, w] of Object.entries(WAYS)) if (k !== 'plain') expect(w.good, k).toBeTruthy(); });
  it('gives old books somewhere to keep a run', () => { const { run: _, ...old } = freshSave(); expect(mend(old).run).toBeNull(); });
  it('leaves room to get round whatever is drawn on it', () => {
    for (const [n, l] of LAYOUTS.entries()) { const w = new World(); for (const s of solids) if (Math.abs(s.z0 - MARGIN.z) < 60 || Math.abs(s.z1 - MARGIN.z) < 60) w.add({ ...s }); for (const [x, z, wd, d, h] of l) w.add({ x0: x - wd / 2, x1: x + wd / 2, z0: MARGIN.z + z - d / 2, z1: MARGIN.z + z + d / 2, y0: MARGIN.y, y1: MARGIN.y + h, hop: h < 1.5 });
      expect(w.room(0, MARGIN.z - 6, MARGIN.y, 0.5), `${n} start`).toBe(true); const f = new Field(w, { x: 0, y: MARGIN.y, z: MARGIN.z - 6 }, 0.6); while (!f.work(50, [])); let tried = 0;
      for (let i = 0; i < 24; i++) for (const r of [5, 9, 12.5]) { const a = (i / 24) * 6.283, x = Math.sin(a) * r, z = MARGIN.z + Math.cos(a) * r, y = w.floor(x, z, MARGIN.y + 0.6); if (!w.room(x, z, y, 1)) continue; tried++; expect(f.far({ x, y, z }), `${n}: ${x.toFixed(1)}, ${(z - MARGIN.z).toFixed(1)}`).toBeLessThan(60); } expect(tried, `${n}`).toBeGreaterThan(36);
      for (const x of [-5.2, -3.4, -3, -2.6, 0, 2.6, 3, 3.4, 5.2]) { const z = MARGIN.z + 2 - Math.abs(x) * 0.25, y = w.floor(x, z, MARGIN.y + 1); expect(f.far({ x, y, z }), `${n} pick ${x}`).toBeLessThan(60); }
    }
  });
  it('has something waiting further down, once each, for whoever has been that far', () => {
    const s = freshSave(); expect(due(s)).toEqual([]); s.margin = 34; expect(due(s).map((f) => f.page)).toEqual([10, 20, 30]); for (const f of FAR) { expect(lastOf(f.page), f.id).toBe(true); expect(hasIcon(f.icon) || f.icon.startsWith('coat:'), f.icon).toBe(true); if (f.icon.startsWith('coat:')) expect(COATS[f.icon.slice(5)]?.far, f.icon).toBe(true); }
    const said: string[] = [], g = { save: s, get slots() { return 2; }, audio: { play() {}, toll() {}, scratch() {} }, hud: { item: (t: string) => said.push(t), banner: (t: string) => said.push(t) } }; for (const b of reward(g as never)) b.go(); expect(said.length).toBe(3); expect(s.coats).toContain('margin'); expect(s.trinkets).toEqual(['ditto']); expect(s.worn).toEqual(['ditto']); expect(s.weapons).toContain('obelus'); expect(s.weapon).toBe('edge'); for (const b of reward(g as never)) b.go(); expect(said.length).toBe(3);
    s.margin = 50; for (const b of reward(g as never)) b.go(); expect(said).toContain('P.T.O.'); expect(s.coats).toContain('high'); const n = nextCycle({ ...s, items: ['hook', 'tag', 'i2'] }); expect(n.items).toEqual(['tag']); n.margin = s.margin; expect(due(n)).toEqual([]);
  });
  it('keeps you in', () => { const w = new World(); for (const s of solids) w.add({ ...s }); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, b = { x: MARGIN.x, y: MARGIN.y, z: MARGIN.z, vy: 0, r: 0.36, h: 1.7, grounded: true }; for (let j = 0; j < 400; j++) { w.slide(b, Math.sin(a) * 0.1, Math.cos(a) * 0.1); w.fall(b, 1 / 60); } expect(Math.hypot(b.x - MARGIN.x, b.z - MARGIN.z)).toBeLessThan(MARGIN.r + 2); expect(b.y).toBeCloseTo(MARGIN.y, 1); } });
  it('can bring back everybody it says it can', () => { for (const k of Object.keys(PRIZES)) { expect(spawns.some((s) => s.k === k), k).toBe(true); expect(DEFS[k as keyof typeof DEFS].title, k).toBeTruthy(); } });
});
