// Poses are written the way you'd describe them ("arm up 160, out 20; elbow bent 60") and turned into rotations that
// any humanoid here can wear: UltraGuy's own model, the drafts, the bosses. Pure maths, so tests can run it.
import { Quaternion, Vector3 } from 'three';

export const BONES = ['hips', 'spine', 'head', 'upperArmL', 'foreArmL', 'handL', 'upperArmR', 'foreArmR', 'handR', 'thighL', 'shinL', 'thighR', 'shinR'] as const;
export type Bone = (typeof BONES)[number];
export const PARENT: Record<Bone, Bone | null> = { hips: null, spine: 'hips', head: 'spine', upperArmL: 'spine', foreArmL: 'upperArmL', handL: 'foreArmL', upperArmR: 'spine', foreArmR: 'upperArmR', handR: 'foreArmR', thighL: 'hips', shinL: 'thighL', thighR: 'hips', shinR: 'thighR' };
export type V3 = readonly [number, number, number];

/** Degrees. Trunk joints: [lean forward, twist to his left, tip]. Arms, elbows, hands: [raise forward, out to the side,
 *  turn about its own length]. Legs: [forward, out, turn]; knees: how bent. `y`: lifts the body, metres. `roll`: the
 *  whole body head over heels. */
export interface Pose {
  hips?: V3; spine?: V3; head?: V3;
  armL?: V3; elbL?: V3; hndL?: V3; armR?: V3; elbR?: V3; hndR?: V3;
  legL?: V3; kneeL?: number; legR?: V3; kneeR?: number;
  y?: number; roll?: number;
}
const D = Math.PI / 180;
export const N = 41; // 13 joints x 3, then y, roll
const SLOT: Record<keyof Omit<Pose, 'y' | 'roll' | 'kneeL' | 'kneeR'>, number> = { hips: 0, spine: 3, head: 6, armL: 9, elbL: 12, hndL: 15, armR: 18, elbR: 21, hndR: 24, legL: 27, legR: 33 };
export type Flat = Float32Array;

/** A pose over another: what it doesn't mention stays as it was. */
export function flat(p: Pose, base?: Flat): Flat {
  const f = base ? base.slice() : new Float32Array(N);
  for (const k in SLOT) { const v = p[k as keyof typeof SLOT]; if (v) f.set(v, SLOT[k as keyof typeof SLOT]); }
  if (p.kneeL !== undefined) f[30] = p.kneeL;
  if (p.kneeR !== undefined) f[36] = p.kneeR;
  if (p.y !== undefined) f[39] = p.y;
  if (p.roll !== undefined) f[40] = p.roll;
  return f;
}
export const mixFlat = (a: Flat, b: Flat, k: number, out: Flat): Flat => { for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * k; return out; };

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), t = new Quaternion();
const limb = (q: Quaternion, a: number, s: number, w: number, side: number): Quaternion => q.setFromAxisAngle(Y, s * side * D).multiply(t.setFromAxisAngle(X, -a * D)).multiply(t.setFromAxisAngle(Y, w * side * D));

/** The rotation of each bone against its parent, all bones' frames lined up when he stands straight. */
export function quats(f: Flat, out: Quaternion[]): void {
  for (let i = 0; i < 3; i++) out[i].setFromAxisAngle(Y, f[i * 3 + 1] * D).multiply(t.setFromAxisAngle(X, f[i * 3] * D)).multiply(t.setFromAxisAngle(Z, f[i * 3 + 2] * D));
  for (let i = 3; i < 9; i++) limb(out[i], f[i * 3], f[i * 3 + 1], f[i * 3 + 2], i < 6 ? 1 : -1);
  for (const [i, s] of [[9, 1], [11, -1]] as const) {
    out[i].setFromAxisAngle(Z, f[i * 3 + 1] * s * D).multiply(t.setFromAxisAngle(X, -f[i * 3] * D)).multiply(t.setFromAxisAngle(Y, f[i * 3 + 2] * s * D));
    out[i + 1].setFromAxisAngle(X, f[(i + 1) * 3] * D);
  }
}

export const HIP_Y = 0.95;
const v = new Vector3(), k = new Vector3(), qa = new Quaternion();
/** How high the hips sit for the lower foot to be on the ground. */
export function standY(q: Quaternion[]): number {
  let low = 0;
  for (const [i, s] of [[9, 1], [11, -1]] as const) {
    k.set(0, -0.5, 0).applyQuaternion(q[i + 1]); v.set(0, -0.42, 0).add(k).applyQuaternion(q[i]).add(k.set(0.115 * s, -0.03, 0)).applyQuaternion(qa.copy(q[0]));
    low = Math.min(low, v.y);
  }
  return -low;
}

export type Ease = 'lin' | 'in' | 'out' | 'io' | 'snap';
const EASE: Record<Ease, (x: number) => number> = { lin: (x) => x, in: (x) => x * x, out: (x) => 1 - (1 - x) ** 2, io: (x) => x * x * (3 - 2 * x), snap: (x) => 1 - (1 - x) ** 4 };
export interface Key { t: number; p: Pose; e?: Ease }
export interface Anim { dur: number; keys: { t: number; f: Flat; e: Ease }[]; upper?: boolean; loop?: boolean; /** The arm with the weapon in it stays how it was. */ still?: boolean }
/** Builds an animation: every key only says what changed since the one before. */
export function anim(base: Pose, dur: number, keys: Key[], o: { upper?: boolean; loop?: boolean; still?: boolean } = {}): Anim {
  let f = flat(base); const out = [];
  for (const key of keys) { f = flat(key.p, f); out.push({ t: key.t, f, e: key.e ?? 'io' }); }
  return { dur, keys: out, ...o };
}
export function sampleAnim(a: Anim, time: number, out: Flat): Flat {
  if (a.loop) time %= a.dur;
  const ks = a.keys; let i = 0; while (i < ks.length - 1 && ks[i + 1].t <= time) i++;
  const A = ks[i], B = ks[Math.min(i + 1, ks.length - 1)];
  if (A === B || time <= A.t) { out.set(A.f); return out; }
  return mixFlat(A.f, B.f, EASE[B.e](Math.min(1, (time - A.t) / (B.t - A.t))), out);
}

/** Which part of him goes first: from the hips, up, and out along the arm. [first slot, one past the last, seconds ahead] */
const CHAIN: [number, number, number][] = [[0, 3, 0.024], [3, 6, 0.01], [6, 9, 0.016], [9, 12, -0.004], [12, 15, -0.016], [15, 18, -0.032], [18, 21, -0.004], [21, 24, -0.016], [24, 27, -0.032], [27, 39, 0.018], [39, 41, 0]];
/** The same, but he isn't a plank: every joint gets there in its own time. */
export function sampleLoose(a: Anim, time: number, out: Flat): Flat {
  const ks = a.keys, z = ks.length - 1, k = Math.min(1, a.dur / 0.75);
  for (const [from, to, lead] of CHAIN) { let t = Math.max(0, time + lead * k); if (a.loop) t %= a.dur; let i = 0; while (i < z && ks[i + 1].t <= t) i++; const A = ks[i], B = ks[Math.min(i + 1, z)], e = A === B || t <= A.t ? 0 : EASE[B.e](Math.min(1, (t - A.t) / (B.t - A.t))); for (let j = from; j < to; j++) out[j] = A.f[j] + (B.f[j] - A.f[j]) * e; }
  return out;
}
