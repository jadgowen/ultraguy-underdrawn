// How the solids get drawn: the materials, and the bits of gothic that everything's made of.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkMat } from '../render/ink';
import type { Solid } from './kit';

export type G = THREE.BufferGeometry;
export const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
export const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): G => ni(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
let seed = 7; export const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

export const MATS = {
  stone: inkMat({ color: '#8d8494', pattern: 'stone', world: true }), flag: inkMat({ color: '#a49a94', pattern: 'flag', world: true }), wood: inkMat({ color: '#b08d50', pattern: 'wood', world: true }), dark: inkMat({ color: '#4a4456', world: true }),
  pale: inkMat({ color: '#bcb09a', world: true }), page: inkMat({ color: '#d2c5a5', pattern: 'page', world: true, side: THREE.DoubleSide }), hole: inkMat({ color: '#14111b', world: true }), glow: inkMat({ color: '#6b4a18', emissive: '#ffb14a', glow: 1.1, world: true }),
  book1: inkMat({ color: '#5d3b42', world: true }), book2: inkMat({ color: '#3f4c5c', world: true }), book3: inkMat({ color: '#6b5b3c', world: true }), lead: inkMat({ color: '#2a2733', world: true }), yellow: inkMat({ color: '#a8873e', world: true }), pink: inkMat({ color: '#9c7476', world: true }), iron: inkMat({ color: '#35313f', world: true }),
  wash1: inkMat({ color: '#8c9bc0', pattern: 'wash', world: true }), wash2: inkMat({ color: '#b48aa4', pattern: 'wash', world: true }), wash3: inkMat({ color: '#86a89c', pattern: 'wash', world: true }), sand: inkMat({ color: '#aaa6a8', pattern: 'wash', world: true }), brick: inkMat({ color: '#85605a', pattern: 'stone', world: true }), belt: inkMat({ color: '#2f2b38', world: true }), crumbs: inkMat({ color: '#b98488', world: true }), blue: inkMat({ color: '#3c5f9c', pattern: 'wash', world: true }), petal: inkMat({ color: '#b0486c', pattern: 'wash', world: true, side: THREE.DoubleSide }),
  gravel: inkMat({ color: '#c98a9c', pattern: 'wash', world: true }), ceram: inkMat({ color: '#b89cc0', pattern: 'stone', world: true }), slate2: inkMat({ color: '#5a4a8c', world: true }), weed: inkMat({ color: '#3f9a6a', world: true, side: THREE.DoubleSide }), weed2: inkMat({ color: '#a03f6a', world: true, side: THREE.DoubleSide }), peb1: inkMat({ color: '#4f9fd0', world: true }), peb2: inkMat({ color: '#e6d8c8', world: true }), peb3: inkMat({ color: '#e07a96', world: true }),
  strip: inkMat({ color: '#d9d2c0', pattern: 'dots', world: true }), press: inkMat({ color: '#17141c', world: true }), blank: inkMat({ color: '#efe9da', world: true }), grey: inkMat({ color: '#8d8a8c', pattern: 'dots', world: true }), sunday: inkMat({ color: '#8fc06a', pattern: 'dots', world: true }),
  lawn: inkMat({ color: '#5aa84f', pattern: 'wax', world: true }), floorx: inkMat({ color: '#c79a64', pattern: 'wax', world: true }), wallx: inkMat({ color: '#d8584a', pattern: 'wax', world: true }), enam2: inkMat({ color: '#dfe3e2', world: true }), sheet: inkMat({ color: '#e6dcc4', world: true }), waxb: inkMat({ color: '#3f7fd0', pattern: 'wax', world: true }), waxy: inkMat({ color: '#eec22c', pattern: 'wax', world: true }), waxr: inkMat({ color: '#d8372c', pattern: 'wax', world: true }), waxg: inkMat({ color: '#3f9e4d', pattern: 'wax', world: true }), waxp: inkMat({ color: '#8a55b8', pattern: 'wax', world: true }), waxn: inkMat({ color: '#8a5a34', pattern: 'wax', world: true }),
  gboard: inkMat({ color: '#2c443a', pattern: 'wash', world: true }), chalkw: inkMat({ color: '#e8eee6', emissive: '#c8d8cc', glow: 0.42, world: true }), chalkp: inkMat({ color: '#f0a4b2', emissive: '#c06a7a', glow: 0.4, world: true }), chalky: inkMat({ color: '#f0de88', emissive: '#b09a40', glow: 0.4, world: true }), chalkb: inkMat({ color: '#a0c8e8', emissive: '#4f80a8', glow: 0.4, world: true }), gboard2: inkMat({ color: '#38564a', pattern: 'wash', world: true }),
  studio: inkMat({ color: '#6d6a78', world: true }), backing: inkMat({ color: '#a58a5e', pattern: 'wood', world: true }), tube: inkMat({ color: '#3a4058', world: true }), mapsea: inkMat({ color: '#2f5f9c', world: true }), valve: inkMat({ color: '#d8a868', emissive: '#ff8a2a', glow: 0.9, world: true }), tally: inkMat({ color: '#d8301c', emissive: '#ff2a1c', glow: 1.1, world: true }), beige: inkMat({ color: '#c8b48c', world: true }), sofa: inkMat({ color: '#b8683a', world: true }),
  night: inkMat({ color: '#4a4666', pattern: 'wood', world: true }), nightw: inkMat({ color: '#2c2f58', world: true }), quilt: inkMat({ color: '#8a5a78', pattern: 'page', world: true }), quilt2: inkMat({ color: '#5a6fa0', pattern: 'page', world: true }), quilt3: inkMat({ color: '#b88a58', pattern: 'page', world: true }), linen: inkMat({ color: '#d8a878', emissive: '#a0501c', glow: 0.22, pattern: 'page', world: true }), shadow: inkMat({ color: '#17142a', world: true }), shadow2: inkMat({ color: '#231f3c', world: true }), pillow: inkMat({ color: '#b8b4cc', world: true }),
  damask: inkMat({ color: '#6e2f3c', pattern: 'page', world: true }), marble: inkMat({ color: '#c9c4bc', world: true }), leaf: inkMat({ color: '#c99a2e', emissive: '#8a5a10', glow: 0.25, world: true }), 
  red: inkMat({ color: '#b5402f', world: true }), cobalt: inkMat({ color: '#3f70a6', world: true }), yell: inkMat({ color: '#d2a336', world: true }), green: inkMat({ color: '#4f8a5a', world: true }), rug: inkMat({ color: '#8f4a48', pattern: 'page', world: true }), card: inkMat({ color: '#b48d5e', pattern: 'page', world: true }), film: inkMat({ color: '#3a3346', world: true }), screen: inkMat({ color: '#d8d2c2', emissive: '#fff0cc', glow: 0.5, world: true }),
  bit: inkMat({ color: '#2a2550', world: true }), neon: inkMat({ color: '#2f3fa8', emissive: '#1c2a9a', glow: 0.35, world: true }), cyan: inkMat({ color: '#6fe8ff', emissive: '#3fd0ff', glow: 1.5, world: true }), magen: inkMat({ color: '#ff6ab0', emissive: '#ff3a90', glow: 1.3, world: true }), lime: inkMat({ color: '#a8e060', emissive: '#7ac020', glow: 1.1, world: true }), board: inkMat({ color: '#4a3f8c', world: true }),
  enam: inkMat({ color: '#7f9a8c', pattern: 'page', world: true }), snow: inkMat({ color: '#dfe5ee', pattern: 'wash', world: true }), ice: inkMat({ color: '#9fc4da', emissive: '#4a86a8', glow: 0.12, pattern: 'wash', world: true }), ginger: inkMat({ color: '#b87a48', pattern: 'page', world: true }), fir: inkMat({ color: '#3f6a52', world: true }), icing: inkMat({ color: '#f2f0f4', world: true }),
  book4: inkMat({ color: '#7a3a2a', world: true }), book5: inkMat({ color: '#4c5a46', world: true }), gilt: inkMat({ color: '#b08d3c', world: true }), cutmat: inkMat({ color: '#4d7a68', world: true }), matline: inkMat({ color: '#a9c4ac', world: true }), redmark: inkMat({ color: '#7a1a10', emissive: '#ff2a1c', glow: 0.35, world: true }),
};
export type K = keyof typeof MATS;
/** A picture on a wall: a gilt frame, and a few flat shapes that will have to do for what's in it. */
export function hang(d: string, a: number, y: number, p: number, w: number, h: number): void { const f = (x0: number, x1: number, y0: number, y1: number, z: number, z0 = 0) => face(ni(new THREE.BoxGeometry(x1 - x0, y1 - y0, z - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z + z0) / 2)), d, a, y, p); const t = 0.16 + Math.min(w, h) * 0.05; put('gilt', f(-w / 2 - t, w / 2 + t, h / 2, h / 2 + t, 0.16), f(-w / 2 - t, w / 2 + t, -h / 2 - t, -h / 2, 0.16), f(-w / 2 - t, -w / 2, -h / 2, h / 2, 0.16), f(w / 2, w / 2 + t, -h / 2, h / 2, 0.16)); const ks: K[] = ['wash1', 'wash2', 'wash3', 'blue', 'sand', 'book5', 'book3']; const c = () => ks[Math.floor(rnd() * ks.length)]; put(c(), f(-w / 2, w / 2, -h / 2, h / 2, 0.05)); if (rnd() < 0.55) { const q = -h / 2 + h * (0.25 + rnd() * 0.3); put(c(), f(-w / 2, w / 2, -h / 2, q, 0.07)); for (let i = 0; i < 3; i++) { const x = (rnd() - 0.5) * w * 0.7, b = w * (0.05 + rnd() * 0.1); put(i ? 'petal' : 'pale', f(x - b, x + b, q - h * 0.05, q + h * (0.1 + rnd() * 0.25), 0.085)); } } else { put(c(), face(ni(new THREE.SphereGeometry(1, 14, 10).scale(w * 0.2, h * 0.2, 0.05).translate(0, h * 0.14, 0.06)), d, a, y, p)); put('book4', f(-w * 0.3, w * 0.3, -h / 2, -h * 0.08, 0.09)); } }
const bag = new Map<K, G[]>(); export const put = (k: K, ...g: G[]): void => { let l = bag.get(k); if (!l) bag.set(k, (l = [])); l.push(...g); };

