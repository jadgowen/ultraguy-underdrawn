// The people out of the Toy Cupboard. None of them has been played with, to speak of, and it's made them odd.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, type InkMat, inkMat } from '../render/ink';
import type { Humanoid } from './humanoid';
import type { Bone } from './pose';
import type { Pose, Weapon } from './bodies';

type G = THREE.BufferGeometry;
type Put = (h: Humanoid, b: Bone, mat: InkMat, ...gs: G[]) => void; type Arm = (h: Humanoid, side: 'L' | 'R', parts: [InkMat, G[]][], base: number, tip: number, edge: InkMat) => Weapon;
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
const ell = (rx: number, ry: number, rz: number, x = 0, y = 0, z = 0): G => ni(new THREE.SphereGeometry(1, 14, 10).scale(rx, ry, rz).translate(x, y, z)), cyl = (a: number, b: number, h: number, x = 0, y = 0, z = 0, n = 12): G => ni(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z)), box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): G => ni(new THREE.BoxGeometry(w, h, d).translate(x, y, z));

/** A great big moulded fist, points down its own -Y. There's a spring in it. */
export const fistParts = (k: number): { glove: G[]; cuff: G[]; knuckle: G[] } => {
  const s = (g: G): G => ni(g.scale(k, k, k)); return {
    glove: [s(box(0.34, 0.3, 0.3, 0, -0.34, 0)), ...[-0.12, -0.04, 0.04, 0.12].map((x) => s(ni(new THREE.CapsuleGeometry(0.046, 0.16, 4, 8).rotateX(Math.PI / 2).translate(x, -0.5, 0.02)))), ...[-0.12, -0.04, 0.04, 0.12].map((x) => s(ell(0.05, 0.07, 0.06, x, -0.44, 0.15))), s(ni(new THREE.CapsuleGeometry(0.052, 0.13, 4, 8).rotateZ(1.1).translate(-0.04, -0.33, 0.19)))],
    cuff: [s(cyl(0.15, 0.13, 0.13, 0, -0.13, 0, 16)), s(ni(new THREE.TorusGeometry(0.15, 0.028, 6, 18).rotateX(Math.PI / 2).translate(0, -0.18, 0)))], knuckle: [s(box(0.3, 0.035, 0.09, 0, -0.565, 0.02))] };
};
export function fist(h: Humanoid, side: 'L' | 'R', arm: Arm, k: number, glove: InkMat, cuff: InkMat, edge: InkMat): Weapon { const p = fistParts(k); return arm(h, side, [[glove, p.glove], [cuff, p.cuff], [edge, p.knuckle]], 0.12 * k, 0.6 * k, edge); }

