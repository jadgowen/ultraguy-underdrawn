// The people out of the Pop-Up. Two of them are cut out and pinned together; one of them never saw a pair of scissors.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, type InkMat, inkMat } from '../render/ink';
import type { Humanoid } from './humanoid';
import type { Bone } from './pose';
import type { Pose, Weapon } from './bodies';

type G = THREE.BufferGeometry; type XY = [number, number];
type Put = (h: Humanoid, b: Bone, mat: InkMat, ...gs: G[]) => void; type Arm = (h: Humanoid, side: 'L' | 'R', parts: [InkMat, G[]][], base: number, tip: number, edge: InkMat) => Weapon;
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
/** Creased: every face its own flat self. */
const crease = (g: G): G => { const x = ni(g); x.computeVertexNormals(); return x; };
const tri = (...v: number[][]): G => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return g; };
/** Four corners, folded across the middle. */
const quad = (a: number[], b: number[], c: number[], d: number[]): G[] => [tri(a, b, c), tri(a, c, d)];
const both = (...v: number[][]): G[] => [tri(...v), tri(...v.map(([x, y, z]) => [-x, y, z]))];
const cut = (p: XY[], z: number, d = 0.012): G => ni(new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))), { depth: d, bevelEnabled: false }).translate(0, 0, z - d / 2));

/** A fan: how long its ribs are, and how far it's open. Points down its own -Y, like everything else he holds. */
export function fan(h: Humanoid, side: 'L' | 'R', arm: Arm, R: number, open: number, paper: InkMat, rib: InkMat, edge: InkMat, print: InkMat): Weapon {
  const n = 14, y0 = -0.06, at = (a: number, r: number, z: number): number[] => [Math.sin(a) * r, y0 - Math.cos(a) * r, z], leaf: G[] = [], band: G[] = [], ribs: G[] = [], lip: G[] = []; for (let i = 0; i < n; i++) { const a = -open / 2 + (open * i) / n, b = -open / 2 + (open * (i + 1)) / n, za = i % 2 ? 0.028 : -0.028, zb = -za, r0 = R * 0.4, r1 = R * 0.82, r2 = R; leaf.push(...quad(at(a, r0, za * 0.5), at(b, r0, zb * 0.5), at(b, r1, zb), at(a, r1, za))); band.push(...quad(at(a, r1, za), at(b, r1, zb), at(b, r2, zb), at(a, r2, za))); lip.push(...quad(at(a, r2, za), at(b, r2, zb), at(b, r2 + R * 0.045, zb), at(a, r2 + R * 0.045, za))); }
  for (let i = 0; i <= n; i += 2) { const a = -open / 2 + (open * i) / n, end = i === 0 || i === n, g = new THREE.BoxGeometry(end ? 0.04 * R : 0.018 * R, R * (end ? 1.02 : 0.9), 0.02); g.translate(0, -R * (end ? 0.51 : 0.45), 0).rotateZ(a).translate(0, y0, end ? 0 : 0.012); ribs.push(ni(g)); }
  ribs.push(ni(new THREE.CylinderGeometry(0.045 * R, 0.045 * R, 0.07, 10).rotateX(Math.PI / 2).translate(0, y0, 0)), ni(new THREE.CylinderGeometry(0.02, 0.022, 0.16, 7).translate(0, 0.02, 0))); return arm(h, side, [[paper, leaf], [print, band], [rib, ribs], [edge, lip]], R * 0.35, R * 1.08, edge);
}

