import { describe, expect, it } from 'vitest';
import { type Body, World } from '../src/world/collide';
import { fogWall, gate, items, lamps, LEVER, notes, solids, spawns, START } from '../src/world/layout';

const build = (open = false): World => { const w = new World(); for (const s of solids) w.add({ ...s }); w.add({ ...gate, off: open }); w.add({ ...fogWall, off: open }); return w; };
/** Walks in straight lines from point to point; says where it got stuck. */
function walk(w: World, from: { x: number; y: number; z: number }, path: [number, number][]): { b: Body; stuck: string | null } {
  const b: Body = { ...from, vy: 0, r: 0.36, h: 1.7, grounded: true };
  for (const [x, z] of path) { let t = 0; while (Math.hypot(x - b.x, z - b.z) > 0.4) { const l = Math.hypot(x - b.x, z - b.z); w.slide(b, ((x - b.x) / l) * 5 / 60, ((z - b.z) / l) * 5 / 60); w.fall(b, 1 / 60); if (++t > 60 * 30 || b.y < -5) return { b, stuck: `on the way to ${x},${z}: at ${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)}` }; } }
  return { b, stuck: null };
}
const LOOP: [number, number][] = [[0, 8], [0, 28], [8, 39], [33, 39], [61, 40], [61, 60], [60, 68.5], [29, 68.5], [25, 77], [20, 77], [20, 61], [16, 61], [16, 66], [8, 66], [1.6, 50]];

describe('the way round', () => {
  it('goes from where he lands all the way to the lever, with the gate shut', () => { const r = walk(build(), START, LOOP); expect(r.stuck).toBeNull(); expect(Math.hypot(r.b.x - LEVER.x, r.b.z - LEVER.z)).toBeLessThan(2); });
  it('the gate blocks the short way until it is raised, and then does not', () => { expect(walk(build(), lamps[0], [[0, 45], [0, 52]]).stuck).not.toBeNull(); expect(walk(build(true), lamps[0], [[0, 45], [0, 52], [0, 96], [0, 119]]).stuck).toBeNull(); });
  it('has floor under everybody and everything', () => { const w = build(); for (const q of [...spawns, ...items, ...notes, ...lamps]) expect(Math.abs(w.floor(q.x, q.z, q.y) - q.y), JSON.stringify(q)).toBeLessThan(0.06); });
  it('nobody starts inside a wall', () => { const w = build(); for (const s of spawns) { const b: Body = { x: s.x, y: s.y, z: s.z, vy: 0, r: 0.4, h: 1.7, grounded: true }; w.slide(b, 0.0001, 0); expect(Math.hypot(b.x - s.x, b.z - s.z), s.id).toBeLessThan(0.1); } });
});
