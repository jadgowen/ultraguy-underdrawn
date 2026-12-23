// Playing through, for the tests: everywhere he can walk to having beaten so many of them, and every door he could open.
import { expect } from 'vitest';
import { chapterOf, CHAPTERS, doorOf, goalOf, plan, stateOf, Way } from '../src/game/chapters';
import { gates, type Kind, START } from '../src/world/level';
const from: [number, number, number] = [START.x, START.y, START.z];
/** Everywhere he can walk to, having beaten these: and every lever he can get to, pulled. */
export const roam = (downed: string[], open: string[] = []): { way: Way; open: string[] } => {
  for (;;) { const way = new Way(plan(open, downed), from, null, downed); way.work(1e9); const more = gates.filter((g) => !open.includes(g.id) && ((g.lever && way.reached([g.lever.x, g.lever.y, g.lever.z])) || (g.after?.every((k) => downed.includes(k)) && g.shut && way.reached([g.shut.x, g.shut.y, g.shut.z])))); if (!more.length) return { way, open }; open = [...open, ...more.map((g) => g.id)]; }
};
/** The Flipbook's the one place you can't walk through; the jumping has a test of its own. */
export const canFight = (w: Way, k: Kind): boolean => { const c = chapterOf(k)!; return k === 'tween' ? w.reached([0, 3, 704]) : w.reached(goalOf(c)); };

/** Beats them in that order, checking on the way that whoever ought to be there can be got to, and nobody else can. */
export function play(order: Kind[]): string[] {
  const downed: string[] = []; let open: string[] = []; for (const k of order) {
    const r = roam(downed, open); open = r.open; for (const c of CHAPTERS) { const st = stateOf(c, downed); if (st === 'open') { expect(r.way.reached(doorOf(c)), `the door to ${c.k}, after ${downed}`).toBe(true); expect(canFight(r.way, c.k), `${c.k}, after ${downed}`).toBe(true); } else if (st === 'shut' && (c.gate || c.picture)) expect(canFight(r.way, c.k), `${c.k} too soon, after ${downed}`).toBe(false); }
    expect(stateOf(chapterOf(k)!, downed), k).toBe('open'); downed.push(k);
  } return downed;
}