/** THE KING OF ONE SHEET: no scissors, no glue. */
export function king(h: Humanoid, put: Put, arm: Arm): { weapon: Weapon } {
  const P = (c: string, e?: string, glow = 0) => inkMat({ color: c, side: THREE.DoubleSide, emissive: e, glow }), plum = P('#6a3560'), dark = P('#3b2140'), gold = P('#cf9f35', '#8a5a10', 0.28), cream = P('#e9dfc4'), red = P('#5a0a06', '#ff2a1c', 1.8);
  // a skirt of pleats, plum outside and gold where it turns over
  const pleat = (n: number, r0: number, r1: number, l: number, y: number, gap: number): [G[], G[]] => { const o: G[] = [], i2: G[] = []; for (let i = 0; i < n; i++) { const a = gap / 2 + ((Math.PI * 2 - gap) * i) / n, b = gap / 2 + ((Math.PI * 2 - gap) * (i + 0.5)) / n, c = gap / 2 + ((Math.PI * 2 - gap) * (i + 1)) / n, at = (q: number, r: number, yy: number): number[] => [Math.sin(q) * r, yy, Math.cos(q) * r]; o.push(...quad(at(a, r0, y), at(b, r0 * 1.15, y), at(b, r1 * 1.1, y - l), at(a, r1 * 0.86, y - l * 0.94))); i2.push(...quad(at(b, r0 * 1.15, y), at(c, r0, y), at(c, r1 * 0.86, y - l * 0.94), at(b, r1 * 1.1, y - l))); } return [o, i2]; };
  { const [a, b] = pleat(11, 0.17, 0.5, 0.86, 0.1, 0.5); put(h, 'hips', plum, ...a); put(h, 'hips', gold, ...b); } put(h, 'hips', dark, crease(new THREE.OctahedronGeometry(0.17, 0)));
  // the chest: a kite, and the two flaps that make a collar of it
  put(h, 'spine', plum, ...both([0, -0.06, 0.13], [0.27, 0.36, 0.03], [0, 0.46, 0.17]), ...both([0, -0.06, -0.1], [0, 0.44, -0.16], [0.27, 0.36, 0.03]), ...both([0, -0.06, 0.13], [0, -0.06, -0.1], [0.27, 0.36, 0.03]), ...both([0, 0.46, 0.17], [0.27, 0.36, 0.03], [0, 0.44, -0.16])); put(h, 'spine', gold, ...both([0, 0.06, 0.165], [0.07, 0.5, 0.2], [0.3, 0.44, 0.05]), ...both([0, 0.02, 0.15], [0.05, 0.2, 0.17], [0, 0.34, 0.2])); put(h, 'spine', cream, ...both([0, 0.3, 0.19], [0.05, 0.5, 0.21], [0, 0.46, 0.215]));
  // shoulders like a paper boat turned over, and a cape that's all one crease
  put(h, 'spine', gold, ...both([0.2, 0.52, 0], [0.62, 0.36, 0.03], [0.34, 0.27, 0.23]), ...both([0.2, 0.52, 0], [0.34, 0.27, -0.23], [0.62, 0.36, 0.03])); put(h, 'spine', plum, ...both([0.18, 0.56, 0], [0.52, 0.5, 0.02], [0.3, 0.38, 0.2]), ...both([0.18, 0.56, 0], [0.3, 0.38, -0.2], [0.52, 0.5, 0.02]));
  { const cape = both([0, 0.5, -0.17], [0.3, 0.42, -0.14], [0.42, -0.72, -0.5]).concat(both([0, 0.5, -0.17], [0.42, -0.72, -0.5], [0.16, -0.95, -0.36])), lin = both([0, 0.5, -0.18], [0.16, -0.95, -0.36], [0, -0.7, -0.52]); put(h, 'spine', dark, ...cape); put(h, 'spine', gold, ...lin); }
  // the head's a helmet: you know the one, you've folded it out of newspaper
  put(h, 'head', cream, crease(new THREE.OctahedronGeometry(0.115, 0).scale(1, 1.3, 1).translate(0, 0.11, 0.01))); put(h, 'head', red, ...both([0.012, 0.125, 0.112], [0.085, 0.15, 0.06], [0.03, 0.105, 0.112])); put(h, 'head', plum, ...both([0, 0.5, -0.02], [0.23, 0.14, -0.02], [0, 0.2, 0.17]), ...both([0, 0.5, -0.02], [0, 0.1, -0.2], [0.23, 0.14, -0.02])); put(h, 'head', gold, ...both([0, 0.17, 0.185], [0.25, 0.1, 0], [0, 0.29, 0.15]), ...both([0.05, 0.27, 0.15], [0.17, 0.2, 0.08], [0.44, 0.66, 0.05]), ...both([0.05, 0.27, 0.15], [0.44, 0.66, 0.05], [0.12, 0.34, 0.1])); put(h, 'head', cream, tri([0, 0.2, 0.2], [0.06, 0.31, 0.16], [-0.06, 0.31, 0.16]));
  const spin = (r0: number, r1: number, l: number, y = 0): G => crease(new THREE.CylinderGeometry(r0, r1, l, 4).translate(0, y - l / 2, 0));
  for (const s of ['L', 'R'] as const) { const k = s === 'L' ? 1 : -1; put(h, `upperArm${s}`, plum, spin(0.085, 0.05, 0.3)); put(h, `foreArm${s}`, gold, ...both([0, 0.02, 0.05], [0.09, -0.06, 0], [0, -0.3, 0.03]), ...both([0, 0.02, -0.05], [0, -0.3, -0.03], [0.09, -0.06, 0])); put(h, `foreArm${s}`, plum, spin(0.05, 0.1, 0.22, -0.04)); put(h, `foreArm${s}`, cream, crease(new THREE.OctahedronGeometry(0.055, 0).translate(0, -0.33, 0))); put(h, `thigh${s}`, dark, spin(0.1, 0.06, 0.42)); put(h, `shin${s}`, gold, ...both([0, 0.04, 0.09], [0.08, -0.05, 0], [0, -0.42, 0.05])); put(h, `shin${s}`, plum, spin(0.07, 0.05, 0.42)); put(h, `shin${s}`, dark, tri([k * 0, -0.4, 0.02], [0.07, -0.475, -0.05], [0, -0.475, 0.28]), tri([0, -0.4, 0.02], [0, -0.475, 0.28], [-0.07, -0.475, -0.05])); }
  return { weapon: fan(h, 'R', arm, 1.55, 1.5, plum, dark, P('#e8c25a', '#ffb14a', 0.7), gold) };
}