/** FULLY POSABLE: him, as sold. Shiny, bolted at every joint, and not quite the right orange. */
export function poser(h: Humanoid, put: Put, arm: Arm): { weapon: Weapon } {
  const hsl = { h: 0, s: 0, l: 0 }; for (const m of h.mats) { m.color.getHSL(hsl); if (m.name === 'visor' || m.name === 'glow') { m.color.set('#e8f2ff'); m.emissive.set('#9fd0ff'); m.emissiveIntensity = 0.9; } else if (hsl.s > 0.35) { m.color.set('#ff8a5c'); m.emissive.set('#c23a12'); m.emissiveIntensity = 0.34; } else { m.color.setHSL(0.6, 0.26, 0.3 + hsl.l * 0.5); } }
  const bolt = inkMat({ color: '#c9ccd4' }), white = inkMat({ color: '#efe6d2' }), red = inkMat({ color: '#b5302a' }), yell = inkMat({ color: '#e0b030' }), blue = inkMat({ color: '#2f5fa8' }), cloth = inkMat({ color: '#2f5fa8', side: THREE.DoubleSide });
  // a pin through everything that bends, and a seam where the halves meet
  for (const s of ['L', 'R'] as const) { const k = s === 'L' ? 1 : -1; for (const [b, r] of [[`upperArm${s}`, 0.075], [`foreArm${s}`, 0.06], [`thigh${s}`, 0.08], [`shin${s}`, 0.065]] as const) put(h, b as Bone, bolt, ni(new THREE.CylinderGeometry(r, r, 0.05, 6).rotateZ(Math.PI / 2).translate(k * (b.startsWith('upper') ? 0.17 : 0.13), 0, 0)), ni(new THREE.CylinderGeometry(r * 0.4, r * 0.4, 0.08, 10).rotateZ(Math.PI / 2).translate(k * (b.startsWith('upper') ? 0.17 : 0.13), 0, 0))); }
  // the sticker, on crooked; the ring on the string; and a cape made out of one bit of shiny cloth
  put(h, 'spine', yell, ni(new THREE.CircleGeometry(0.13, 5).rotateZ(0.2).translate(0.09, 0.36, 0.292))); put(h, 'spine', red, ni(new THREE.CircleGeometry(0.075, 14).translate(0.09, 0.36, 0.298)));
  put(h, 'spine', white, ni(new THREE.TorusGeometry(0.075, 0.017, 6, 18).translate(0, 0.02, -0.4)), cyl(0.007, 0.007, 0.2, 0, 0.17, -0.38, 5)); put(h, 'spine', blue, ni(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 14).rotateX(Math.PI / 2).translate(0, 0.27, -0.36)));
  { const g = new THREE.PlaneGeometry(0.66, 0.95, 6, 8).toNonIndexed(); g.deleteAttribute('uv'); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) - 0.475, x = p.getX(i) * (0.72 - y * 0.42); p.setXYZ(i, x, y + 0.5, -0.3 + y * 0.16 - Math.cos(x * 16) * 0.025 * -y); } g.computeVertexNormals(); put(h, 'spine', cloth, g); }
  // a stand's been left on one foot. He's never noticed
  put(h, 'shinR', blue, cyl(0.24, 0.26, 0.05, 0, -0.5, 0.05, 18)); for (const m of [bolt, red]) if (!h.mats.includes(m)) h.mats.push(m);
  return { weapon: fist(h, 'L', arm, 1.35, red, yell, inkMat({ color: '#ffd0a0', emissive: '#ffb14a', glow: 0.6 })) };
}

