// The Edge of the Map's moving parts: a sea that goes along in rows, like the ones in a toy theatre; what's stood up in it; and
// the face in the corner that does the wind.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkMat } from '../render/ink';
import { type G, ni } from './brush';
import { GALE, galeAt, isles, LEES } from './level';

type XY = [number, number];
const sh = (p: XY[]): THREE.Shape => new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))), card = (p: XY[], z = 0, d = 0.08): G => ni(new THREE.ExtrudeGeometry(sh(p), { depth: d, bevelEnabled: false }).translate(0, 0, z));
export interface ChartParts { update(dt: number, t: number): void }

export function chartParts(g: THREE.Group): ChartParts {
  const mat = (c: string) => inkMat({ color: c, pattern: 'page', side: THREE.DoubleSide }), sepia = mat('#8a6a48'), cream = mat('#e6dabb'), hill = [mat('#b59a6a'), mat('#9aa07a')], snow = mat('#efe6cf'), sea = [mat('#6f93a6'), mat('#7fa3b0'), mat('#5f8296')], green = mat('#7d9a6e'), red = mat('#b5503c');
  /** A row of layers, stood on their edges, one behind another. */
  const stand = (x: number, y: number, z: number, yaw: number, ...ls: [THREE.Material, G[]][]) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = yaw; for (const [m, gs] of ls) { const o = new THREE.Mesh(mergeGeometries(gs), m); o.castShadow = o.receiveShadow = true; q.add(o); } g.add(q); return q; };
  const peak = (w: number, h: number, o = 0): XY[] => [[-w / 2 - o, 0], [-w * 0.24, h * 0.62 + o], [-w * 0.13, h * 0.55 + o], [w * 0.03, h + o * 1.6], [w * 0.2, h * 0.5 + o], [w * 0.28, h * 0.58 + o], [w / 2 + o, 0]], cap = (w: number, h: number): XY[] => [[-w * 0.075, h * 0.72], [w * 0.03, h], [w * 0.13, h * 0.7], [w * 0.07, h * 0.76], [w * 0.02, h * 0.68], [-w * 0.03, h * 0.77]];
  const hatch = (w: number, h: number, z: number): G[] => Array.from({ length: 6 }, (_, i) => ni(new THREE.BoxGeometry(0.05, h * (0.5 - i * 0.06), 0.03).rotateZ(-0.36).translate(w * (0.08 + i * 0.055), h * (0.34 - i * 0.035), z)));
  const mount = (x: number, y: number, z: number, w: number, h: number, yaw: number, c: number) => stand(x, y, z, yaw, [hill[c % 2], [card(peak(w, h), 0), card(peak(w, h), -0.62)]], [cream, [card(peak(w, h, 0.14), -0.07, 0.06), card(peak(w, h, 0.14), -0.7, 0.06)]], [snow, [card(cap(w, h), 0.09, 0.03)]], [sepia, hatch(w, h, 0.12)]);
  const bob: { q: THREE.Group; o: number; y: number }[] = [];
  for (const i of isles) {
    const { w, h, c } = i; if (i.k === 'mount') { mount(i.x, i.y, i.z, w, h, i.yaw + Math.PI, c); mount(i.x, i.y, i.z, w * 0.98, h * 0.98, i.yaw, c); }
    else if (i.k === 'palm') { const trunk = (x: number, H: number, l: number): G => card([[x - 0.16, 0], [x + l * 0.4 - 0.1, H * 0.5], [x + l - 0.08, H], [x + l + 0.1, H], [x + l * 0.4 + 0.14, H * 0.5], [x + 0.2, 0]]), leaf = (x: number, y: number): G[] => [0.3, 1.2, 2, 2.9, 3.9, 5.4].map((a) => card([[0, 0], [0.7, 0.22], [1.5, -0.2], [0.75, 0], [0, -0.12]], 0.05).rotateZ(a).translate(x, y, 0)); stand(i.x, i.y, i.z, i.yaw, [sepia, [trunk(-0.5, h * 0.8, -0.4), trunk(0.4, h, 0.5)]], [green, [...leaf(-0.9, h * 0.8), ...leaf(0.95, h)]], [hill[0], [card([[-w / 2, 0], [-w * 0.3, 0.42], [0, 0.6], [w * 0.34, 0.4], [w / 2, 0]], 0.1), card([[-w / 2, 0], [0, 0.5], [w / 2, 0]], -0.5)]]); }
    else { const hull: XY[] = [[-w / 2, h * 0.3], [-w * 0.4, 0], [w * 0.36, 0], [w / 2, h * 0.36], [w * 0.3, h * 0.24], [-w * 0.3, h * 0.22]], sail = (x: number, y: number, a: number, b: number): G => card([[x - a, y], [x - a * 0.8, y + b * 0.5], [x - a, y + b], [x + a, y + b], [x + a * 1.35, y + b * 0.5], [x + a, y]], 0.1); const q = stand(i.x, i.y - (i.k === 'wreck' ? 0.4 : 0.1), i.z, i.yaw, [sepia, [card(hull), card(hull, -0.5), card([[-0.08, 0.3], [-0.08, h], [0.08, h], [0.08, 0.3]], -0.2), ...(i.k === 'ship' ? [card([[-w * 0.3, 0.3], [-w * 0.3, h * 0.8], [-w * 0.3 + 0.12, h * 0.8], [-w * 0.3 + 0.12, 0.3]], -0.2)] : [])]], [i.k === 'ship' ? cream : snow, i.k === 'ship' ? [sail(0, h * 0.36, w * 0.17, h * 0.26), sail(0, h * 0.66, w * 0.13, h * 0.2), sail(-w * 0.27, h * 0.38, w * 0.1, h * 0.3)] : [card([[0, h * 0.5], [0.1, h], [w * 0.4, h * 0.44], [w * 0.2, h * 0.52]], 0.1)]], [red, [card([[0, h], [0.8, h * 1.05 - 0.12], [0, h - 0.34]], 0.02)]]); if (i.k === 'wreck') q.rotation.z = 0.3; else bob.push({ q, o: i.x, y: q.position.y }); }
  }
  for (const l of LEES) mount(-3.3, l.y - 0.5, l.z, 3.4, l.h, Math.PI / 2, l.y > 5 ? 0 : 1);
  // rows of sea, each a bit further along than the last
  const wave = (w: number, n: number): XY[] => { const p: XY[] = [[-w / 2, -1.6]]; for (let i = 0; i <= n * 6; i++) { const u = i / 6, k = u % 1; p.push([-w / 2 + (u / n) * w, 0.5 * (k < 0.7 ? (k / 0.7) ** 1.8 : 1 - ((k - 0.7) / 0.3) ** 0.7)]); } p.push([w / 2, -1.6]); return p; }, rows: { m: THREE.Mesh; x: number; y: number; o: number }[] = [];
  const long = card(wave(74, 28), 0, 0.1); let n = 0; for (const [z0, z1, y, near] of [[1764, 1786, 0.6, 14], [1788, 1811, 1.2, 4.6], [1814, 1842, 2.2, 19.4], [1844, 1856, 1.8, 12]] as const) for (let z = z0; z <= z1; z += 3.6) { for (const k of [-1, 1]) { const m = new THREE.Mesh(long, sea[n++ % 3]); m.scale.x = 0.46; m.position.set(k * (near + 17), y - 0.7 + (n % 3) * 0.14, z); m.receiveShadow = true; g.add(m); rows.push({ m, x: m.position.x, y: m.position.y, o: n * 1.3 }); } }
  // the wind. Every map has one; he drew his with his cheeks out, and then he had to do something with it
  const face = new THREE.Group(), skin = mat('#d9b98c'), puff = new THREE.Group(); face.position.set(-21, 7.6, (GALE.z0 + GALE.z1) / 2); face.rotation.y = Math.PI / 2; const round = (r: number, x: number, y: number, z: number, sx = 1, sy = 1): G => ni(new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, 0.62).translate(x, y, z)); const add = (p: THREE.Object3D, m: THREE.Material, ...gs: G[]) => { const o = new THREE.Mesh(mergeGeometries(gs), m); p.add(o); return o; };
  add(face, skin, round(4.4, 0, 0, 0, 1, 1.1), round(0.8, 0, -0.2, 2.9)); add(puff, mat('#d08a70'), round(1.7, -2.3, -1.5, 1.7), round(1.7, 2.3, -1.5, 1.7)); const lips = add(face, red, ni(new THREE.TorusGeometry(0.6, 0.26, 8, 16).translate(0, -2, 2.9))), mouth = add(face, mat('#2a2030'), round(0.55, 0, -2, 2.75)); face.add(puff);
  const eyes = add(face, sepia, ...[-1, 1].flatMap((k) => [ni(new THREE.TorusGeometry(0.62, 0.11, 6, 14, Math.PI).translate(k * 1.5, 0.9, 2.55)), ni(new THREE.BoxGeometry(1.6, 0.24, 0.3).rotateZ(-k * 0.3).translate(k * 1.6, 2.2, 2.4))])); add(face, cream, ...Array.from({ length: 15 }, (_, i) => { const a = -0.5 + (i / 14) * (Math.PI + 1); return round(1.5, Math.cos(a) * 4.7, Math.sin(a) * 4.9, -0.7); })); add(face, snow, round(3, -4, -5, -1.4, 1.5, 0.8), round(3.4, 1, -5.6, -1.6, 1.5, 0.8), round(2.8, 5, -4.8, -1.4, 1.4, 0.8)); g.add(face);
  return {
    update(_dt, t) {
      for (const r of rows) { r.m.position.x = r.x + Math.sin(t * 0.7 + r.o) * 1.1; r.m.position.y = r.y + Math.sin(t * 1.1 + r.o * 1.7) * 0.16; } for (const b of bob) { b.q.rotation.z = Math.sin(t * 0.9 + b.o) * 0.05; b.q.position.y = b.y + Math.sin(t * 1.2 + b.o) * 0.08; }
      const w = galeAt(t), p = w.blow ? 0.75 - w.blow * 0.1 : 0.8 + w.warn * 0.55; puff.scale.set(1, p, p); puff.position.z = w.blow ? -0.5 : w.warn * 0.7; const o = w.blow ? 1.5 : 1 - w.warn * 0.5; lips.scale.set(o, o, 1); lips.position.y = mouth.position.y = (o - 1) * 2; mouth.scale.set(o, o, 1); face.rotation.x = -w.warn * 0.2 + w.blow * 0.12; face.position.x = -21 - w.warn * 1.4 + w.blow * 1.2; eyes.scale.y = w.blow ? 0.8 : 1;
    },
  };
}