const FROCKS = ['#b5574a', '#4f8a86', '#c08c2e', '#7a6494', '#5f8a55']; let nth = 0;
/** A paper doll, off a string of them. There's a brass pin at every joint, and nothing at all from the side. */
export function doll(h: Humanoid, put: Put, arm: Arm): Weapon {
  const c = inkMat({ color: FROCKS[nth++ % FROCKS.length] }), paper = inkMat({ color: '#eadfc4' }), brass = inkMat({ color: '#b08d3c', emissive: '#8a5a10', glow: 0.2 }), dk = inkMat({ color: '#26222e' }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.5 });
  /** Printed, with a white edge where nobody could be bothered to cut right up to the line. */
  const piece = (b: Bone, m: InkMat, p: XY[], o = 0.022): void => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; put(h, b, m, cut(p, 0, 0.022)); put(h, b, paper, cut(p.map(([x, y]): XY => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x + (dx / l) * o, y + (dy / l) * o]; }), 0, 0.012)); }; const round = (x: number, y: number, rx: number, ry: number, n = 16): XY[] => Array.from({ length: n }, (_, i): XY => { const a = (i / n) * 6.283; return [x + Math.sin(a) * rx, y + Math.cos(a) * ry]; }); const pin = (b: Bone, x = 0, y = 0, r = 0.03): void => put(h, b, brass, ni(new THREE.SphereGeometry(r, 10, 6).scale(1, 1, 0.9).translate(x, y, 0)));
  piece('spine', c, [[-0.13, -0.08], [-0.21, 0.36], [-0.09, 0.46], [0.09, 0.46], [0.21, 0.36], [0.13, -0.08]]); piece('hips', c, [[-0.12, 0.1], [-0.34, -0.42], [-0.22, -0.37], [-0.12, -0.43], [0, -0.38], [0.12, -0.43], [0.22, -0.37], [0.34, -0.42], [0.12, 0.1]]); put(h, 'spine', paper, cut([[-0.09, 0.45], [0, 0.32], [0.09, 0.45], [0.05, 0.47], [-0.05, 0.47]], 0, 0.03), ...[0.06, 0.16, 0.25].map((y) => cut(round(0, y, 0.018, 0.018, 8), 0, 0.03))); put(h, 'hips', paper, cut([[-0.235, -0.24], [0.235, -0.24], [0.26, -0.3], [-0.26, -0.3]], 0, 0.03));
  piece('head', dk, round(0, 0.17, 0.155, 0.175)); piece('head', dk, round(0, 0.35, 0.06, 0.055, 10)); put(h, 'head', paper, cut(round(0, 0.14, 0.115, 0.135), 0, 0.032)); for (const s of [1, -1]) put(h, 'head', red, ni(new THREE.BoxGeometry(0.02, 0.17, 0.044).rotateZ(s * 0.75).translate(0, 0.14, 0)));
  for (const s of ['L', 'R'] as const) { piece(`upperArm${s}`, c, [[-0.05, 0.03], [0.05, 0.03], [0.06, -0.3], [-0.06, -0.3]]); piece(`foreArm${s}`, paper, [[-0.035, 0.02], [0.035, 0.02], [0.03, -0.28], [0.05, -0.36], [0, -0.4], [-0.05, -0.36], [-0.03, -0.28]], 0); piece(`thigh${s}`, paper, [[-0.055, 0.03], [0.055, 0.03], [0.045, -0.43], [-0.045, -0.43]], 0); piece(`shin${s}`, dk, [[-0.045, 0.03], [0.045, 0.03], [0.04, -0.4], [0.12, -0.47], [-0.05, -0.47]]); pin(`upperArm${s}`); pin(`foreArm${s}`, 0, 0, 0.024); pin(`thigh${s}`); pin(`shin${s}`, 0, 0, 0.024); } pin('spine', 0, 0.45, 0.024);
  // the bit you'd have folded over to hang a dress on, and what she's found to hit you with: safety scissors, shut
  put(h, 'spine', paper, cut([[-0.2, 0.37], [-0.26, 0.5], [-0.14, 0.45]], 0, 0.014), cut([[0.2, 0.37], [0.14, 0.45], [0.26, 0.5]], 0, 0.014)); const e = inkMat({ color: '#c9ccd2' }), hd = inkMat({ color: '#a83a2c' });
  return arm(h, 'R', [[e, [cut([[-0.05, -0.15], [0.05, -0.15], [0.045, -0.95], [0, -1.02], [-0.045, -0.95]], 0, 0.03)]], [hd, [-1, 1].map((s) => ni(new THREE.TorusGeometry(0.075, 0.022, 6, 16).translate(s * 0.075, 0, 0)))], [brass, [ni(new THREE.SphereGeometry(0.035, 10, 6).translate(0, -0.2, 0))]]], 0.2, 1, e);
}

