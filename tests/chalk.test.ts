import { describe, expect, it } from 'vitest';
import { ASK, BACK, NAMES, SUMS } from '../src/game/chalk';
import { DEFS, RULES } from '../src/game/moves';
import { DESK, desks, DIVIDE, dusterAt, DUSTERS, inChalk, items, lamps, notes, spawns, SWIPE } from '../src/world/level';
import { LOST } from '../src/world/lost';
import { build, walk } from './ways';

describe('the Blackboard', () => {
  it('can be walked, from the back of the class to the front', () => { expect(walk(build('fog21'), { x: 0, y: 3, z: 4086 }, [[0, 4116, 3], [0, 4127, 3], [0, 4144, 3], [0, 4160, 3], [0, 4228, 6], [0, 4238, 6]]).stuck).toBeNull(); });
  it('has sums that have been marked by somebody who can do sums', () => { for (const [q, a, b, c] of SUMS) { const [x, o, y] = q.split(' '); const n = q === 'HALF OF 90' ? 45 : o === '×' ? +x * +y : o === '+' ? +x + +y : o === '−' ? +x - +y : +x / +y; expect(n, q).toBe(+a); expect(new Set([a, b, c]).size).toBe(3); } expect(NAMES.every((n) => n[1] === LOST)).toBe(true); });
  it('does not tell you what anybody was called', () => { const all = import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>; expect(Object.keys(all).length).toBeGreaterThan(50); for (const [f, s] of Object.entries(all)) expect(/\b(colin|pell|nigel|purkiss|harker|mrs? [A-Z][a-z]+)\b/i.exec(s.replace(/\b(MR|Mr|MRS|Mrs) (?![A-Z][a-z])/g, ''))?.[0], f).toBeUndefined(); });
  it('was not where he came from: she drew him, and that was a horse', () => { const n = notes.filter((q) => inChalk(q)).map((q) => q.text).join(' '); expect(n).toContain('I drew a horse on the board'); expect(notes.some((q) => q.text.includes('It was not mine.'))).toBe(true); });
  it('gives you time to get to the answer', () => { expect(ASK.two).toBeGreaterThan((ASK.off + ASK.gap) / 5 + 0.9); expect(ASK.gap).toBeGreaterThan(ASK.r * 2 + 0.8); });
  it('tells you before the dusters go, and lets you by between them', () => { DUSTERS.forEach((_, i) => { let warned = 0, still = 0, hit = false; for (let t = 0; t < SWIPE.period * 3; t += 1 / 60) { const q = dusterAt(i, t); if (q.v) { expect(warned, `duster ${i}`).toBeGreaterThan(0.5); hit = true; still = 0; } else { still += 1 / 60; if (still < 0.05) warned = 0; if (q.warn > 0) warned += 1 / 60; if (!hit) warned = Math.max(warned, 1); } } expect(hit).toBe(true); }); for (let i = 1; i < DUSTERS.length; i++) expect(DUSTERS[i].z - DUSTERS[i - 1].z).toBeGreaterThan(SWIPE.d * 2 + 3); expect(24).toBeLessThan(RULES.hp / 3); });
  it('has him turn round again after you have had time to hit him, and before he looks', () => { const m = DEFS.teacher.moves.find((q) => q.special === 'turn')!; expect(BACK.until).toBeGreaterThan(1.8); expect(m.hit - BACK.until).toBeGreaterThan(0.5); });
  it('keeps everything out from under the desks', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inChalk(q) && q.z < DIVIDE.z0) for (const [x, z] of desks) expect(Math.abs(q.x - x) < DESK.w + 0.3 && Math.abs(q.z - z) < DESK.d + 0.3 && q.y < 3.5, JSON.stringify(q)).toBe(false); });
});
