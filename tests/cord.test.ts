import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Cord } from '../src/rig/cord';
import { WEAPONS } from '../src/game/moves';

const rig = (): { hand: THREE.Group; c: Cord } => { const hand = new THREE.Group(); hand.position.set(0.4, 1.1, 0); return { hand, c: new Cord(hand, new THREE.Group(), 1.16, 2.9, 0.013, 0.2) }; }, V = new THREE.Vector3(), F = new THREE.Vector3(0, 0, 1), who = { x: 0, y: 0, z: 0, r: 0.3, h: 1.7 };
describe('a telephone cord', () => {
  it('hangs', () => { const { hand, c } = rig(); hand.rotation.x = -1.2; for (let i = 0; i < 240; i++) c.update(1 / 60, 0, 0, who); c.at(1, V); expect(Math.hypot(V.x - 0.4, V.z)).toBeLessThan(0.5); expect(V.y).toBeLessThan(0.4); });
  it('goes out straight when it\'s swung, and comes down again after', () => { const { c } = rig(); for (let i = 0; i < 60; i++) c.update(1 / 60, 0, 0, who); for (let i = 0; i < 14; i++) c.update(1 / 60, 1, 0, who, F); expect(c.at(1, V).z).toBeGreaterThan(2.4); expect(V.y).toBeGreaterThan(0.6); for (let i = 0; i < 90; i++) c.update(1 / 60, 0, 0, who); expect(c.at(1, V).z).toBeLessThan(1.3); expect(V.y).toBeLessThan(0.4); });
  it('puts up with anything', () => { const { hand, c } = rig(); let far = 0; for (let i = 0; i < 1500; i++) { hand.position.set(Math.sin(i * 0.21) * 3, 1 + Math.sin(i * 0.37), Math.cos(i * 0.17) * 3); hand.rotation.set(i * 0.4, i * 0.3, i * 0.7); if (i % 400 === 399) hand.position.x += 90; c.update([1 / 60, 1 / 240, 0.05, 0, 0.7][i % 5], i % 40 < 14 ? 1 : 0, 0, who, i % 3 ? undefined : F); c.at(1, V); expect(Number.isFinite(V.x + V.y + V.z)).toBe(true); far = Math.max(far, V.distanceTo(hand.position)); expect(V.y).toBeGreaterThan(-0.4); } expect(far).toBeLessThan(6); expect([...(c.geo.attributes.position.array as Float32Array)].every(Number.isFinite)).toBe(true); });
  it('goes further than most', () => { const l = Object.entries(WEAPONS).map(([k, w]) => [k, w.moves.light1.reach] as const).sort((a, b) => b[1] - a[1]); expect(l.slice(0, 2).map((q) => q[0])).toContain('phone'); });
});
