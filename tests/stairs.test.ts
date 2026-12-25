import { describe, expect, it } from 'vitest';
import { type Body, CLIMB, type World } from '../src/world/collide';
import { gates, solids } from '../src/world/level';
import { build } from './ways';

/** Three or more in a row, touching, each a bit higher than the last: whoever made them, and whatever they called them. */
interface Flight { axis: 'x' | 'z'; dir: 1 | -1; a: number; b: number; lo: number; hi: number; y0: number; y1: number; n: number; hop: boolean }
const flights: Flight[] = [];
{ const real = solids.filter((s) => s.y1 - s.y0 > 0.05), at = new Map<string, typeof real>(), R = (v: number): number => Math.round(v * 100); for (const s of real) for (const ax of ['x', 'z'] as const) { const [p, q] = ax === 'x' ? ['z', 'x'] : ['x', 'z'], S = s as unknown as Record<string, number>; if (S[q + '1'] - S[q + '0'] > 1.6) continue; const k = [ax, R(S[p + '0']), R(S[p + '1'])].join(); let l = at.get(k); if (!l) at.set(k, (l = [])); l.push(s); }
  for (const [k, l] of at) { const ax = k[0] as 'x' | 'z', q = ax, lo = +k.split(',')[1] / 100, hi = +k.split(',')[2] / 100, A = (s: object, e: string): number => (s as Record<string, number>)[q + e]; for (const dir of [1, -1] as const) { const nx = (s: object): (typeof l)[0] | undefined => l.find((t) => Math.abs(dir > 0 ? A(t, '0') - A(s, '1') : A(t, '1') - A(s, '0')) < 0.02 && t.y1 - (s as { y1: number }).y1 > 0.05 && t.y1 - (s as { y1: number }).y1 < 0.55); const second = new Set(l.map(nx)); for (const f of l) { if (second.has(f)) continue; const run = [f]; for (let t = nx(f); t; t = nx(t)) run.push(t); if (run.length < 3) continue; const e = run[run.length - 1], h = run[1].y1 - run[0].y1; flights.push({ axis: ax, dir, a: dir > 0 ? A(f, '0') : A(f, '1'), b: dir > 0 ? A(e, '1') : A(e, '0'), lo, hi, y0: f.y1 - h, y1: e.y1, n: run.length, hop: run.every((r) => r.hop) }); } } } }
/** Runs at the bottom of them and jumps (twice, if he can), and holds it. How high up he comes down, or null if there's no getting a run at it. */
const go = (w: World, f: Flight, twice: boolean, back: number): { rise: number; on: number } | null => {
  const m = (f.lo + f.hi) / 2, put = (d: number): [number, number] => (f.axis === 'x' ? [f.a - f.dir * d, m] : [m, f.a - f.dir * d]), [x, z] = put(back), g = w.floor(x, z, f.y0); if (Math.abs(g - f.y0) > 0.3 || !w.room(x, z, g, 0.36)) return null;
  const b: Body = { x, y: g, z, vy: 7.6, r: 0.36, h: 1.7, grounded: false, lim: g + CLIMB }, dx = f.axis === 'x' ? f.dir : 0, dz = f.axis === 'z' ? f.dir : 0; for (let i = 0; i < 200 && !b.grounded; i++) { if (twice && i === 20) b.vy = 7.6; w.slide(b, (dx * 6) / 60, (dz * 6) / 60); w.fall(b, 1 / 60); } return { rise: b.y - g, on: ((f.axis === 'x' ? b.x : b.z) - f.a) * f.dir };
};
describe('stairs', () => {
  const w = build(...gates.map((g) => g.box.id!));
  it('are all known to be stairs', () => { expect(flights.length).toBeGreaterThan(20); expect(flights.filter((f) => !f.hop).map((f) => `${f.axis}${f.dir} ${f.a},${f.lo}..${f.hi} y${f.y0.toFixed(1)}-${f.y1.toFixed(1)} n${f.n}`)).toEqual([]); });
  it('can be jumped up on to', () => { let n = 0; const bad: string[] = []; for (const f of flights) for (const twice of [false, true]) for (const back of [0.8, 1.6]) { const r = go(w, f, twice, back); if (!r) continue; n++; /* on to them, a good way up, and as high as they are there */ const up = Math.min(f.y1 - f.y0, ((f.y1 - f.y0) * r.on) / Math.abs(f.b - f.a)); if (r.on < 0.9 || r.rise < up - 0.05) bad.push(`${f.axis}${f.dir} ${f.a.toFixed(1)},${((f.lo + f.hi) / 2).toFixed(1)} y${f.y0.toFixed(1)}-${f.y1.toFixed(1)} ${twice ? 'twice' : 'once'} from ${back}: ${r.rise.toFixed(2)} up, ${r.on.toFixed(1)} on`); } expect(n).toBeGreaterThan(40); expect(bad, `${bad.length} of ${n}`).toEqual([]); });
});