/** A TIN SOLDIER: printed on, both sides, and folded over at the edges. */
export function tin(h: Humanoid, put: Put, arm: Arm): { weapon: Weapon } {
  const red = inkMat({ color: '#b23c30' }), blk = inkMat({ color: '#28242f' }), blue = inkMat({ color: '#38557f' }), brass = inkMat({ color: '#d0a03c', emissive: '#8a5a10', glow: 0.2 }), white = inkMat({ color: '#e6dcc4' }), skin = inkMat({ color: '#d8ab86' }), eye = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.4 }), steel = inkMat({ color: '#b6bcc6' }), wood = inkMat({ color: '#8a5a34', pattern: 'wood' });
  put(h, 'hips', blue, cyl(0.15, 0.16, 0.16, 0, 0, 0)); put(h, 'spine', red, cyl(0.21, 0.15, 0.46, 0, 0.22, 0), ell(0.21, 0.07, 0.16, 0, 0.45, 0)); put(h, 'spine', white, box(0.055, 0.56, 0.02, 0, 0, 0).rotateZ(0.6).translate(0, 0.22, 0.19), box(0.055, 0.56, 0.02, 0, 0, 0).rotateZ(-0.6).translate(0, 0.22, 0.19), cyl(0.165, 0.165, 0.05, 0, 0.02, 0)); put(h, 'spine', brass, box(0.08, 0.08, 0.02, 0, 0.22, 0.205), ...[-1, 1].map((s) => ell(0.1, 0.03, 0.09, s * 0.2, 0.46, 0)), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => cyl(0.012, 0.009, 0.07, s * (0.25 + Math.sin(i * 1.6) * 0.04), 0.42, Math.cos(i * 1.6) * 0.06, 5))));
  put(h, 'head', skin, cyl(0.1, 0.09, 0.2, 0, 0.12, 0, 16)); put(h, 'head', blk, ni(new THREE.CapsuleGeometry(0.135, 0.2, 5, 14).translate(0, 0.38, -0.01)), ell(0.028, 0.012, 0.02, -0.035, 0.08, 0.095), ell(0.028, 0.012, 0.02, 0.035, 0.08, 0.095)); put(h, 'head', brass, ni(new THREE.TorusGeometry(0.104, 0.009, 5, 18, Math.PI).rotateX(Math.PI / 2 + 0.75).translate(0, 0.17, 0))); { const a = box(0.016, 0.11, 0.012), b = a.clone(); put(h, 'head', eye, a.rotateZ(0.7).translate(0, 0.15, 0.106), b.rotateZ(-0.7).translate(0, 0.15, 0.106)); }
  // the key in his back, which is still going round
  put(h, 'spine', brass, ni(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8).rotateX(Math.PI / 2).translate(0, 0.26, -0.25)), ni(new THREE.TorusGeometry(0.07, 0.02, 6, 14).translate(0.075, 0.26, -0.33)), ni(new THREE.TorusGeometry(0.07, 0.02, 6, 14).translate(-0.075, 0.26, -0.33)));
  for (const s of ['L', 'R'] as const) { put(h, `upperArm${s}`, red, ell(0.07, 0.07, 0.07), cyl(0.062, 0.056, 0.26, 0, -0.14, 0)); put(h, `foreArm${s}`, red, ell(0.056, 0.056, 0.056), cyl(0.056, 0.056, 0.17, 0, -0.1, 0)); put(h, `foreArm${s}`, white, cyl(0.066, 0.066, 0.05, 0, -0.2, 0), ell(0.05, 0.06, 0.05, 0, -0.28, 0)); put(h, `thigh${s}`, blue, ell(0.08, 0.08, 0.08), cyl(0.082, 0.07, 0.4, 0, -0.21, 0)); put(h, `shin${s}`, blue, ell(0.07, 0.07, 0.07), cyl(0.07, 0.062, 0.24, 0, -0.14, 0)); put(h, `shin${s}`, blk, cyl(0.075, 0.07, 0.2, 0, -0.35, 0), ell(0.07, 0.05, 0.13, 0, -0.45, 0.05)); put(h, `thigh${s}`, brass, box(0.012, 0.4, 0.05, (s === 'L' ? 1 : -1) * 0.082, -0.21, 0)); }
  const e = inkMat({ color: '#e8e4da', emissive: '#ffe2b0', glow: 0.2 });
  return { weapon: arm(h, 'R', [[wood, [box(0.05, 0.7, 0.075, 0, -0.1, 0), box(0.05, 0.24, 0.12, 0, 0.34, -0.03)]], [steel, [cyl(0.018, 0.018, 0.75, 0, -0.55, 0.03, 8)]], [brass, [cyl(0.027, 0.027, 0.04, 0, -0.42, 0.02, 8), cyl(0.027, 0.027, 0.04, 0, -0.9, 0.03, 8)]], [e, [ni(new THREE.ConeGeometry(0.03, 0.52, 4).rotateX(Math.PI).translate(0, -1.16, 0.03))]]], 0.85, 1.42, e) };
}

