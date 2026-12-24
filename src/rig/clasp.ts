// Both hands on it. Every swing's written for one arm; this brings what he's holding in to where the other hand can get to
// it, and bends both arms to suit. Pure maths, in the frame of his chest, so tests can run it.
import { Quaternion, Vector3 } from 'three';

/** Shoulders (out from the middle, and up), upper arm, forearm to the palm. */
export const ARM = { x: 0.29, y: 0.37, up: 0.291, fore: 0.3 } as const;
const MAX = (ARM.up + ARM.fore) * 0.985, MIN = 0.17, CHEST = 0.27;
const s0 = new Vector3(ARM.x, ARM.y, 0), s1 = new Vector3(-ARM.x, ARM.y, 0);
const H = new Vector3(), T = new Vector3(), A = new Vector3(), D = new Vector3(), E = new Vector3(), P = new Vector3(), X = new Vector3(), Y = new Vector3(), Z = new Vector3();
const Q = new Quaternion(), q = new Quaternion(), r = new Quaternion();
const RX = new Vector3(1, 0, 0);

/** Upper arm and elbow, for a palm to be at `to`; `pole` is where the elbow would sooner be. */
function bend(sh: Vector3, to: Vector3, pole: Vector3, upper: Quaternion, fore: Quaternion): void {
  D.copy(to).sub(sh); const d = Math.max(MIN, Math.min(MAX, D.length())); D.normalize();
  const c = (ARM.up ** 2 + d * d - ARM.fore ** 2) / (2 * ARM.up * d), s = Math.sqrt(Math.max(0, 1 - c * c));
  P.copy(pole).addScaledVector(D, -pole.dot(D)); if (P.lengthSq() < 1e-6) P.set(0, -1, 0).addScaledVector(D, D.y); P.normalize();
  E.copy(D).multiplyScalar(c).addScaledVector(P, s); // which way the upper arm goes
  Y.copy(E).negate(); Z.copy(D).multiplyScalar(d).addScaledVector(E, -ARM.up).normalize(); const k = Math.max(-1, Math.min(1, Z.dot(E)));
  Z.addScaledVector(E, -k); if (Z.lengthSq() < 1e-6) Z.copy(P).negate(); Z.normalize(); X.crossVectors(Y, Z);
  const m = [X.x, Y.x, Z.x, X.y, Y.y, Z.y, X.z, Y.z, Z.z]; fromBasis(m, upper); fore.setFromAxisAngle(RX, -Math.acos(k));
}
function fromBasis(m: number[], out: Quaternion): void {
  const [a, b, c, d, e, f, g, h, i] = m, t = a + e + i;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); out.set((h - f) * s, (c - g) * s, (d - b) * s, 0.25 / s); }
  else if (a > e && a > i) { const s = 2 * Math.sqrt(1 + a - e - i); out.set(0.25 * s, (b + d) / s, (c + g) / s, (h - f) / s); }
  else if (e > i) { const s = 2 * Math.sqrt(1 + e - a - i); out.set((b + d) / s, 0.25 * s, (f + h) / s, (c - g) / s); }
  else { const s = 2 * Math.sqrt(1 + i - a - e); out.set((c + g) / s, (f + h) / s, 0.25 * s, (d - b) / s); }
  out.normalize();
}
/** Where a palm is, against his chest. */
export function palm(side: 1 | -1, upper: Quaternion, fore: Quaternion, out: Vector3): Vector3 { return out.set(0, -ARM.fore, 0).applyQuaternion(fore).add(D.set(0, -ARM.up, 0)).applyQuaternion(upper).add(D.set(ARM.x * side, ARM.y, 0)); }

/** `p`: his pose, bone by bone (3, 4, 5 the arm that holds it; 6, 7, 8 the other). `at`: how far along it the other hand
 *  goes, towards the business end. `w`: how much he means it. */
export function clasp(p: Quaternion[], at: number, w: number): void {
  if (w < 0.01) return; palm(1, p[3], p[4], H); Q.copy(p[3]).multiply(p[4]).multiply(p[5]); A.set(0, -1, 0).applyQuaternion(Q);
  const pull = (sh: Vector3, k: number): void => { D.copy(H).addScaledVector(A, k).sub(sh); const l = D.length(); if (l > MAX) H.addScaledVector(D, (MAX - l) / l); };
  for (let i = 0; i < 14; i++) {
    // not through his own ribs: round the front of them
    for (const k of [0, at]) { T.copy(H).addScaledVector(A, k); if (T.y < 0.62) { const l = Math.hypot(T.x, T.z); if (l < CHEST || T.z < 0.1) { const z = Math.sqrt(Math.max(0.01, CHEST * CHEST - Math.min(CHEST, Math.abs(T.x)) ** 2)); H.z += Math.max(0, Math.max(0.12, z) - T.z) * 0.7; } } }
    pull(s1, at); pull(s0, 0);
  }
  X.set(0, -ARM.up, 0).applyQuaternion(p[3]).add(E.set(0, -0.12, 0)); const pm = X.clone(), a3 = p[3].clone(), a4 = p[4].clone(), a6 = p[6].clone(), a7 = p[7].clone();
  bend(s0, H, pm, p[3], p[4]); p[3].slerpQuaternions(a3, r.copy(p[3]), w); p[4].slerpQuaternions(a4, r.copy(p[4]), w);
  p[5].copy(q.copy(p[3]).multiply(p[4]).invert()).multiply(Q); // whatever his arms do, it still points where it pointed
  palm(1, p[3], p[4], H); T.copy(H).addScaledVector(A, at); bend(s1, T, P.set(-0.35, -1, -0.1).clone(), p[6], p[7]); p[6].slerpQuaternions(a6, r.copy(p[6]), w); p[7].slerpQuaternions(a7, r.copy(p[7]), w);
}
