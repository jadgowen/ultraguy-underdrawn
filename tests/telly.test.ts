import { describe, expect, it } from 'vitest';
import { FRONTAL, MOON } from '../src/game/telly';
import { channelAt, CHAN, flats, inTelly, items, lamps, LISTINGS, MAPP, notes, PROGRAMME, sets, spawns } from '../src/world/level';
import { build, walk } from './ways';

describe('the Television', () => {
  it('can be walked, from the front of the set to the map', () => { expect(walk(build('fog22'), { x: 0, y: 3, z: 4300.4 }, [[0, 4332, 3], [0, 4354, 3], [0, 4414, 3], [0, 4442, 3], [0, 4464, 6], [0, 4474, 6]]).stuck).toBeNull(); });
  it('puts everything on, in turn, and round again', () => { const seen = new Set<string>(); for (let t = 0; t < PROGRAMME * 8; t += 1) seen.add(channelAt(t).k); expect([...seen].sort()).toEqual(['card', 'film', 'moon', 'snow']); expect(new Set(LISTINGS.map((l) => l.k)).size).toBe(4); });
  it('lets you jump over the weather, wherever you are in it', () => { const v = 7.6, up = (24 / 2), t = [(v - Math.sqrt(v * v - 4 * up * FRONTAL.high)) / (2 * up), (v + Math.sqrt(v * v - 4 * up * FRONTAL.high)) / (2 * up)]; expect((t[1] - t[0]) * FRONTAL.v).toBeGreaterThan(0.9 * 3); expect(FRONTAL.wait).toBeGreaterThan(0.7); });
  it('brings you down again on the moon, in the end', () => { expect(MOON).toBeLessThan(0.8); expect(MOON).toBeGreaterThan(0.4); });
  it('leaves room round the scenery', () => { for (const q of [...spawns, ...items, ...notes, ...lamps]) if (inTelly(q)) { for (const f of flats) expect(q.x > f.x0 - 0.35 && q.x < f.x1 + 0.35 && q.z > f.z0 - 0.35 && q.z < f.z1 + 0.35 && q.y < 3 + f.h - 0.1, JSON.stringify(q)).toBe(false); for (const [x, z, w] of sets) expect(Math.hypot(q.x - x, q.z - z) < w * 0.7 && q.y < 3.5, JSON.stringify(q)).toBe(false); } expect(CHAN.z1).toBeLessThan(MAPP.z - MAPP.d); });
});