/** A JACK: six inches of spring and one joke. */
export function makeJack(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const root = new THREE.Group(), bx = new THREE.Group(), lid = new THREE.Group(), top = new THREE.Group(), mat = inkMat({ color: '#b8402f' }), blue = inkMat({ color: '#3a6aa4' }), yell = inkMat({ color: '#dcae3a' }), white = inkMat({ color: '#efe4cc' }), steel = inkMat({ color: '#a9b0ba' }), dark = inkMat({ color: '#1c1824' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.7 });
  const add = (p: THREE.Object3D, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; p.add(x); return x; }; root.add(bx, top); bx.add(lid);
  add(bx, mat, box(0.96, 0.9, 0.06, 0, 0.47, 0.46), box(0.96, 0.9, 0.06, 0, 0.47, -0.46), box(0.06, 0.9, 0.96, 0.46, 0.47, 0), box(0.06, 0.9, 0.96, -0.46, 0.47, 0)); add(bx, dark, box(0.9, 0.04, 0.9, 0, 0.3, 0)); add(bx, yell, ...[0.05, 0.89].flatMap((y) => [box(1.02, 0.07, 0.04, 0, y, 0.49), box(1.02, 0.07, 0.04, 0, y, -0.49), box(0.04, 0.07, 1.02, 0.49, y, 0), box(0.04, 0.07, 1.02, -0.49, y, 0)]), ...[0, 1, 2, 3].map((i) => ni(new THREE.CircleGeometry(0.24, 5).translate(0, 0.47, 0.5).rotateY((i * Math.PI) / 2)))); add(bx, steel, ni(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6).rotateZ(Math.PI / 2).translate(0.6, 0.42, 0)), box(0.03, 0.24, 0.04, 0.7, 0.33, 0)); add(bx, white, ell(0.05, 0.05, 0.05, 0.76, 0.22, 0));
  lid.position.set(0, 0.94, -0.47); add(lid, blue, box(1.02, 0.07, 1.02, 0, 0.02, 0.48)); add(lid, yell, box(0.3, 0.02, 0.3, 0, 0.065, 0.48));
  const coil = new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.52) * 0.17, (i / 89) * 1.6, Math.sin(i * 0.52) * 0.17))), spring = add(top, steel, ni(new THREE.TubeGeometry(coil, 220, 0.026, 5).scale(1, 1 / 1.6, 1))), hd = new THREE.Group(); top.add(hd); top.position.y = 0.34;
  add(hd, yell, ...[0, 1, 2, 3, 4, 5, 6].map((i) => ni(new THREE.ConeGeometry(0.13, 0.34, 4).rotateX(Math.PI / 2 + 0.5).translate(0, 0, 0.24).rotateY(i * 0.8976).translate(0, 0, 0)))); add(hd, white, ell(0.27, 0.3, 0.27, 0, 0.32, 0)); add(hd, blue, ni(new THREE.ConeGeometry(0.2, 0.62, 8).rotateZ(0.75).translate(-0.24, 0.72, 0)), ni(new THREE.SphereGeometry(0.275, 14, 8, 0, 6.3, 0, 1.25).translate(0, 0.34, -0.02))); add(hd, mat, ni(new THREE.ConeGeometry(0.2, 0.62, 8).rotateZ(-0.75).translate(0.24, 0.72, 0)), ell(0.06, 0.06, 0.06, 0, 0.3, 0.28)); add(hd, dark, ni(new THREE.TorusGeometry(0.15, 0.03, 6, 14, 2.4).rotateZ(Math.PI + 0.37).translate(0, 0.27, 0.225))); add(hd, yell, ell(0.06, 0.06, 0.06, -0.46, 0.94, 0), ell(0.06, 0.06, 0.06, 0.46, 0.94, 0)); for (const s of [-1, 1]) add(hd, red, box(0.02, 0.13, 0.02).rotateZ(0.75).translate(s * 0.1, 0.42, 0.235), box(0.02, 0.13, 0.02).rotateZ(-0.75).translate(s * 0.1, 0.42, 0.235));
  let L = 0.05, rx = 0, lr = 0, rz = 0;
  return { root, mat, pose({ state, t, wind, hit, tm, dt, move }) {
    const at = state === 'attack', w = at && t < wind, st = at && t >= wind && t < hit + 0.18, dn = state === 'dead' || state === 'broken' || state === 'impaled', out = state !== 'idle' && state !== 'home', far = move === 'lunge', k = Math.min(1, dt * (st ? 26 : 9));
    L += ((!out ? 0.03 : dn ? 0.7 : w ? 0.35 : st ? (far ? 3.1 : 1.1) : 1.05 + Math.sin(tm * 6) * 0.12) - L) * k; rx += ((!out ? 0 : dn ? 1.9 : w ? -0.35 : st && far ? 1.36 : 0.12 + Math.sin(tm * 3.1) * 0.12) - rx) * k; rz += ((dn || at || !out ? 0 : Math.sin(tm * 4.3) * 0.22) - rz) * k; lr += ((out ? -2.1 : Math.sin(tm * 0.9) > 0.97 ? -0.12 : 0) - lr) * Math.min(1, dt * 14);
    lid.rotation.x = lr; top.rotation.set(rx, move === 'round' && at && !w ? t * 14 : 0, rz); spring.scale.set(1, Math.max(0.02, L), 1); hd.position.y = L; hd.rotation.x = -rx * 0.75; hd.visible = L > 0.12; bx.rotation.z = state === 'hurt' ? 0.12 : 0; bx.scale.y = w ? 0.92 : 1;
  } };
}
