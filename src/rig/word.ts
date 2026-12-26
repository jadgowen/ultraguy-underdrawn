// The Last Word. All of the scribble there ever was, off every page he gave up on, with a nib at one end of it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type InkMat, inkMat } from '../render/ink';
import type { Beast } from './beast';
import { bar, box, cyl, ell, ni } from './class';

type G = THREE.BufferGeometry;
/** Where everything's to be, and all of it out in the world, because it doesn't stay anywhere. */
export interface WordAim { chest: THREE.Vector3; head: THREE.Vector3; /** What the nib's pointing at. */ look: THREE.Vector3; yaw: number; /** 0: wound up on the floor. 1: streaming out behind. */ fly: number; /** 0: shut. 1: as far as they go. */ wing: number; flap: number; eye: number; /** How much of it's come undone. */ gone: number; /** How much of it there is yet. */ grown: number; floor: number; whip: number }
export interface Word extends Beast { aim: WordAim }
export const wordRest = (): WordAim => ({ chest: new THREE.Vector3(0, 2.4, 0), head: new THREE.Vector3(0, 6.2, 3), look: new THREE.Vector3(0, 3, 9), yaw: 0, fly: 0, wing: 0.55, flap: 0, eye: 1, gone: 0, grown: 1, floor: 0, whip: 0 });

const T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(), N = new THREE.Vector3(), O = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0);
/** A line with some thickness to it, drawn again every time it moves. */
class Stroke {
  readonly mesh: THREE.Mesh; private readonly pos: Float32Array; private readonly nor: Float32Array; private readonly geo = new THREE.BufferGeometry();
  constructor(readonly n: number, readonly m: number, mat: THREE.Material) {
    const c = (n + 1) * m, ix: number[] = []; this.pos = new Float32Array(c * 3); this.nor = new Float32Array(c * 3); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); ix.push(a, b, a + m, b, b + m, a + m); }
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage)); this.geo.setIndex(ix); this.mesh = new THREE.Mesh(this.geo, mat); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
  }
  /** `at` says where the middle of it is; `r` how fat. Only from `a` to `b` of it gets drawn. */
  draw(at: (u: number, out: THREE.Vector3) => void, r: (u: number) => number, a = 0, b = 1): void {
    const { n, m, pos, nor } = this; at(0, P); at(1 / n, T); T.sub(P).normalize(); N.crossVectors(Math.abs(T.y) > 0.9 ? Z : UP, T).normalize();
    for (let i = 0; i <= n; i++) { const u = i / n; at(u, P); at(Math.min(1, u + 1 / n), T); at(Math.max(0, u - 1 / n), A); T.sub(A); if (T.lengthSq() < 1e-8) T.set(0, 0, 1); T.normalize(); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize(); B.crossVectors(T, N); const w = r(u); for (let j = 0; j < m; j++) { const q = (j / m) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), k = (i * m + j) * 3; nor[k] = N.x * c + B.x * s; nor[k + 1] = N.y * c + B.y * s; nor[k + 2] = N.z * c + B.z * s; pos[k] = P.x + nor[k] * w; pos[k + 1] = P.y + nor[k + 1] * w; pos[k + 2] = P.z + nor[k + 2] * w; } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; const f = Math.max(0, Math.floor(a * n)), l = Math.max(f, Math.ceil(b * n)); this.geo.setDrawRange(f * m * 6, (l - f) * m * 6);
  }
}
/** Half of a pen nib: shoulders at the back, and it comes to a point. Bent round, the way they are. */
function nibShape(len: number, wide: number, bend: number, lift = 0): G {
  const I = 16, J = 10, v: number[] = [], ix: number[] = []; for (let i = 0; i <= I; i++) { const u = i / I, w = wide * (u < 0.26 ? 0.8 + 0.3 * Math.sin((u / 0.26) * Math.PI * 0.5) : 1.1 * (1 - (u - 0.26) / 0.74) ** 1.25) + 0.02; for (let j = 0; j <= J; j++) { const a = (j / J - 0.5) * bend; v.push(Math.sin(a) * w, Math.cos(a) * w * 0.62 + lift - 0.1 * u, u * len); } } for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) { const a = i * (J + 1) + j, b = a + J + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return ni(g);
}
const quad = (a: number[], b: number[], c: number[], d: number[]): G => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return g; };

