// The Pop-Up's moving parts: scenery that gets up when you come near and lies down when you've gone, and pages that shut.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type InkMat, inkMat } from '../render/ink';
import { type G, ni } from './brush';
import { claps, clapAt, type Pop, pops } from './level';

type XY = [number, number];
const shape = (p: XY[], holes: XY[][] = []): THREE.Shape => { const v = (q: XY[]) => q.map(([x, y]) => new THREE.Vector2(x, y)); const s = new THREE.Shape(v(p)); for (const h of holes) s.holes.push(new THREE.Path(v(h))); return s; };
const card = (s: THREE.Shape, z: number, d = 0.07): G => ni(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, z));
const win = (x: number, y: number, w: number, h: number): XY[] => [[x - w / 2, y], [x - w / 2, y + h * 0.7], [x, y + h], [x + w / 2, y + h * 0.7], [x + w / 2, y]];
/** Printed in four colours, and one of them's the paper. */
const INKS = ['#c9705c', '#d6a34a', '#5f938c', '#7d6a94'], GREENS = ['#6f9a72', '#b8a24c'], STONES = ['#b98f86', '#8f9bb0', '#d8bf8c'], HILLS = ['#a9b48c', '#c7a688'];
interface Layer { m: THREE.Group; k: number; v: number; late: number }
interface Up { p: Pop; g: THREE.Group; ls: Layer[]; up: boolean; t: number }
export interface FoldParts { update(dt: number, b: { x: number; z: number }, t: number): { rose: number; shut: number[] }; flat(): void }

