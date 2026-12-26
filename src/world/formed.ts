// The drawing of whatever isn't a box: see shapes.ts, which says what's solid.
import * as THREE from 'three';
import { box, type G, type K, ni, put, waiting } from './brush';
import { drawn, type P2 } from './shapes';
import { holes } from './zones/nooks';

const shape = (p: readonly P2[]): THREE.Vector2[] => p.map(([x, z]) => new THREE.Vector2(x, z));
/** A line round the edge of something, so that you can see where it stops. */
function edge(t: K, p: readonly P2[], y: (i: number) => number, shut = true): void {
  for (let i = 0; i < p.length - (shut ? 0 : 1); i++) { const j = (i + 1) % p.length, [ax, az] = p[i], [bx, bz] = p[j], l = Math.hypot(bx - ax, bz - az); if (l < 0.02) continue; const a = y(i), b = y(j), g = new THREE.BoxGeometry(0.16, 0.14, l + 0.06); g.rotateX(-Math.atan2(b - a, l)).rotateY(Math.atan2(bx - ax, bz - az)).translate((ax + bx) / 2, (a + b) / 2 - 0.02, (az + bz) / 2); put(t, ni(g)); }
}
function quads(l: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3][]): G { const p: number[] = []; for (const [a, b, c, d] of l) for (const v of [a, b, c, a, c, d]) p.push(v.x, v.y, v.z); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
/** Two different things laid at exactly the same height fight over which of them you can see. So every sort of thing's a hair higher than the last, and all of them than a plain box: but not by as much as a mark that's painted on the floor. */
export const lift = (zone: string, m: string): number => 0.005 + 0.0025 * [...new Set(drawn.filter((d) => d.zone === zone).map((d) => d.m as string))].indexOf(m);
export function drawShapes(zone: string, trim: K): void {
  for (const d of drawn) if (d.zone === zone) {
    const m = d.m as K, up = lift(zone, m);
    if (d.k === 'flat') {
      const s = new THREE.Shape(shape(d.pts)); for (const h of d.holes) s.holes.push(new THREE.Path(shape(h))); put(m, ni(new THREE.ExtrudeGeometry(s, { depth: d.y1 - d.y0, bevelEnabled: false, steps: 1 }).rotateX(Math.PI / 2).translate(0, d.y1 + up, 0)));
      if (!d.plain) for (const p of [d.pts, ...d.holes]) edge(trim, p, () => d.y1 + up);
    } else if (d.k === 'sweep') {
      const V = (p: P2, y: number) => new THREE.Vector3(p[0], y + up, p[1]), out: Parameters<typeof quads>[0] = [];
      for (let i = 0; i + 1 < d.at.length; i++) { const a = d.at[i], b = d.at[i + 1], al = V(a.l, a.y), ar = V(a.r, a.y), bl = V(b.l, b.y), br = V(b.r, b.y), dn = (v: THREE.Vector3) => v.clone().setY(v.y - d.th); out.push([ar, al, bl, br], [dn(al), dn(ar), dn(br), dn(bl)], [al, dn(al), dn(bl), bl], [dn(ar), ar, br, dn(br)]); }
      const a = d.at[0], b = d.at[d.at.length - 1]; out.push([V(a.l, a.y), V(a.r, a.y), V(a.r, a.y - d.th), V(a.l, a.y - d.th)], [V(b.r, b.y), V(b.l, b.y), V(b.l, b.y - d.th), V(b.r, b.y - d.th)]); put(m, quads(out));
      if (!d.plain) for (const s of ['l', 'r'] as const) edge(trim, d.at.map((q) => q[s]), (i) => d.at[i].y + up, false);
    } else {
      const w = d.x1 - d.x0, l = d.z1 - d.z0, g = new THREE.PlaneGeometry(w, l, Math.ceil(w / 0.7), Math.ceil(l / 0.7)).rotateX(-Math.PI / 2).translate((d.x0 + d.x1) / 2, 0, (d.z0 + d.z1) / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, d.h(Math.min(d.x1, Math.max(d.x0, p.getX(i))), Math.min(d.z1, Math.max(d.z0, p.getZ(i)))) + up); g.computeVertexNormals(); put(m, ni(g));
    }
  }
}

type Bin = { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
/** What's left of something, once there's a hole through it. Null if it never came near. */
function bitten(g: G, b: Bin): G | null {
  if (!g.boundingBox) g.computeBoundingBox(); const q = g.boundingBox!; if (q.min.x >= b.x1 || q.max.x <= b.x0 || q.min.y >= b.y1 || q.max.y <= b.y0 || q.min.z >= b.z1 || q.max.z <= b.z0) return null;
  const src = g.index ? g.toNonIndexed() : g, names = Object.keys(src.attributes), at = names.map((n) => src.attributes[n]), w = at.map((a) => a.itemSize), W = w.reduce((a, c) => a + c, 0), P = w.slice(0, names.indexOf('position')).reduce((a, c) => a + c, 0), out: number[] = []; const row = (i: number): number[] => at.flatMap((a, j) => Array.from({ length: w[j] }, (_, k) => a.array[i * w[j] + k] as number));
  const keep = (p: number[][]): void => { for (let i = 1; i + 1 < p.length; i++) out.push(...p[0], ...p[i], ...p[i + 1]); };
  for (let i = 0; i < at[0].count; i += 3) { let p = [row(i), row(i + 1), row(i + 2)]; const far = (k: number, lo: number, hi: number): boolean => p.every((v) => v[P + k] <= lo) || p.every((v) => v[P + k] >= hi); if (far(0, b.x0, b.x1) || far(1, b.y0, b.y1) || far(2, b.z0, b.z1)) { keep(p); continue; }
    for (const [k, v, s] of [[0, b.x0, 1], [0, b.x1, -1], [1, b.y0, 1], [1, b.y1, -1], [2, b.z0, 1], [2, b.z1, -1]] as const) { const a: number[][] = [], c: number[][] = []; for (let j = 0; j < p.length; j++) { const m = p[j], n = p[(j + 1) % p.length], d = (m[P + k] - v) * s, e = (n[P + k] - v) * s; (d >= 0 ? a : c).push(m); if (d >= 0 !== e >= 0) { const t = d / (d - e), x = m.map((u, l) => u + (n[l] - u) * t); a.push(x); c.push(x); } } if (c.length > 2) keep(c); p = a; if (p.length < 3) break; } }
  const r = new THREE.BufferGeometry(); let o = 0; const n = out.length / W; names.forEach((nm, j) => { const arr = new Float32Array(n * w[j]); for (let i = 0; i < n; i++) for (let k = 0; k < w[j]; k++) arr[i * w[j] + k] = out[i * W + o + k]; r.setAttribute(nm, new THREE.BufferAttribute(arr, w[j])); o += w[j]; }); return r;
}
/** Wherever a wall's been knocked through, so's whatever was hung on it, or stood in front of it. Before anything's drawn that's meant to be there. */
export function knock(zone: string, group: THREE.Group): void {
  for (const h of holes) if (h.zone === zone) { const a = h.k * (h.x - (zone === 'mantel' ? 3.6 : 2.6)), c = h.k * (h.w + 0.8), b: Bin = { x0: Math.min(a, c), x1: Math.max(a, c), y0: h.y0 + 0.06, y1: h.y1, z0: h.z0, z1: h.z1 };
    for (const l of waiting()) for (let i = l.length - 1; i >= 0; i--) { const r = bitten(l[i], b); if (r) { if (r.attributes.position.count) l[i] = r; else l.splice(i, 1); } }
    group.updateMatrixWorld(true); group.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || !m.geometry.attributes.position || /* been done already, before it was all one thing */ m.geometry.attributes.position.count > 3000) return; const g = m.geometry.clone().applyMatrix4(m.matrixWorld), r = bitten(g, b); if (r?.attributes.position.count) { m.geometry = r.applyMatrix4(m.matrixWorld.clone().invert()); } else if (r) m.visible = false; }); }
}
/** And a frame round each, so that you can tell somebody meant it. */
export function frames(zone: string, t: K): void { for (const h of holes) if (h.zone === zone) for (const x of [h.x - 0.09, h.w + 0.02]) { const a = Math.min(h.k * x, h.k * (x + 0.12)), b = a + 0.12, y = h.y1; put(t, box(a, b, h.y0, y, h.z0 - 0.24, h.z0), box(a, b, h.y0, y, h.z1, h.z1 + 0.24), box(a, b, y, y + 0.24, h.z0 - 0.24, h.z1 + 0.24)); } }
