// The people out of Dead Letters: who carried them, what cancelled them, and the one who read them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, type InkMat, inkMat } from '../render/ink';
import type { Humanoid } from './humanoid';
import type { Bone } from './pose';
import type { Pose, Weapon } from './bodies';

type G = THREE.BufferGeometry;
type Put = (h: Humanoid, b: Bone, mat: InkMat, ...gs: G[]) => void; type Arm = (h: Humanoid, side: 'L' | 'R', parts: [InkMat, G[]][], base: number, tip: number, edge: InkMat) => Weapon;
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): G => ni(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
const ell = (rx: number, ry: number, rz: number, x = 0, y = 0, z = 0): G => ni(new THREE.SphereGeometry(1, 14, 10).scale(rx, ry, rz).translate(x, y, z)), cyl = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 14): G => ni(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z));
const dbl = (k: string, e?: string, glow = 0) => inkMat({ color: k, side: THREE.DoubleSide, emissive: e, glow });
/** Letters, stuck in something, every which way. */
const sheaf = (n: number, w: number, y: number, z: number, k = 1): G[] => Array.from({ length: n }, (_, i) => box(0.15 * k, 0.11 * k, 0.012).rotateZ(Math.sin(i * 2.7) * 0.7).rotateX(-0.25 + Math.sin(i * 1.9) * 0.3).translate(((i + 0.5) / n - 0.5) * w, y + Math.sin(i * 4.1) * 0.03, z + Math.cos(i * 3.3) * 0.03));
/** A rubber stamp the size of a table: handle, block, brass collar, and the business end. */
const stampParts = (k: number): { wood: G[]; brass: G[]; rubber: G[]; raised: G[] } => ({ wood: [cyl(0.032 * k, 0.038 * k, 1.05 * k, 0, -0.36 * k), ell(0.075 * k, 0.09 * k, 0.075 * k, 0, 0.2 * k), cyl(0.09 * k, 0.17 * k, 0.17 * k, 0, -0.86 * k), box(0.5 * k, 0.16 * k, 0.34 * k, 0, -1.02 * k)], brass: [cyl(0.056 * k, 0.056 * k, 0.08 * k, 0, -0.74 * k), box(0.52 * k, 0.03 * k, 0.36 * k, 0, -0.95 * k)], rubber: [box(0.47 * k, 0.07 * k, 0.31 * k, 0, -1.13 * k)], raised: [box(0.4 * k, 0.03 * k, 0.035 * k, 0, -1.175 * k, 0.11 * k), box(0.4 * k, 0.03 * k, 0.035 * k, 0, -1.175 * k, -0.11 * k), box(0.3 * k, 0.03 * k, 0.09 * k, 0, -1.175 * k, 0)] });
/** The one you get to keep. */
export function mallet(h: Humanoid, side: 'L' | 'R', arm: Arm, k: number, edge: InkMat, wood = inkMat({ color: '#9a5a30' })): Weapon { const p = stampParts(k); return arm(h, side, [[wood, p.wood], [inkMat({ color: '#c79a3c' }), p.brass], [inkMat({ color: '#3a2430' }), p.rubber], [edge, p.raised]], 0.8 * k, 1.2 * k, edge); }
const cap = (r: number, y: number): G[] => [cyl(r * 1.24, r, r * 0.42, 0, y, 0, 18), cyl(r * 1.02, r * 1.02, r * 0.3, 0, y - r * 0.3, 0, 18), ni(new THREE.CylinderGeometry(r * 1.42, r * 1.42, 0.02, 16, 1, false, -1, 2).translate(0, y - r * 0.42, r * 0.12))];