export function foldParts(g: THREE.Group): FoldParts {
  const mats = new Map<string, InkMat>(), mat = (c: string): InkMat => { let m = mats.get(c); if (!m) mats.set(c, (m = inkMat({ color: c, pattern: 'page', side: THREE.DoubleSide }))); return m; }; const cream = mat('#e9dfc4'), night = mat('#3a3044');
  const ups: Up[] = pops.map((p) => {
    const q = new THREE.Group(); q.position.set(p.x, p.y + 0.02, p.z); q.rotation.y = p.yaw; g.add(q); const ls: Layer[] = [];
    /** A layer: what's printed on it, and the paper showing round the edge of it. */
    const layer = (z: number, late: number, ...gs: [InkMat, G[]][]) => { const m = new THREE.Group(); m.position.z = z; for (const [k, l] of gs) { const x = new THREE.Mesh(mergeGeometries(l), k); x.castShadow = x.receiveShadow = true; m.add(x); } q.add(m); ls.push({ m, k: 0, v: 0, late }); };
    const { w, h } = p, a = w / 2;
    if (p.k === 'house') {
      const c = mat(INKS[p.c]), c2 = mat(INKS[(p.c + 2) % 4]), e = 0.12, body = (o: number): XY[] => [[-a - o, 0], [-a - o, h * 0.6 + o], [0, h + o * 1.6], [a + o, h * 0.6 + o], [a + o, 0]];
      const holes = [win(-a * 0.5, h * 0.36, 0.8, 1.1), win(a * 0.5, h * 0.36, 0.8, 1.1), [[-0.5, 0.01], [-0.5, h * 0.24], [0, h * 0.31], [0.5, h * 0.24], [0.5, 0.01]] as XY[]];
      layer(1.05, 0.16, [c, [card(shape(body(0), holes), 0)]], [cream, [card(shape(body(e), holes), -0.06, 0.05), card(shape([[-0.14, h * 0.66], [-0.14, h * 0.76], [0.14, h * 0.76], [0.14, h * 0.66]]), 0.08, 0.03)]]);
      layer(0, 0.08, [night, [card(shape(body(-0.2)), 0)]], [c2, [card(shape([[a * 0.35, h * 0.7], [a * 0.35, h * 1.18], [a * 0.7, h * 1.18], [a * 0.7, h * 0.6]]), 0.02)]]);
      const roof: XY[] = [[-a - 0.5, h * 0.52], [0, h + 0.75], [a + 0.5, h * 0.52], [a + 0.2, h * 0.5], [0, h + 0.3], [-a - 0.2, h * 0.5]]; layer(-0.95, 0, [c, [card(shape(body(0)), 0)]], [cream, [card(shape(body(e)), -0.06, 0.05)]], [c2, [card(shape(roof), 0.08)]]);
    } else if (p.k === 'tree') {
      const c = mat(GREENS[p.c]);
      const fir: XY[] = [[-0.14, 0], [-0.14, h * 0.2], [-a, h * 0.2], [-a * 0.45, h * 0.46], [-a * 0.75, h * 0.46], [-a * 0.3, h * 0.72], [-a * 0.5, h * 0.72], [0, h], [a * 0.5, h * 0.72], [a * 0.3, h * 0.72], [a * 0.75, h * 0.46], [a * 0.45, h * 0.46], [a, h * 0.2], [0.14, h * 0.2], [0.14, 0]];
      const sh = p.c ? shape(fir) : shape([[-0.15, 0], [-0.15, h * 0.32], [-a * 0.7, h * 0.36], [-a, h * 0.52], [-a * 0.86, h * 0.72], [-a * 0.5, h * 0.92], [0, h], [a * 0.5, h * 0.92], [a * 0.86, h * 0.72], [a, h * 0.52], [a * 0.7, h * 0.36], [0.15, h * 0.32], [0.15, 0]]);
      for (const [i, r] of [[0, 0], [1, Math.PI / 2]] as const) { const one = card(sh, -0.035); layer(0, i * 0.1, [i ? cream : c, [one]], [i ? c : cream, [card(sh, 0.04, 0.02)]]); ls[i].m.rotation.y = r; }
    } else if (p.k === 'castle') {
      const c = mat(STONES[p.c]), wall = (top: number, o: number): XY[] => { const l: XY[] = [[-a - o, 0]], n = 5, d = w / (n * 2 - 1); for (let i = 0; i < n; i++) { const x = -a + i * d * 2; l.push([x - o, top + 0.9 + o], [x + d + o, top + 0.9 + o]); if (i < n - 1) l.push([x + d + o, top + o], [x + d * 2 - o, top + o]); } l.push([a + o, 0]); return l; };
      const tower = (x: number, r: number, t: number, o = 0): XY[] => [[x - r - o, 0], [x - r - o, t], [x - r * 1.35 - o, t], [x, t + r * 3 + o * 2], [x + r * 1.35 + o, t], [x + r + o, t], [x + r + o, 0]];
      layer(0.9, 0.24, [c, [card(shape(wall(h * 0.42, 0), [win(-a * 0.5, h * 0.16, 1.1, 1.9), win(0, h * 0.16, 1.1, 1.9), win(a * 0.5, h * 0.16, 1.1, 1.9)]), 0, 0.1)]], [cream, [card(shape(wall(h * 0.42, 0.16), [win(-a * 0.5, h * 0.16, 1.1, 1.9), win(0, h * 0.16, 1.1, 1.9), win(a * 0.5, h * 0.16, 1.1, 1.9)]), -0.08)]]);
      const c2 = mat(STONES[(p.c + 1) % 3]), T: [number, number, number][] = [[-a * 0.72, w * 0.1, h * 0.62], [a * 0.72, w * 0.1, h * 0.58], [0, w * 0.13, h * 0.74]]; layer(0, 0.12, [c2, T.map(([x, r, t]) => card(shape(tower(x, r, t), [win(x, t * 0.72, r * 0.6, r * 1.3)]), 0, 0.1))], [cream, T.map(([x, r, t]) => card(shape(tower(x, r, t, 0.16), [win(x, t * 0.72, r * 0.6, r * 1.3)]), -0.08))]);
      layer(-1, 0, [night, [card(shape(wall(h * 0.5, 0.1)), 0, 0.1)]]);
    } else {
      const c = mat(HILLS[p.c]), roll = (o: number, f: number): XY[] => { const l: XY[] = [[-a, 0]]; for (let i = 0; i <= 18; i++) { const u = i / 18; l.push([-a + u * w, h * (0.35 + 0.65 * Math.sin(u * Math.PI)) * (0.72 + 0.18 * Math.sin(u * 9 + f)) + o]); } l.push([a, 0]); return l; };
      layer(0, 0, [c, [card(shape(roll(0, p.x)), 0, 0.12)]], [cream, [card(shape(roll(0.24, p.x)), -0.12, 0.1)]]); layer(-4, 0.2, [mat(HILLS[1 - p.c]), [card(shape(roll(h * 0.28, p.x + 2)), 0, 0.12)]]);
    }
    for (const l of ls) l.m.rotation.x = -1.55; return { p, g: q, ls, up: false, t: 0 };
  });
  const redge = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.3, 0.2) }), sheet = inkMat({ color: '#e3d6b4', pattern: 'page', side: THREE.DoubleSide });
  const cs = claps.map((c) => { const w = c.x1 - c.x0, mk = (d: 1 | -1) => { const f = new THREE.Group(), l = new THREE.Mesh(ni(new THREE.BoxGeometry(w, 0.05, c.r).translate(0, 0.045, (d * c.r) / 2)), sheet), e = new THREE.Mesh(ni(new THREE.BoxGeometry(w, 0.06, 0.09).translate(0, 0.05, d * (c.r - 0.05))), redge.clone()); l.castShadow = l.receiveShadow = true; f.add(l, e); f.position.set((c.x0 + c.x1) / 2, c.y, c.z); g.add(f); return { f, e: e.material as THREE.MeshBasicMaterial }; }; const dots: G[] = []; for (let x = c.x0 + 0.3; x < c.x1; x += 0.8) dots.push(ni(new THREE.BoxGeometry(0.45, 0.012, 0.07).translate(x, c.y + 0.08, c.z))); g.add(new THREE.Mesh(mergeGeometries(dots), mat('#7a4a40'))); return { c, a: mk(1), b: mk(-1), was: false }; });
  return {
    flat() { for (const u of ups) { u.up = false; u.t = 0; for (const l of u.ls) { l.k = l.v = 0; } } },
    update(dt, b, t) {
      let rose = 0; const shut: number[] = [];
      for (const u of ups) { const big = u.p.k === 'castle' || u.p.k === 'hill', d = Math.hypot(u.p.x - b.x, u.p.z - b.z), near = big ? 40 : 17; if (!u.up && d < near) { u.up = true; u.t = 0; rose = Math.max(rose, 1 - d / (near * 1.4)); } else if (u.up && d > near + 14) { u.up = false; u.t = 0; } u.t += dt; const st = big ? 46 : 95;
        for (const l of u.ls) { if (u.up && u.t < l.late) continue; l.v += (((u.up ? 1 : 0) - l.k) * st - l.v * (big ? 7 : 9.5)) * Math.min(dt, 1 / 40); l.k += l.v * Math.min(dt, 1 / 40); l.m.rotation.x = -(1 - l.k) * 1.55; l.m.visible = l.k > 0.02; } }
      cs.forEach((q, i) => { const s = clapAt(q.c, t), k = s.k * 1.5; q.a.f.rotation.x = -k; q.b.f.rotation.x = k; for (const e of [q.a.e, q.b.e]) e.color.setRGB(s.warn || s.shut ? 1.8 + Math.sin(t * 22) * 0.8 : 0.42, s.warn || s.shut ? 0.25 : 0.2, s.warn || s.shut ? 0.16 : 0.18); if (s.shut && !q.was) shut.push(i); q.was = s.shut; });
      return { rose, shut };
    },
  };
}
