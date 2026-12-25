// What's left lying about: stood on the floor, with things in it that exist, and never in anybody's way.
import { describe, expect, it } from 'vitest';
import { chests, items, junk, lamps, pictures, spawns } from '../src/world/level';
import { zoneAt } from '../src/game/rooms';
import { DEFS } from '../src/game/moves';
import { build } from './ways';

describe('things to break and things to open', () => {
  const w = build();
  it('are stood on the floor', () => { for (const q of [...junk, ...chests]) for (const [x, z] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) expect(Math.abs(w.floor(q.x + x, q.z + z, q.y) - q.y), JSON.stringify(q)).toBeLessThan(/* the middle of it's on the ground; the edges can be on a hill, up to about one in one and a half */ x || z ? 0.2 : 0.02); });
  it('have something in them that there is, and only the once', () => { const l = [...chests.map((c) => c.id), ...junk.flatMap((j) => (j.item ? [j.item] : []))]; expect(new Set(l).size).toBe(l.length); for (const id of l) expect(items.some((i) => i.id === id), id).toBe(true); for (const j of junk) if (j.item) { const i = items.find((q) => q.id === j.item)!; expect(Math.hypot(i.x - j.x, i.z - j.z), j.item).toBeLessThan(0.02); expect(['trinket', 'weapon', 'flask', 'corner', 'shard']).not.toContain(i.kind); } });
  it('are nearly everywhere', () => { expect(chests.length).toBeGreaterThan(40); expect(junk.length).toBeGreaterThan(600); expect(new Set(junk.map((j) => zoneAt(j.x, j.z))).size).toBeGreaterThan(28); });
  it('are not stood on a lamp, or where a picture puts you down, or where a boss is', () => { for (const j of junk) { for (const l of lamps) if (Math.abs(l.y - j.y) < 3) expect(Math.hypot(l.x - j.x, l.z - j.z), `${l.id} ${j.x},${j.z}`).toBeGreaterThan(1.5); for (const p of pictures) if (Math.abs(p.to[1] - j.y) < 3) expect(Math.hypot(p.to[0] - j.x, p.to[2] - j.z), p.id).toBeGreaterThan(1.2); for (const s of spawns) if (DEFS[s.k].boss && Math.abs(s.y - j.y) < 3) expect(Math.hypot(s.x - j.x, s.z - j.z), s.k).toBeGreaterThan(9); } });
  it('leave room to get at a chest from the front', () => { for (const c of chests) { const a = (c.yaw * Math.PI) / 180, b = { x: c.x + Math.sin(a) * 1.05, y: c.y, z: c.z + Math.cos(a) * 1.05, vy: 0, r: 0.36, h: 1.7, grounded: true }, x = b.x, z = b.z; w.slide(b, 0.0001, 0); expect(Math.hypot(b.x - x, b.z - z), c.id).toBeLessThan(0.05); expect(Math.abs(w.floor(x, z, c.y) - c.y), c.id).toBeLessThan(0.35); } });
});