export function arch(w: number, h: number, grow = 0): THREE.Shape { // a pointed window, foot at the origin
  const a = w / 2 + grow, t = h + grow * 1.4, sp = h * 0.62; const s = new THREE.Shape(); s.moveTo(-a, -grow); s.lineTo(-a, sp); s.quadraticCurveTo(-a * 0.92, sp + (t - sp) * 0.62, 0, t); s.quadraticCurveTo(a * 0.92, sp + (t - sp) * 0.62, a, sp); s.lineTo(a, -grow); s.closePath(); return s;
}
/** Turns something made facing +Z so it faces along a wall's normal, and stands it there. */
export const face = (g: G, d: string, a: number, y: number, p: number): G => { const r = { N: 0, S: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[d as 'N']; g.rotateY(r); return d === 'N' || d === 'S' ? g.translate(a, y, p) : g.translate(p, y, a); };
export function windowOn(d: string, a: number, y: number, p: number, w: number, h: number, lit: boolean): void {
  const outer = arch(w, h, 0.16); outer.holes.push(new THREE.Path(arch(w, h).getPoints(8)));
  put('pale', face(ni(new THREE.ExtrudeGeometry(outer, { depth: 0.16, bevelEnabled: false, curveSegments: 8 })), d, a, y, p));
  put(lit ? 'glow' : 'hole', face(ni(new THREE.ShapeGeometry(arch(w, h), 8).translate(0, 0, 0.03)), d, a, y, p));
  const m = 0.035; put('iron', face(ni(new THREE.BoxGeometry(m * 2, h * 0.95, 0.07).translate(0, h * 0.475, 0.06)), d, a, y, p), face(ni(new THREE.BoxGeometry(w, m * 2, 0.07).translate(0, h * 0.34, 0.06)), d, a, y, p), face(ni(new THREE.BoxGeometry(w, m * 2, 0.07).translate(0, h * 0.62, 0.06)), d, a, y, p));
  put('pale', face(ni(new THREE.BoxGeometry(w + 0.6, 0.14, 0.34).translate(0, -0.2, 0.12)), d, a, y, p));
}
/** A pencil, point up, at x,z. */
export function spire(x: number, y: number, z: number, r: number, h: number): void {
  put('yellow', ni(new THREE.CylinderGeometry(r, r, h, 6).translate(x, y + h / 2, z))); put('iron', ni(new THREE.CylinderGeometry(r * 1.1, r * 1.1, r * 0.9, 6).translate(x, y + r * 0.45, z)), ni(new THREE.CylinderGeometry(r * 1.06, r * 1.06, r * 0.2, 6).translate(x, y + h * 0.7, z)));
  put('pale', ni(new THREE.ConeGeometry(r, r * 4.4, 6).translate(x, y + h + r * 2.2, z))); put('lead', ni(new THREE.ConeGeometry(r * 0.35, r * 1.54, 6).translate(x, y + h + r * 3.65, z)));
}
export function facade(b: Solid, d: string, floorY: number): void {
  const ns = d === 'N' || d === 'S', a0 = ns ? b.x0 : b.z0, a1 = ns ? b.x1 : b.z1, p = d === 'N' ? b.z1 : d === 'S' ? b.z0 : d === 'E' ? b.x1 : b.x0, s = d === 'N' || d === 'E' ? 1 : -1;
  const at = (u0: number, u1: number, y0: number, y1: number, o0: number, o1: number): G => { const q0 = Math.min(p + s * o0, p + s * o1), q1 = Math.max(p + s * o0, p + s * o1); return ns ? box(u0, u1, y0, y1, q0, q1) : box(q0, q1, y0, y1, u0, u1); };
  const len = a1 - a0, n = Math.max(1, Math.round(len / 4.4)), w = len / n;
  put('pale', at(a0, a1, b.y1 - 0.5, b.y1, 0, 0.35), at(a0, a1, b.y1 - 0.85, b.y1 - 0.62, 0, 0.2), at(a0, a1, floorY + 4.6, floorY + 4.85, 0, 0.18)); put('dark', at(a0, a1, floorY, floorY + 0.5, 0, 0.12));
  for (let i = 0; i <= n; i++) { const c = Math.min(a1 - 0.35, Math.max(a0 + 0.35, a0 + w * i)); put('stone', at(c - 0.32, c + 0.32, floorY, b.y1 - 0.9, 0, 0.34)); put('pale', at(c - 0.4, c + 0.4, b.y1 - 1.5, b.y1 - 1.2, 0, 0.45)); if (b.y1 > floorY + 9 && i % 2 === 0) { const x = ns ? c : p + s * 0.05, z = ns ? p + s * 0.05 : c; spire(x, b.y1, z, 0.26, 2 + rnd() * 1.6); } }
  for (let i = 0; i < n; i++) { const c = a0 + w * (i + 0.5); const o = ns ? c : c; for (let y = floorY + 1.4, k = 0; y + 3.2 < b.y1 - 0.6; y += 4.4, k++) { const lit = k > 0 && rnd() < 0.16; if (k > 0 || rnd() < 0.7) windowOn(d, o, y, p, 1.5, k ? 2.8 : 2.4, lit); } }
}


/** A wall of books, each as tall as he is. */
export function shelf(b: Solid, d: string, y0 = 3): void {
  const ns = d === 'N' || d === 'S', a0 = ns ? b.x0 : b.z0, a1 = ns ? b.x1 : b.z1, p = d === 'N' ? b.z1 : d === 'S' ? b.z0 : d === 'E' ? b.x1 : b.x0, s = d === 'N' || d === 'E' ? 1 : -1;
  const at = (u0: number, u1: number, v0: number, v1: number, o: number): G => { const q0 = Math.min(p, p + s * o), q1 = Math.max(p, p + s * o); return ns ? box(u0, u1, v0, v1, q0, q1) : box(q0, q1, v0, v1, u0, u1); };
  const H = 2.7, n = Math.max(1, Math.round((b.y1 - y0) / H)), h = (b.y1 - y0) / n; const ks: K[] = ['book1', 'book2', 'book3', 'book4', 'book5', 'book1', 'book2'];
  for (let i = 0; i < n; i++) {
    const y = y0 + i * h; put('dark', at(a0, a1, y, y + 0.16, 0.34)); let u = a0 + 0.1;
    while (u < a1 - 0.3) { if (rnd() < 0.06) { u += 0.5 + rnd() * 0.7; continue; } const w = Math.min(a1 - 0.05 - u, 0.32 + rnd() * 0.5), t = Math.min(h - 0.3, h * (0.62 + rnd() * 0.27)), k = ks[Math.floor(rnd() * ks.length)], o = 0.2 + rnd() * 0.1; put(k, at(u, u + w - 0.03, y + 0.16, y + 0.16 + t, o)); if (rnd() < 0.55) { const g = y + 0.16 + t * (0.7 + rnd() * 0.12); put('gilt', at(u, u + w - 0.03, g, g + 0.07, o + 0.02), at(u, u + w - 0.03, y + 0.4, y + 0.45, o + 0.02)); } u += w; }
  }
  put('dark', at(a0, a1, b.y1 - 0.02, b.y1 + 0.2, 0.42)); for (let u = a0; u <= a1 + 0.01; u += (a1 - a0) / Math.max(1, Math.round((a1 - a0) / 6))) put('dark', at(Math.max(a0, u - 0.12), Math.min(a1, u + 0.12), y0, b.y1, 0.36));
}
/** Everything put down since the last time, as one mesh a material. */
export function flush(group: THREE.Group): void { for (const [k, gs] of bag) { const m = new THREE.Mesh(mergeGeometries(gs), MATS[k]); m.castShadow = k !== 'page' && k !== 'glow' && k !== 'matline'; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); } bag.clear(); }
export function solid(b: Solid): void {
  if (b.m === 'book') { // a pile of books filling the box
    let y = b.y0; const ks: K[] = ['book1', 'book2', 'book3']; while (y < b.y1 - 0.02) { const h = Math.min(b.y1 - y, 0.16 + rnd() * 0.2), i = rnd() * 0.16, j = rnd() * 0.16, k = ks[Math.floor(rnd() * 3)]; put(k, box(b.x0 + i, b.x1 - j, y, y + 0.025, b.z0 + j, b.z1 - i), box(b.x0 + i, b.x1 - j, y + h - 0.025, y + h, b.z0 + j, b.z1 - i), box(b.x0 + i, b.x0 + i + 0.05, y, y + h, b.z0 + j, b.z1 - i)); put('pale', box(b.x0 + i + 0.05, b.x1 - j - 0.06, y + 0.025, y + h - 0.025, b.z0 + j + 0.05, b.z1 - i - 0.05)); y += h; } return;
  }
  if (b.m === 'crumbs') { for (let i = 0; i < 46; i++) { const k = rnd(), q = 0.16 + rnd() * 0.24, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; put('crumbs', ni(new THREE.IcosahedronGeometry(q, 0).scale(1, 0.7, 1.4).rotateY(rnd() * 6).translate(cx + (rnd() - 0.5) * (b.x1 - b.x0) * (1 - k * 0.6), b.y0 + k * (b.y1 - b.y0 - 0.15) + 0.08, cz + (rnd() - 0.5) * (b.z1 - b.z0) * (1 - k * 0.6)))); } return; }
  if (b.m !== 'none') put(b.m as K, box(b.x0, b.x1, b.y0, b.y1, b.z0, b.z1));
  if (b.deco?.startsWith('shelf')) shelf(b, b.deco.slice(-1), b.floor ?? 3); else if (b.deco) facade(b, b.deco.slice(-1), b.floor ?? (b.z0 >= 98 ? 9 : b.y1 === 16 && b.z0 === 57 ? 9 : 3));
}
/** Loose sheets, lying about. */
export function litter(n: number, x0: number, x1: number, y: number, z0: number, z1: number): void { for (let i = 0; i < n; i++) put('page', ni(new THREE.PlaneGeometry(0.3, 0.42).rotateX(-Math.PI / 2 + (rnd() - 0.5) * 0.15).rotateY(rnd() * 6).translate(x0 + rnd() * (x1 - x0), y + 0.03 + rnd() * 0.02, z0 + rnd() * (z1 - z0)))); }
