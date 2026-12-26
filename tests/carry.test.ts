// What he's carrying doesn't go in the floor, however fast he's going.
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { palm } from '../src/rig/clasp';
import { CARRY, HERO } from '../src/rig/anims';
import { HIP_Y, N, BONES, quats, sampleAnim } from '../src/rig/pose';

/** How far it is from his palm to the end of it. */
const LONG = { edge: 1.4, scalpel: 0.86, compass: 1.95, rule: 1.75, brush: 1.95, pencil: 1.5, brolly: 1.6, mallet: 1.5, baton: 1.3, mace: 1.6, bang: 1.4, obelus: 1.5 } as const;
describe('how he carries them', () => {
  it('keeps the ends of them off the floor', () => {
    const f = new Float32Array(N), q = BONES.map(() => new Quaternion());
    for (const [w, l] of Object.entries(LONG) as [keyof typeof LONG, number][]) for (let t = 0; t < CARRY[w].dur; t += 0.1) {
      quats(sampleAnim(CARRY[w], t, f), q); const trunk = q[0].clone().multiply(q[1]), hand = palm(1, q[3], q[4], new Vector3()).applyQuaternion(trunk), way = new Vector3(0, -1, 0).applyQuaternion(trunk.clone().multiply(q[3]).multiply(q[4]).multiply(q[5]));
      expect(HIP_Y + 0.1 + hand.y + way.y * l, `${w} ${t.toFixed(1)}`).toBeGreaterThan(0.12); if (['compass', 'rule', 'brush', 'brolly', 'mallet'].includes(w)) { expect(way.y, w).toBeGreaterThan(0.12); expect(way.z, `${w} goes back over his shoulder`).toBeLessThan(-0.2); }
    }
  });
  it('leaves that arm alone while he looks about', () => { for (const a of [HERO.about, HERO.loosen, HERO.part]) expect(a.still).toBe(true); expect(HERO.heft.still).toBeFalsy(); });
});
