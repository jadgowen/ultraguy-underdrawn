// The furniture: it's in the way, it's not in the way of anything that matters, and some of it breaks.
import { Group, Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { box, MATS } from '../src/world/brush';
import { Cover } from '../src/world/cover';
import { chests, gates, items, lamps, pictures, scenery, spawns } from '../src/world/level';
import { zoneAt } from '../src/game/rooms';
import { build } from './ways';

describe('what\'s been drawn', () => {
  it('is in his way, nearly everywhere there is any', () => { expect(scenery.filter((p) => !p.din).length).toBeGreaterThan(220); expect(scenery.filter((p) => p.din).length).toBeGreaterThan(130); expect(new Set(scenery.map((p) => zoneAt((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2))).size).toBeGreaterThan(20); for (const p of scenery) for (const m of p.mats) expect(MATS[m], m).toBeTruthy(); });
  it('isn\'t on top of anything he wants, or anybody', () => { const w = build(...gates.map((g) => g.box.id!)); for (const p of scenery) for (const q of [...items, ...lamps.map((l) => ({ ...l, z: l.z - 2.1 })), ...spawns, ...chests, ...pictures.map((v) => ({ x: v.to[0], y: v.to[1], z: v.to[2] }))]) if (Math.abs(q.y - p.y0) < 2) expect(q.x > p.x0 && q.x < p.x1 && q.z > p.z0 && q.z < p.z1, JSON.stringify([q, p])).toBe(false); for (const i of items) expect(w.room(i.x, i.z, i.y, 0.3) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => w.room(i.x + a, i.z + b, i.y, 0.36)), i.id).toBe(true); });
  it('leaves room to get at a lamp', () => { const w = build(...gates.map((g) => g.box.id!)); for (const l of lamps) expect([[0, -1.2], [1.2, 0], [-1.2, 0], [0, 1.2]].filter(([a, b]) => w.room(l.x + a, l.z + b, l.y, 0.36)).length, l.id).toBeGreaterThan(1); });
  it('comes out in one piece, leaves what\'s round it, and goes back', () => {
    const g = new Group(), geo = box(4.6, 5.4, 0, 1, 4.6, 5.4), wall = box(0, 10, -1, 4, 5.4, 6), m = new Mesh(geo, MATS.wood); g.add(m, new Mesh(wall, MATS.stone)); const c = new Cover(g); while (!c.work(5, 5)); const p = { din: 'wood' as const, mats: ['wood' as const], x0: 4.6, x1: 5.4, z0: 4.6, z1: 5.4, y0: 0, y1: 1, all: [4.5, 5.5, 4.5, 5.5] as [number, number, number, number] }, was = Float32Array.from(geo.attributes.position.array), hit = () => c.ray(5, 0.5, 0, 5, 0.5, 10);
    expect(hit()).toBeCloseTo(0.46, 3); const s = c.scoop(p); /* but not what it was stood on */ expect(s.n.length).toBe(10); expect(hit()).toBeCloseTo(0.54, 3); const a = geo.attributes.position; for (let i = 0; i < a.count; i += 3) if (a.getY(i) + a.getY(i + 1) + a.getY(i + 2) > 0) expect(Math.hypot(a.getX(i) - a.getX(i + 1), a.getY(i) - a.getY(i + 1), a.getZ(i) - a.getZ(i + 1))).toBe(0); c.mend(s); expect(hit()).toBeCloseTo(0.46, 3); expect(Array.from(a.array)).toEqual(Array.from(was));
  });
});
