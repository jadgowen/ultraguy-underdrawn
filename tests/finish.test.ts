import { describe, expect, it } from 'vitest';
import { FINISH, windup } from '../src/game/finish';
import { holdAt, WEAPON_ORDER, WEAPONS } from '../src/game/moves';
import { N, sampleAnim } from '../src/rig/pose';

describe('how each of them ends it', () => {
  it('has a different one for everything he can pick up', () => {
    expect(new Set(WEAPON_ORDER.map((w) => FINISH[w].anim)).size).toBe(WEAPON_ORDER.length); expect(Object.keys(FINISH).sort()).toEqual(Object.keys(WEAPONS).sort());
  });
  it('lands at least twice, in order, with time to get his balance back, and shows everything it meant to', () => {
    for (const w of WEAPON_ORDER) { const { hits, cues, anim } = FINISH[w], z = hits[hits.length - 1]; expect(hits.length, w).toBeGreaterThan(1); for (const l of [hits, cues.map((c) => c.t), anim.keys.map((k) => k.t)]) for (let i = 1; i < l.length; i++) expect(l[i], w).toBeGreaterThanOrEqual(l[i - 1]); expect(anim.dur - z, w).toBeGreaterThan(0.25); expect(anim.dur, w).toBeLessThan(2); expect(cues[cues.length - 1].t, w).toBeLessThan(anim.dur - 0.05); }
  });
  it('can be felt coming, and in the right order', () => {
    for (const w of WEAPON_ORDER) { const F = FINISH[w], z = F.hits[F.hits.length - 1]; expect(windup(F), w).toBeGreaterThan(0.15); for (const [i, b] of (F.feel ?? []).entries()) { expect(b[0], w).toBeLessThan(z); if (i) expect(b[0], w).toBeGreaterThanOrEqual(F.feel![i - 1][0]); for (const v of [b[1], b[2]]) { expect(v, w).toBeGreaterThanOrEqual(0); expect(v, w).toBeLessThanOrEqual(1); } } }
  });
  it('knows a tap from a hold, with anything', () => { for (const w of WEAPON_ORDER) { const m = WEAPONS[w].moves.light1; expect(holdAt(m), w).toBeGreaterThan(0.16); expect(holdAt(m), w).toBeLessThan(m.on[1] + 0.02); } });
  it('never whips a limb round between two drawings', () => {
    const a = new Float32Array(N), b = new Float32Array(N); for (const w of WEAPON_ORDER) { const { anim } = FINISH[w]; for (let t = 0; t < anim.dur - 0.07; t += 1 / 60) { sampleAnim(anim, t, a); sampleAnim(anim, t + 1 / 60, b); for (let i = 0; i < 39; i++) expect(Math.abs(b[i] - a[i]), `${w} ${t.toFixed(2)} ${i}`).toBeLessThan(125); } }
  });
});
