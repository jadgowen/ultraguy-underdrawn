// You ought to be able to tell who it is from the walk.
import { describe, expect, it } from 'vitest';
import { GAITS, mind, type Look } from '../src/game/gaits';
import { DEFS } from '../src/game/moves';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** Him, on his own in a field with you, for that long. You're walking about a bit, or you're not. */
const stroll = (k: string, secs: number, from = 11, o: { yours?: number; seen?: boolean } = {}) => {
  const d = DEFS[k as 'proof'], m = mind(); let x = 0, z = from, s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, path: [number, number][] = []; let least = 99, top = 0;
  for (let t = 0; t < secs; t += 1 / 60) { m.t += 1 / 60; const dist = Math.hypot(x, z), l: Look = { d: dist, to: Math.atan2(-x, -z), near: Math.min(d.keep, 1.7 * d.scale), dt: 1 / 60, phase: 1, speed: d.speed, yourYaw: t, yours: o.yours ?? 0.8, seen: o.seen ?? false, swinging: t % 3 < 0.1, beat: t * 2, home: [-x, from - z], yourBack: Math.PI, rnd }; const [a, v] = GAITS[k as 'proof']!(l, m); expect(Number.isFinite(a) && Number.isFinite(v) && v >= 0, `${k} ${a} ${v}`).toBe(true); x += (Math.sin(a) * v * d.speed) / 60; z += (Math.cos(a) * v * d.speed) / 60; top = Math.max(top, v * d.speed); least = Math.min(least, Math.hypot(x, z)); path.push([x, z]); } return { path, least, top };
};
const who = Object.keys(GAITS);
describe('how they get about', () => {
  it('gives everybody who has got legs their own', () => { for (const [k, d] of Object.entries(DEFS)) if (d.boss && !d.fixed && k !== 'paste') expect(who, k).toContain(k); });
  it('is not the same as anybody else', () => { const all = who.map((k) => ({ k, p: stroll(k, 8).path })); for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { let apart = 0; for (let n = 0; n < all[i].p.length; n++) apart = Math.max(apart, Math.hypot(all[i].p[n][0] - all[j].p[n][0], all[i].p[n][1] - all[j].p[n][1])); expect(apart, `${all[i].k} and ${all[j].k}`).toBeGreaterThan(0.7); } });
  it('gets to you, unless there is a reason', () => { for (const k of who) if (k !== 'voice') expect(stroll(k, 14, 13).least, k).toBeLessThan(DEFS[k as 'proof'].keep + 1.8); });
  it('does not go off for a walk and leave you there', () => { for (const k of who) for (const [x, z] of stroll(k, 30).path) expect(Math.hypot(x, z), k).toBeLessThan(16); });
  it('will not have her move while you are watching, but not for ever', () => { expect(stroll('sitter', 2, 9, { seen: true }).least).toBeGreaterThan(8.9); expect(stroll('sitter', 20, 9, { seen: true }).least).toBeLessThan(6); });
  it('has the shadows stop when you do', () => { expect(stroll('hands', 2.5, 9, { yours: 0 }).least).toBeGreaterThan(8.9); });
  it('only goes the way the lines go, if it is the Straightedge', () => { const { path } = stroll('rule', 6); for (let i = 1; i < path.length; i++) expect(Math.min(Math.abs(path[i][0] - path[i - 1][0]), Math.abs(path[i][1] - path[i - 1][1]))).toBeLessThan(1e-6); });
  it('leaves nobody faster than you can follow', () => { for (const k of who) if (!['lamp', 'tween', 'house', 'first', 'maestro'].includes(k)) expect(stroll(k, 8).top, k).toBeLessThan(13); void wrap; });
});
