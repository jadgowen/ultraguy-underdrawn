import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { ARM, clasp, palm } from '../src/rig/clasp';
import { CARRY, HERO } from '../src/rig/anims';
import { FINISH } from '../src/game/finish';
import { ARTS, FLOW, GRIPS, WEAPON_ORDER, WEAPONS } from '../src/game/moves';
import { type Anim, BONES, N, quats, sampleAnim } from '../src/rig/pose';

const two = WEAPON_ORDER.filter((w) => WEAPONS[w].grip === 'two'), f = new Float32Array(N);
const all = (w: (typeof two)[number]): Anim[] => { const F = FLOW[w]; return [...Object.values(WEAPONS[w].moves).map((m) => m.anim), WEAPONS[w].charge, F.roll.anim, F.rise.anim, F.air.anim, F.air2.anim, ...ARTS[w].beats.flatMap((b) => (b.anim ? [b.anim] : [])), CARRY[w], HERO.brace, HERO.shove, HERO.plunge, FINISH[w].anim, HERO.roll]; };
describe('what his hands are doing', () => {
  it('keeps both of them on it, all the way through everything, without going through him or letting go', () => {
    for (const w of two) for (const [n, a] of all(w).entries()) for (let t = 0; t <= a.dur; t += 0.03) {
      const q = BONES.map(() => new Quaternion()), at = WEAPONS[w].haft!; quats(sampleAnim(a, t, f), q); const way = q[3].clone().multiply(q[4]).multiply(q[5]); clasp(q, at, 1);
      const L = palm(1, q[3], q[4], new Vector3()), R = palm(-1, q[6], q[7], new Vector3()), now = q[3].clone().multiply(q[4]).multiply(q[5]), hold = L.clone().add(new Vector3(0, -at, 0).applyQuaternion(now)), tag = `${w} ${n} ${t.toFixed(2)}`;
      expect(now.angleTo(way), tag).toBeLessThan(0.01); expect(R.distanceTo(hold), tag).toBeLessThan(0.06); if (L.y < 0.55) expect(Math.hypot(L.x, L.z), tag).toBeGreaterThan(0.2); for (const x of q) expect(Math.abs(x.length() - 1), tag).toBeLessThan(1e-4);
    }
  });
  it('leaves him alone when he lets go', () => { const q = BONES.map(() => new Quaternion()); quats(sampleAnim(HERO.heal, 0.5, f), q); const was = q.map((x) => x.clone()); clasp(q, -0.2, 0); q.forEach((x, i) => expect(x.angleTo(was[i])).toBeLessThan(1e-6)); expect(ARM.up).toBeGreaterThan(0.2); });
  it('makes you choose: a guard, a gun, or a great deal of cutting', () => {
    expect(GRIPS.two.stam).toBeLessThan(GRIPS.gun.stam); expect(GRIPS.gun.stam).toBeLessThan(GRIPS.pair.stam); expect(GRIPS.two.chip).toBeLessThan(GRIPS.gun.chip); expect(GRIPS.gun.chip).toBeLessThan(GRIPS.pair.chip);
    for (const w of WEAPON_ORDER) { const d = WEAPONS[w]; expect(!!d.twin, w).toBe(d.grip === 'pair'); expect(d.haft !== undefined, w).toBe(d.grip === 'two'); if (d.grip !== 'gun') expect(GRIPS[d.grip].no.length).toBeGreaterThan(5); }
    const rate = (w: (typeof two)[number]): number => { const m = WEAPONS[w].moves; return (m.light1.dmg + m.light2.dmg + m.light3.dmg) / (m.light1.cancel + m.light2.cancel + m.light3.cancel); }, best = Math.max(...WEAPON_ORDER.filter((w) => WEAPONS[w].grip === 'gun').map(rate)); for (const w of WEAPON_ORDER) if (WEAPONS[w].grip === 'pair') expect(rate(w), w).toBeGreaterThan(rate('edge') * 1.12); expect(best).toBeGreaterThan(0);
    expect(WEAPONS.edge.grip).toBe('gun');
  });
});
