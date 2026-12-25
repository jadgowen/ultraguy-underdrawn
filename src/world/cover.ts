// What's in the way of something thrown: not the boxes your feet go by, but everything that's been drawn. It's gone
// through a bit at a time, a room ahead of him, so that nobody ever waits for it.
import * as THREE from 'three';
import { MATS, type K } from './brush';
import type { Prop } from './props';

/** Things you can see and throw through. */
const THIN: K[] = ['weed', 'weed2', 'shadow' as K];
const C = 2, FAR = 46, P = new THREE.Vector3(), A = new THREE.Vector3(), D = new THREE.Vector3(), T0 = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), RAY = new THREE.Ray();
const key = (i: number, j: number): number => (i + 20000) * 65536 + j + 20000;
/** Something that won't keep still: looked at where it is, when it's asked about. */
interface Mover { m: THREE.Mesh; r: number; c: THREE.Vector3; inv: THREE.Matrix4; at: number }
interface Sheet { m: THREE.Mesh; box: THREE.Box3; at: number; done: boolean }

/** A thing that was there, and isn't: which bits of what, and where they were. */
export interface Scoop { n: number[]; was: Float32Array }

export class Cover {
  private readonly sheets: Sheet[] = []; private readonly grid = new Map<number, number[]>(); private tri = new Float32Array(9 * 4096); private n = 0; private mark = new Uint32Array(4096); private turn = 0; /** Whose each of them is, and where in it. */ private whose = new Uint16Array(4096); private where = new Uint32Array(4096); private now = 0;
  private readonly movers: Mover[] = []; private close: Mover[] = []; private looked = -9; private clock = 0;
  constructor(root: THREE.Object3D) {
    const thin = new Set<THREE.Material>(THIN.map((k) => MATS[k])), known = new Set<THREE.Material>(Object.values(MATS)); root.updateMatrixWorld(true); const one = new THREE.Matrix4();
    root.traverse((o) => { if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || !(o.material instanceof THREE.MeshStandardMaterial) || o.material.transparent || thin.has(o.material) || !o.geometry.attributes.position) return; o.geometry.computeBoundingBox();
      /* anything that's been put somewhere might not stay there */ if (!known.has(o.material) || !o.matrixWorld.equals(one)) { const b = o.geometry.boundingBox!, c = b.getCenter(new THREE.Vector3()); this.movers.push({ m: o, r: b.max.distanceTo(b.min) / 2, c, inv: new THREE.Matrix4(), at: -1 }); return; } this.sheets.push({ m: o, box: o.geometry.boundingBox!.clone(), at: 0, done: false }); });
  }
  /** Once a frame. */
  tick(dt: number, x: number, z: number): void { this.clock += dt; if (this.clock - this.looked > 0.25) { this.looked = this.clock; this.close = this.movers.filter((q) => { P.copy(q.c).applyMatrix4(q.m.matrixWorld); if (Math.hypot(P.x - x, P.z - z) > 30 + q.r * q.m.matrixWorld.getMaxScaleOnAxis()) return false; for (let o: THREE.Object3D | null = q.m; o; o = o.parent) if (!o.visible) return false; return true; }); } this.work(x, z); }
  /** Gets on with whatever's near there. True once there's nothing left to do. */
  work(x: number, z: number, ms = 0.8): boolean {
    const t = performance.now(); for (let i = 0; i < this.sheets.length; i++) { const s = this.sheets[i]; if (s.done || x < s.box.min.x - FAR || x > s.box.max.x + FAR || z < s.box.min.z - FAR || z > s.box.max.z + FAR) continue; this.now = i; const g = s.m.geometry, p = g.attributes.position.array as ArrayLike<number>, ix = g.index?.array, c = ix ? ix.length : p.length / 3;
      while (s.at < c) { for (let e = Math.min(c, s.at + 384); s.at < e; s.at += 3) { const a = (ix ? ix[s.at] : s.at) * 3, b = (ix ? ix[s.at + 1] : s.at + 1) * 3, d = (ix ? ix[s.at + 2] : s.at + 2) * 3; this.put(p, a, b, d); } if (performance.now() - t > ms) return false; } s.done = true; }
    return true;
  }
  private put(p: ArrayLike<number>, a: number, b: number, d: number): void {
    const x0 = Math.min(p[a], p[b], p[d]), x1 = Math.max(p[a], p[b], p[d]), z0 = Math.min(p[a + 2], p[b + 2], p[d + 2]), z1 = Math.max(p[a + 2], p[b + 2], p[d + 2]); if (x1 - x0 > 260 || z1 - z0 > 260) return;
    if (this.n * 9 + 9 > this.tri.length) { const q = new Float32Array(this.tri.length * 2); q.set(this.tri); this.tri = q; const m = new Uint32Array(this.mark.length * 2); m.set(this.mark); this.mark = m; const u = new Uint16Array(m.length); u.set(this.whose); this.whose = u; const v = new Uint32Array(m.length); v.set(this.where); this.where = v; } this.whose[this.n] = this.now; /* if it's not all in a row it's shared, and can't be had out */ this.where[this.n] = b === a + 3 && d === a + 6 ? a : 0xffffffff; const o = this.n * 9; for (let k = 0; k < 3; k++) { this.tri[o + k] = p[a + k]; this.tri[o + 3 + k] = p[b + k]; this.tri[o + 6 + k] = p[d + k]; }
    for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = key(i, j); let l = this.grid.get(k); if (!l) this.grid.set(k, (l = [])); l.push(this.n); } this.n++;
  }
  /** Takes a whole thing out of the scenery. */
  scoop(p: Prop): Scoop {
    const [x0, x1, z0, z1] = p.all; while (!this.work((x0 + x1) / 2, (z0 + z1) / 2, 50)); const T = this.tri, of = new Set<THREE.Material>(p.mats.map((k) => MATS[k])), got = new Set<number>();
    for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) for (const n of this.grid.get(key(i, j)) ?? []) { if (got.has(n) || this.where[n] === 0xffffffff || !of.has(this.sheets[this.whose[n]].m.material as THREE.Material)) continue; const o = n * 9; let inn = true, up = false; for (let k = 0; k < 9 && inn; k += 3) { inn = T[o + k] >= x0 && T[o + k] <= x1 && T[o + k + 2] >= z0 && T[o + k + 2] <= z1 && T[o + k + 1] > p.y0 - 0.06 && T[o + k + 1] < p.y1 + 0.08; up ||= T[o + k + 1] > p.y0 + 0.05; } if (inn && up) got.add(n); }
    const n = [...got].sort((a, b) => this.where[a] - this.where[b]), was = new Float32Array(n.length * 9); n.forEach((q, i) => { was.set(T.subarray(q * 9, q * 9 + 9), i * 9); T.fill(0, q * 9, q * 9 + 9); }); this.redraw(n, null); return { n, was };
  }
  /** ...and puts it back. */
  mend(s: Scoop): void { s.n.forEach((q, i) => this.tri.set(s.was.subarray(i * 9, i * 9 + 9), q * 9)); this.redraw(s.n, s.was); }
  private redraw(n: number[], was: Float32Array | null): void {
    const by = new Map<number, number[]>(); n.forEach((q, i) => { let l = by.get(this.whose[q]); if (!l) by.set(this.whose[q], (l = [])); l.push(i); });
    for (const [w, l] of by) { const a = this.sheets[w].m.geometry.attributes.position as THREE.BufferAttribute, p = a.array as Float32Array; let from = -1, to = -1; const send = (): void => { if (from >= 0) a.addUpdateRange(from, to - from); }; for (const i of l) { const o = this.where[n[i]]; if (was) p.set(was.subarray(i * 9, i * 9 + 9), o); else for (let k = 3; k < 9; k++) p[o + k] = p[o + (k % 3)]; if (o - to > 900) { send(); from = o; } to = o + 9; } send(); a.needsUpdate = true; }
  }
  /** How far along that (0..1) there's something; 1 if there isn't. */
  ray(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
    const dx = bx - ax, dy = by - ay, dz = bz - az, T = this.tri; let best = 1; if (++this.turn > 4e9) { this.turn = 1; this.mark.fill(0); }
    // one square of the floor after another, along the line of it
    let i = Math.floor(ax / C), j = Math.floor(az / C); const si = Math.sign(dx), sj = Math.sign(dz), ti = si ? C / Math.abs(dx) : Infinity, tj = sj ? C / Math.abs(dz) : Infinity; let ni = si ? ((si > 0 ? (i + 1) * C : i * C) - ax) / dx : Infinity, nj = sj ? ((sj > 0 ? (j + 1) * C : j * C) - az) / dz : Infinity;
    for (let from = 0; from <= best; ) {
      const l = this.grid.get(key(i, j)); if (l) for (const n of l) { if (this.mark[n] === this.turn) continue; this.mark[n] = this.turn; const o = n * 9, ex = T[o + 3] - T[o], ey = T[o + 4] - T[o + 1], ez = T[o + 5] - T[o + 2], fx = T[o + 6] - T[o], fy = T[o + 7] - T[o + 1], fz = T[o + 8] - T[o + 2], px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-9) continue; const q = 1 / det, sx = ax - T[o], sy = ay - T[o + 1], sz = az - T[o + 2], u = (sx * px + sy * py + sz * pz) * q; if (u < 0 || u > 1) continue; const rx = sy * ez - sz * ey, ry = sz * ex - sx * ez, rz = sx * ey - sy * ex, v = (dx * rx + dy * ry + dz * rz) * q; if (v < 0 || u + v > 1) continue; const t = (fx * rx + fy * ry + fz * rz) * q; if (t >= 0 && t < best) best = t; }
      if (ni < nj) { from = ni; ni += ti; i += si; } else { from = nj; nj += tj; j += sj; } if (from === Infinity || from > 1) break;
    } return this.moving(ax, ay, az, bx, by, bz, best);
  }
  private moving(ax: number, ay: number, az: number, bx: number, by: number, bz: number, best: number): number {
    for (const q of this.close) {
      const w = q.m.matrixWorld, R = q.r * w.getMaxScaleOnAxis(); P.copy(q.c).applyMatrix4(w); const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1, k = Math.max(0, Math.min(1, ((P.x - ax) * dx + (P.y - ay) * dy + (P.z - az) * dz) / l2)); if ((ax + dx * k - P.x) ** 2 + (ay + dy * k - P.y) ** 2 + (az + dz * k - P.z) ** 2 > R * R) continue;
      if (q.at !== this.clock) { q.at = this.clock; q.inv.copy(w).invert(); } A.set(ax, ay, az).applyMatrix4(q.inv); D.set(bx, by, bz).applyMatrix4(q.inv).sub(A); const len = D.length(); if (len < 1e-6) continue; RAY.set(A, D.divideScalar(len)); if (!RAY.intersectsBox(q.m.geometry.boundingBox!)) continue;
      const p = q.m.geometry.attributes.position, ix = q.m.geometry.index, n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { T0.fromBufferAttribute(p, ix ? ix.getX(i) : i); T1.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1); T2.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2); if (RAY.intersectTriangle(T0, T1, T2, false, P)) best = Math.min(best, P.distanceTo(A) / len); }
    } return best;
  }
}
