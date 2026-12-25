import { Box3, BoxGeometry, Group, Mesh, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { type Bolt, type BoltId, BOLTS, loose, makeBolt, pose, rebound, steer, THROWS } from '../src/game/bolts';
import { DEFS } from '../src/game/moves';
import { AIMED } from '../src/game/enemy';
import { MATS } from '../src/world/brush';
import { Cover } from '../src/world/cover';
import type { Kind } from '../src/world/kit';

const ids = Object.keys(BOLTS) as BoltId[], throwers = (Object.keys(DEFS) as Kind[]).filter((k) => DEFS[k].moves.some((m) => ['nib', 'fan', 'shots', 'thread', 'pie', 'bubbles', 'letters'].includes(m.special ?? '')));
describe('what they throw', () => {
  it('is their own, and nobody else\'s', () => { expect(throwers.length).toBeGreaterThan(30); for (const k of throwers) expect(THROWS[k], k).toBeTruthy(); const l = throwers.map((k) => THROWS[k]); expect(new Set(l).size).toBe(l.length); });
  it('is big enough to see and small enough to miss', () => { for (const id of ids) for (let i = 0; i < 4; i++) { const m = makeBolt(id); pose(id, m, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 10, t: 0.3 }); const s = new Box3().setFromObject(m, true).getSize(new Vector3()), l = Math.max(s.x, s.y, s.z); expect(l, id).toBeGreaterThan(0.24); expect(l, id).toBeLessThan(1.25); } });
  it('gets there, if you stand still, however it goes about it', () => { for (const id of ids) for (const d of [4, 9, 15]) for (const yaw of [0, 1.1, -2.4]) { const b: Bolt = BOLTS[id], you = { x: Math.sin(yaw) * d, z: Math.cos(yaw) * d }, f = loose(b, { x: 0, y: 1.4, z: 0 }, yaw, -0.4 / d, id === 'bubble' ? 7.5 : 15, d); let best = 9; for (let i = 0; i < 180; i++) { f.t += 1 / 60; if (!steer(b, f, 1 / 60, you, { x: 0, y: 0, z: 0, r: 0.4 })) break; f.x += f.vx / 60; f.y += f.vy / 60; f.z += f.vz / 60; if (f.y > 0 && f.y < 1.9) best = Math.min(best, Math.hypot(f.x - you.x, f.z - you.z)); } expect(best, `${id} from ${d}`).toBeLessThan(0.5); } });
  it('comes back, if it\'s the sort that does', () => { const b: Bolt = BOLTS.baton, f = loose(b, { x: 0, y: 1.4, z: 0 }, 0, 0, 15, 8); let home = false; for (let i = 0; i < 180 && !home; i++) { f.t += 1 / 60; home = !steer(b, f, 1 / 60, { x: 0, z: 8 }, { x: 0, y: 0, z: 0, r: 0.4 }); f.x += f.vx / 60; f.z += f.vz / 60; } expect(home).toBe(true); });
  it('goes back the way it came off a wall, and up off a floor', () => { const f = loose(BOLTS.boing, { x: 0, y: 1, z: 0 }, 0.4, 0, 14, 8); f.vy = -5; const { vx, vz } = f; rebound(f, { x: false, y: false, z: true }); expect(f.vz).toBeCloseTo(-vz); expect(f.vx).toBeCloseTo(vx); rebound(f, { x: false, y: true, z: false }); expect(f.vy).toBeGreaterThan(3); expect(f.left).toBe(1); });
  it('isn\'t thrown by anybody who can\'t see you', () => { for (const s of ['nib', 'fan', 'shots', 'thread', 'wave', 'beam']) expect(AIMED.has(s)).toBe(true); });
});
describe('what stops it', () => {
  const g = new Group(); g.add(new Mesh(new BoxGeometry(2, 3, 0.2).translate(5, 1.5, 10), MATS.wood)); g.add(new Mesh(new BoxGeometry(2, 3, 0.2).translate(5, 1.5, 6), MATS.weed)); const moved = new Mesh(new BoxGeometry(2, 3, 0.2), MATS.wood); moved.position.set(5, 1.5, 14); g.add(moved); const c = new Cover(g); while (!c.work(0, 0));
  it('is anything that\'s been drawn', () => { expect(c.ray(5, 1, 0, 5, 1, 20)).toBeCloseTo(9.9 / 20, 3); expect(c.ray(5, 1, 20, 5, 1, 0)).toBeCloseTo(9.9 / 20, 3); expect(c.ray(3, 1, 8, 7, 1, 12)).toBeCloseTo(0.475, 2); });
  it('isn\'t what\'s next to it, over it, or before it', () => { expect(c.ray(3.9, 1, 0, 3.9, 1, 20)).toBe(1); expect(c.ray(5, 3.2, 0, 5, 3.2, 20)).toBe(1); expect(c.ray(5, 1, 0, 5, 1, 9.8)).toBe(1); expect(c.ray(5, 1, 3, 5, 1, 3)).toBe(1); });
  it('is something that moves, wherever it\'s got to', () => { const h = new Group(), m = new Mesh(new BoxGeometry(2, 3, 0.2), MATS.wood); m.position.set(5, 1.5, 14); h.add(m); const q = new Cover(h); q.tick(1, 5, 5); expect(q.ray(5, 1, 0, 5, 1, 20)).toBeCloseTo(13.9 / 20, 3); m.position.x = 9; h.updateMatrixWorld(true); q.tick(1, 5, 5); expect(q.ray(5, 1, 0, 5, 1, 20)).toBe(1); expect(q.ray(9, 1, 0, 9, 1, 20)).toBeCloseTo(13.9 / 20, 3); m.visible = false; q.tick(1, 5, 5); expect(q.ray(9, 1, 0, 9, 1, 20)).toBe(1); });
  it('doesn\'t bother with what\'s a long way off', () => { const q = new Cover(g); expect(q.work(900, 900)).toBe(true); expect(q.ray(5, 1, 0, 5, 1, 20)).toBe(1); });
});