/** RETURN TO SENDER: a pillar box who got up to see where they were all going. */
export function postmaster(h: Humanoid, put: Put, arm: Arm): { weapon: Weapon } {
  const red = dbl('#b52a22', '#5a0a06', 0.12), dark = dbl('#1b1622'), navy = dbl('#2b3454'), brass = dbl('#c99a3a', '#7a4a10', 0.2), cream = dbl('#eee4cc'), eye = dbl('#5a0a06', '#ff3a1c', 2.2), kraft = dbl('#b98d5c'); eye.name = 'glow'; h.bones.head.position.y = 0.66;
  // the box
  put(h, 'spine', red, cyl(0.29, 0.29, 0.74, 0, 0.3, 0, 26), cyl(0.33, 0.35, 0.1, 0, -0.08, 0, 26), cyl(0.32, 0.32, 0.05, 0, 0.62, 0, 26)); put(h, 'spine', cream, box(0.26, 0.2, 0.03, 0, 0.3, 0.285)); put(h, 'spine', dark, ...[0.35, 0.31, 0.27].map((y) => box(0.2, 0.014, 0.035, 0, y, 0.287)), box(0.02, 0.5, 0.02, 0.2, 0.28, 0.215)); put(h, 'spine', brass, ell(0.025, 0.035, 0.02, 0.16, 0.24, 0.25), ni(new THREE.TorusGeometry(0.295, 0.016, 6, 30).rotateX(Math.PI / 2).translate(0, 0.52, 0)), ni(new THREE.TorusGeometry(0.295, 0.016, 6, 30).rotateX(Math.PI / 2).translate(0, 0.05, 0)));
  // the lid of it, the slot, what's looking out of the slot, and what he hasn't been able to get in
  put(h, 'head', red, cyl(0.31, 0.31, 0.2, 0, 0.06, 0, 26), ni(new THREE.SphereGeometry(0.33, 26, 10, 0, 6.2832, 0, 1.5708).scale(1, 0.62, 1).translate(0, 0.16, 0)), box(0.44, 0.045, 0.1, 0, 0.17, 0.285)); put(h, 'head', dark, box(0.4, 0.1, 0.06, 0, 0.09, 0.285)); put(h, 'head', eye, ell(0.042, 0.026, 0.02, -0.1, 0.095, 0.318), ell(0.042, 0.026, 0.02, 0.1, 0.095, 0.318)); put(h, 'head', cream, ...sheaf(7, 0.42, 0.0, 0.33, 1.1)); put(h, 'head', navy, ...cap(0.23, 0.46)); put(h, 'head', brass, ell(0.05, 0.06, 0.025, 0, 0.43, 0.235), ni(new THREE.TorusGeometry(0.236, 0.012, 5, 24).rotateX(Math.PI / 2).translate(0, 0.36, 0)));
  // a coat, and a bag he's never once got to the bottom of
  const sk = new THREE.CylinderGeometry(0.27, 0.46, 0.62, 20, 3, true, 0.35, 5.58); put(h, 'hips', navy, ni(sk.translate(0, -0.22, 0)), ell(0.2, 0.14, 0.17)); put(h, 'spine', kraft, ni(new THREE.TorusGeometry(0.35, 0.028, 4, 26).scale(1, 1.25, 1).rotateY(0.1).rotateZ(-0.75).translate(0, 0.26, 0)), box(0.42, 0.36, 0.2, 0.32, -0.14, -0.16).rotateZ(-0.08)); put(h, 'spine', cream, ...sheaf(9, 0.4, 0.1, -0.16, 1.3).map((g) => g.translate(0.31, 0, 0)));
  for (const s of ['L', 'R'] as const) { h.bones[`upperArm${s}`].position.x = s === 'L' ? 0.37 : -0.37; put(h, `upperArm${s}`, navy, ell(0.13, 0.12, 0.13), cyl(0.1, 0.085, 0.28, 0, -0.15)); put(h, `foreArm${s}`, navy, ell(0.084, 0.084, 0.084), cyl(0.08, 0.1, 0.24, 0, -0.13)); put(h, `foreArm${s}`, brass, cyl(0.105, 0.105, 0.03, 0, -0.24)); put(h, `foreArm${s}`, cream, ell(0.065, 0.085, 0.065, 0, -0.32)); put(h, `thigh${s}`, dark, cyl(0.1, 0.08, 0.4, 0, -0.21)); put(h, `shin${s}`, dark, cyl(0.08, 0.09, 0.38, 0, -0.21), ell(0.09, 0.07, 0.19, 0, -0.45, 0.07)); }
  const e = dbl('#d8402c', '#ff3a1c', 0.7); return { weapon: mallet(h, 'R', arm, 1.42, e) };
}

