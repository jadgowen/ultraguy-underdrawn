import { describe, expect, it } from 'vitest';
import { DEFS, RULES } from '../src/game/moves';
import { gapsIn, LINES, NIB, STRIKE } from '../src/game/lastword';
import { lead, spawns, VERSO } from '../src/world/level';

describe('the last word', () => {
  it('is only ever the other end of the Doubt', () => { expect(lead('word')).toBe('doubt'); expect(spawns.some((s) => s.k === 'word')).toBe(false); expect(DEFS.word.hp).toBeGreaterThan(DEFS.doubt.hp); });
  it('always leaves somewhere to stand between the words, and nowhere else', () => { for (const t of LINES.text.flat()) { expect(t.length, t).toBe(LINES.n); const g = gapsIn(t); expect(g.length, t).toBeGreaterThan(0); for (const x of g) expect(Math.abs(x), t).toBeLessThan(VERSO.r - 4); } expect(LINES.n * LINES.slot).toBeGreaterThanOrEqual(VERSO.r * 2); });
  it('gives you time to get to it', () => { /* the furthest there is to go, from one gap to the next */ const all = LINES.text.flat().map(gapsIn), far = Math.max(...all.flatMap((a) => all.map((b) => Math.max(...a.map((x) => Math.min(...b.map((y) => Math.abs(x - y)))))))); expect(far / RULES.run).toBeLessThan(LINES.each + 0.7); });
  it('lets you out from under the nib, and off the line', () => { expect(NIB.lock * RULES.run).toBeGreaterThan(NIB.r); expect(STRIKE.shown * RULES.run).toBeGreaterThan(STRIKE.w + 1); });
  it('is over before it starts on something else', () => { const end = (n: string): number => DEFS.word.moves.find((m) => m.name === n)!.end; expect(end('strike')).toBeGreaterThan(STRIKE.first + STRIKE.each + STRIKE.run + 1); expect(end('strikes')).toBeGreaterThan(STRIKE.first + STRIKE.each * 3 + STRIKE.run + 1); expect(end('lines')).toBeGreaterThan(LINES.first + LINES.each * 2 + (LINES.from * 2) / LINES.v + 1.5); });
});