export function makeWord(): Word {
  const D = THREE.DoubleSide, k = (c: string, e?: string, glow = 0, pattern?: 'page'): InkMat => inkMat({ color: c, emissive: e, glow, side: D, pattern });
  const black = k('#2c2542', '#30246a', 0.5), white = k('#efe6d2', '#b8b0a0', 0.35), red = k('#e0342a', '#ff2a1c', 1.5), hot = k('#ff6a40', '#ff3018', 3), gold = k('#e2c37a', '#8a5c14', 0.45), page = k('#efe4ca', '#c8b894', 0.42, 'page'), dark = k('#14101f'), root = new THREE.Group(), aim = wordRest();
  const add = (p: THREE.Object3D, m: InkMat, ...g: G[]): THREE.Mesh => { const q = new THREE.Mesh(mergeGeometries(g), m); q.castShadow = true; q.frustumCulled = false; p.add(q); return q; };
  // the line it's made of, and the ones that wouldn't stay inside it
  const core = new Stroke(64, 10, black), loops = [new Stroke(210, 4, white), new Stroke(210, 4, red), new Stroke(210, 4, black), new Stroke(170, 4, white)]; root.add(core.mesh, ...loops.map((l) => l.mesh));
  // its chest: there's something in there, and it isn't very big
  const chest = new THREE.Group(); root.add(chest); const heart = add(chest, hot, ni(new THREE.IcosahedronGeometry(0.62, 1))); add(chest, white, ...[-1.1, -0.55, 0, 0.55, 1.1].flatMap((y, i) => [-1, 1].map((s) => ni(new THREE.TorusGeometry(1.5 - Math.abs(i - 2) * 0.17, 0.085, 5, 16, 2.35).rotateX(Math.PI / 2).rotateY(s > 0 ? -0.75 : Math.PI + 0.75 - 2.35 + 0.0).translate(0, y, 0.1))))); add(chest, black, ell(0.5, 1.7, 0.6, 0, 0, -0.95));
  // the head: a nib, and what it's screwed into
  const head = new THREE.Group(), jaw = new THREE.Group(), mouth = new THREE.Object3D(); root.add(head); head.scale.setScalar(1.25); head.add(jaw); add(head, gold, nibShape(5, 0.92, 3.3), ni(new THREE.TorusGeometry(0.82, 0.13, 7, 20).translate(0, 0.1, 0.05))); add(head, dark, box(0.05, 0.07, 3, 0, 0.29, 3.1).rotateX(0), ell(0.34, 0.12, 0.4, 0, 0.64, 1.45), ell(0.8, 0.66, 1, 0, 0.05, -0.45), ...[-1, 1].map((q) => ell(0.12, 0.27, 0.46, q * 0.93, 0.16, 1.3))); add(head, red, box(0.02, 0.09, 2.6, 0, 0.3, 3.2)); const side = add(head, hot, ...[-1, 1].map((q) => ell(0.1, 0.13, 0.32, q * 1, 0.16, 1.36))); const eye = add(head, hot, ell(0.2, 0.15, 0.24, 0, 0.69, 1.45)), drip = add(head, hot, ni(new THREE.ConeGeometry(0.09, 0.7, 8).rotateX(Math.PI / 2).translate(0, -0.08, 5))); add(jaw, dark, nibShape(3.6, 0.6, 2.6, -0.5)); add(jaw, red, box(0.14, 0.05, 2.6, 0, -0.1, 1.4)); mouth.position.set(0, 0, 5); head.add(mouth);
  // a mane of everything he ever drew with, points out
  const mane: THREE.Group[] = []; for (let i = 0; i < 15; i++) { const h = new THREE.Group(), g = new THREE.Group(), a = (i / 14 - 0.5) * 4.6, L = 3.1 - Math.abs(i - 7) * 0.16 + (i % 2) * 0.5; h.rotation.z = -a; g.position.set(0, 0.55, -0.4); g.rotation.x = -0.92 - (i % 2) * 0.22; h.add(g); add(g, i % 3 === 0 ? red : i % 3 === 1 ? gold : white, cyl(0.085, 0.11, L, 0, L / 2, 0)); add(g, white, ni(new THREE.ConeGeometry(0.11, 0.46, 7).translate(0, L + 0.22, 0))); add(g, dark, ni(new THREE.ConeGeometry(0.045, 0.2, 6).translate(0, L + 0.4, 0))); head.add(h); mane.push(g); }
  // wings: pages, with what he put on them
  const wings = [-1, 1].map((s) => { const w = new THREE.Group(); chest.add(w); w.position.set(s * 0.75, 0.9, -0.7); const f = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(), L = 10.4 - i * 1, W = 3.3 - i * 0.2; w.add(g); add(g, dark, cyl(0.06, 0.18, L, 0, L / 2, 0)); const y0 = 2.4 + i * 0.1, y1 = L - 0.1, z0 = -0.06, z1 = -W; add(g, page, quad([0, y0, z0], [0, y1, z0], [s * 0.35, y1 - 0.5, z1], [s * 0.22, y0 + 0.25, z1 * 0.94])); const c = (a: number, b: number, d: number, e: number): G => { const q = bar(a, b, d, e, 0.13, 0).rotateY(-Math.PI / 2 * 1).translate(s * 0.14, 0, 0); return q; }; add(g, red, c(-0.35, y0 + 0.6, z1 + 0.4, y1 - 0.8), c(z1 + 0.4, y0 + 0.7, -0.35, y1 - 0.7)); return g; }); return { w, f, s }; });
  const crv = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, () => new THREE.Vector3()), false, 'centripetal'), dir = new THREE.Vector3(), f3 = new THREE.Vector3(), r3 = new THREE.Vector3(), neck = 0.5, wander = (u: number, tm: number, i: number): number => Math.sin(u * 23 + tm * (1.1 + i * 0.3) + i * 2) * 0.22;
  /** Tail end first: six of tail, the chest, and five of neck. */
  const spine = (tm: number): void => {
    const p = crv.points, c = aim.chest; f3.set(Math.sin(aim.yaw), 0, Math.cos(aim.yaw)); r3.set(f3.z, 0, -f3.x); let h = aim.yaw + Math.PI, x = c.x, y = c.y, z = c.z; const g = aim.grown; for (let i = 5; i >= 0; i--) { const n = 5 - i, L = (2.5 - n * 0.12) * g, w = Math.sin(tm * 1.5 - n * 0.95) * (0.16 + 0.12 * aim.fly) + aim.whip * 0.35; h += (1 - aim.fly) * 0.66 + w; x += Math.sin(h) * L; z += Math.cos(h) * L; const lie = aim.floor + 0.62 - n * 0.05, air = c.y + Math.sin(tm * 1.7 - n * 0.8) * 0.9 * (n + 1) * 0.35 - n * 0.35; y = lie + (air - lie) * aim.fly; p[i].set(x, y, z); }
    p[6].copy(c); dir.copy(aim.look).sub(aim.head).normalize(); const H = O.copy(aim.head).addScaledVector(dir, -0.7), d = H.distanceTo(c); p[7].copy(c).addScaledVector(UP, Math.min(2.2, d * 0.3)).addScaledVector(f3, -0.9); p[11].copy(H); p[10].copy(H).addScaledVector(dir, -Math.min(1.7, d * 0.24)); p[10].y += 0.35; for (const [i, q] of [[8, 0.38], [9, 0.7]] as const) { p[i].lerpVectors(p[7], p[10], q); p[i].y += Math.sin(q * Math.PI) * Math.max(0.4, 2.6 - Math.abs(aim.head.y - c.y) * 0.25); p[i].addScaledVector(r3, Math.sin(tm * 1.1 + i) * 0.35); }
  };
  return { root, mat: black, mats: [black, white, gold, page], mouth, aim, pose({ tm, dt }) {
    spine(tm); const a = aim, g = Math.max(0.001, a.grown), from = Math.min(1, a.gone * 1.08), fat = (u: number): number => (u < neck ? 0.12 + 1.06 * (u / neck) ** 0.8 : 1.18 - 0.62 * ((u - neck) / (1 - neck)) ** 0.7) * g; core.draw((u, o) => crv.getPoint(u, o), fat, from, 1);
    loops.forEach((l, i) => { const turns = [15, 12, 18, 8][i], big = [1.28, 1.36, 1.12, 1.75][i], th = [0.06, 0.085, 0.13, 0.04][i] * g; l.draw((u, o) => { crv.getPoint(u, o); const e = 0.004; crv.getPoint(Math.min(1, u + e), A); crv.getPoint(Math.max(0, u - e), B); T.copy(A).sub(B).normalize(); A.crossVectors(UP, T); if (A.lengthSq() < 0.01) A.set(1, 0, 0); A.normalize(); B.crossVectors(T, A); const q = u * turns * Math.PI * 2 + tm * (i % 2 ? -0.7 : 0.5) + i * 1.7, w = fat(u) * big + (wander(u, tm, i) + 0.1) * g; o.addScaledVector(A, Math.cos(q) * w).addScaledVector(B, Math.sin(q) * w); }, () => th, from, 1); });
    chest.position.copy(a.chest); chest.rotation.set(-0.15 - a.fly * 0.7, a.yaw, 0, 'YXZ'); chest.scale.setScalar(a.gone > 0.5 ? Math.max(0.001, 1 - (a.gone - 0.5) * 6) : g); heart.scale.setScalar(1 + Math.max(0, Math.sin(tm * 5.2)) ** 6 * 0.3 + a.eye * 0.05);
    head.visible = a.gone < 0.995; head.position.copy(a.head); head.lookAt(a.look); head.rotateZ(Math.sin(tm * 0.9) * 0.05); head.scale.setScalar(1.25 * g); jaw.rotation.x = 0.05 + Math.max(0, a.eye - 1) * 0.42; eye.scale.setScalar(1); side.visible = eye.visible = a.eye > 0.12; drip.scale.setScalar(0.8 + 0.3 * Math.sin(tm * 6)); mane.forEach((m, i) => { m.rotation.z = Math.sin(tm * 2.1 + i * 0.8) * 0.06; });
    for (const { f, s, w } of wings) { w.rotation.z = -s * (0.1 + a.flap * 0.5); w.rotation.y = s * (0.25 - a.wing * 0.15); w.scale.setScalar(Math.max(0.001, (g - 0.35) / 0.65)); f.forEach((q, i) => { q.rotation.set(-0.15 - i * 0.13 * a.wing, 0, -s * (0.18 + a.wing * (0.32 + i * 0.4) + Math.sin(tm * 1.4 - i * 0.5) * 0.05 + a.flap * 0.12 * i), 'ZYX'); }); } void dt;
  } };
}