/** A POSTIE: still going round. There aren't any doors. */
export function postie(h: Humanoid, put: Put, arm: Arm): { weapon: Weapon } {
  const navy = dbl('#39466c'), dark = dbl('#1f1c2a'), red = dbl('#a83228'), cream = dbl('#ece2ca'), brass = dbl('#c99a3a'), kraft = dbl('#a87a4c'), eye = dbl('#5a0a06', '#ff3a1c', 1.6);
  put(h, 'hips', navy, ell(0.13, 0.11, 0.11), ni(new THREE.CylinderGeometry(0.15, 0.27, 0.36, 16, 1, true).translate(0, -0.12, 0))); put(h, 'spine', navy, ell(0.13, 0.14, 0.1, 0, 0.07), ell(0.19, 0.2, 0.125, 0, 0.3)); put(h, 'spine', red, box(0.03, 0.36, 0.02, 0, 0.24, 0.125)); put(h, 'spine', brass, ...[0.12, 0.24, 0.36].map((y) => ell(0.016, 0.016, 0.012, 0.05, y, 0.125)));
  // an envelope, where you'd look for a face; it's been opened
  put(h, 'head', cream, box(0.36, 0.25, 0.05, 0, 0.17, 0), ni(new THREE.ConeGeometry(0.2, 0.15, 4, 1).rotateY(Math.PI / 4).scale(1.25, 1, 0.16).translate(0, 0.36, -0.015))); put(h, 'head', dark, box(0.21, 0.012, 0.055, -0.075, 0.12, 0).rotateZ(0), box(0.17, 0.012, 0.055, -0.095, 0.085, 0)); put(h, 'head', red, box(0.075, 0.09, 0.056, 0.115, 0.235, 0)); put(h, 'head', eye, ell(0.02, 0.026, 0.015, -0.1, 0.2, 0.03), ell(0.02, 0.026, 0.015, 0.0, 0.2, 0.03)); put(h, 'head', navy, ...cap(0.15, 0.42).map((g) => g.translate(0, 0, -0.01))); put(h, 'head', brass, ell(0.03, 0.036, 0.015, 0, 0.42, 0.18));
  put(h, 'spine', kraft, ni(new THREE.TorusGeometry(0.25, 0.018, 4, 22).scale(1, 1.35, 0.8).rotateZ(-0.7).translate(0, 0.24, 0)), box(0.3, 0.27, 0.15, 0.24, -0.08, -0.05)); put(h, 'spine', cream, ...sheaf(6, 0.27, 0.09, -0.05).map((g) => g.translate(0.24, 0, 0)));
  for (const s of ['L', 'R'] as const) { put(h, `upperArm${s}`, navy, ell(0.066, 0.066, 0.066), cyl(0.058, 0.05, 0.28, 0, -0.15)); put(h, `foreArm${s}`, navy, ell(0.05, 0.05, 0.05), cyl(0.05, 0.056, 0.2, 0, -0.11)); put(h, `foreArm${s}`, cream, ell(0.034, 0.06, 0.04, 0, -0.29)); put(h, `thigh${s}`, dark, cyl(0.072, 0.056, 0.4, 0, -0.21)); put(h, `shin${s}`, dark, cyl(0.055, 0.05, 0.38, 0, -0.21), ell(0.054, 0.045, 0.13, 0, -0.45, 0.06)); }
  const e = dbl('#e8dcb8', '#ffd890', 0.2), bl = new THREE.Shape(); bl.moveTo(-0.045, -0.18); bl.quadraticCurveTo(-0.06, -0.7, 0, -1.02); bl.quadraticCurveTo(0.05, -0.7, 0.045, -0.18); bl.closePath();
  return { weapon: arm(h, 'R', [[brass, [ni(new THREE.ExtrudeGeometry(bl, { depth: 0.018, bevelEnabled: false }).translate(0, 0, -0.009)), box(0.16, 0.035, 0.05, 0, -0.17, 0)]], [red, [cyl(0.024, 0.028, 0.22, 0, -0.04)]], [e, [box(0.012, 0.6, 0.026, 0.044, -0.5, 0)]]], 0.2, 1.02, e) };
}

/** A STAMP: up, and down. It says the same thing about everybody. */
export function makeStamp(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const root = new THREE.Group(), b = new THREE.Group(), mat = inkMat({ color: '#a5653a' }), brass = inkMat({ color: '#c79a3c' }), rub = inkMat({ color: '#3a2430' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.5 }), add = (m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; b.add(x); }; root.add(b);
  add(mat, ell(0.27, 0.3, 0.27, 0, 1.38), cyl(0.13, 0.1, 0.4, 0, 1.0), cyl(0.12, 0.42, 0.34, 0, 0.66), box(0.98, 0.24, 0.72, 0, 0.4)); add(brass, cyl(0.16, 0.16, 0.08, 0, 1.12), box(1.02, 0.05, 0.76, 0, 0.53)); add(rub, box(0.92, 0.15, 0.66, 0, 0.21)); add(red, box(0.8, 0.05, 0.08, 0, 0.12, 0.24), box(0.8, 0.05, 0.08, 0, 0.12, -0.24), box(0.62, 0.05, 0.2, 0, 0.12), ...[-1, 1].flatMap((s) => [box(0.05, 0.2, 0.05).rotateZ(0.75).translate(s * 0.13, 1.42, 0.25), box(0.05, 0.2, 0.05).rotateZ(-0.75).translate(s * 0.13, 1.42, 0.25)])); let y = 0, rx = 0, sq = 1, a = 0;
  return { root, mat, pose({ state, t, wind, hit, dt, speed, move }) {
    const at = state === 'attack', w = at && t < wind, st = at && t >= wind && t < hit, on = at && t >= hit && t < hit + 0.25, dn = state === 'dead' || state === 'broken' || state === 'impaled', mv = Math.min(1, (speed ?? 0) / 2); a += dt * 8 * mv; const k = Math.min(1, dt * (st || on ? 34 : 13)); y += ((dn ? 0.05 : w ? (move === 'press' ? 0.55 : 0.04) : on ? 0 : Math.abs(Math.sin(a)) * 0.34 * mv) - y) * k; rx += ((dn ? -1.45 : w ? (move === 'press' ? -0.45 : 0.1) : on ? 0.06 : st ? 0.2 : state === 'hurt' ? -0.4 : Math.sin(a * 0.5) * 0.12 * mv) - rx) * k; sq += ((w ? (move === 'press' ? 1.1 : 0.72) : on ? 0.72 : st ? 1.18 : 1) - sq) * k; b.position.y = y; b.rotation.x = rx; b.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  } };
}