const WASHI = ['#c4604e', '#4c7fa0', '#d3a13c', '#6f9a72', '#8a6aa0']; let flown = 0;
/** One of a thousand. You know what they say about a thousand. */
export function makeCrane(his = false): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const mat = inkMat({ color: his ? '#6a3560' : WASHI[flown++ % WASHI.length], pattern: 'page', side: THREE.DoubleSide }), pale = inkMat({ color: his ? '#cf9f35' : '#e9dfc4', side: THREE.DoubleSide, emissive: his ? '#8a5a10' : undefined, glow: his ? 0.3 : 0 }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 2 }); const root = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(); root.add(body); const add = (g: THREE.Group, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; g.add(x); };
  add(body, mat, ...both([0, 0.12, 0], [0.13, 0, 0.02], [0, -0.13, 0.26]), ...both([0, 0.12, 0], [0, -0.13, -0.26], [0.13, 0, 0.02]), ...both([0, -0.13, 0.26], [0.13, 0, 0.02], [0, -0.13, -0.26])); add(body, mat, ...both([0, -0.06, -0.2], [0.05, 0.02, -0.16], [0, 0.42, -0.72])); add(body, pale, ...both([0, -0.1, -0.24], [0.02, -0.02, -0.2], [0, 0.36, -0.7]));
  neck.position.set(0, -0.04, 0.2); body.add(neck); add(neck, mat, ...both([0, -0.05, 0], [0.05, 0.04, -0.03], [0, 0.55, 0.4]), ...both([0, 0.08, -0.04], [0, 0.55, 0.4], [0.05, 0.04, -0.03])); add(neck, pale, ...both([0, 0.56, 0.4], [0.05, 0.5, 0.42], [0, 0.4, 0.72])); add(neck, red, ...[-1, 1].map((s) => ni(new THREE.SphereGeometry(0.022, 8, 6).translate(s * 0.035, 0.5, 0.47))));
  const wings = [-1, 1].map((s) => { const g = new THREE.Group(), out = new THREE.Group(), x = (v: number[][]) => v.map(([a, b, c]) => [a * s, b, c]); add(g, mat, tri(...x([[0, 0, 0.24], [0.5, 0.03, 0.16], [0.48, 0, -0.22]])), tri(...x([[0, 0, 0.24], [0.48, 0, -0.22], [0, 0, -0.24]]))); out.position.set(s * 0.49, 0.01, 0); add(out, pale, tri(...x([[0, 0.02, 0.16], [0.62, 0, -0.14], [0, -0.01, -0.22]]))); g.add(out); g.position.set(s * 0.05, 0.07, 0); body.add(g); return { g, out }; }); let y = 0.3, rx = 0, a = 0;
  return { root, mat, pose({ state, t, wind, hit, tm, dt }) {
    const at = state === 'attack', w = at && t < wind, st = at && t >= wind && t < hit + 0.12, dn = state === 'dead' || state === 'broken', k = Math.min(1, dt * 9), dv = state === 'dive'; const to = dn ? 1.1 : dv || st ? 0.12 : w ? 1.15 : state === 'idle' ? 1.2 + Math.sin(tm * 1.6) * 0.05 : Math.sin(tm * 9) * 0.75; a += (to - a) * Math.min(1, dt * 20); wings[1].g.rotation.z = a; wings[0].g.rotation.z = -a; const o = dn ? 0.6 : state === 'idle' ? 0.35 : dv || st ? -0.1 : Math.sin(tm * 9 - 0.9) * 0.6; wings[1].out.rotation.z = o; wings[0].out.rotation.z = -o;
    y += ((dn ? 0.18 : state === 'idle' ? 0.2 : w ? 2.3 : st ? 0.95 : 1.45 + Math.sin(tm * 9 + 1.6) * 0.09) - y) * k; rx += ((dn ? 0.2 : w ? -0.6 : st ? 0.62 : dv ? 0.1 : 0.05) - rx) * k; body.position.y = y; body.rotation.set(rx, 0, dn ? 0.7 : state === 'chase' ? Math.sin(tm * 1.7) * 0.22 : 0); neck.rotation.x = w ? -0.5 : st || dv ? 0.55 : Math.sin(tm * 2.2) * 0.08;
  } };
}
