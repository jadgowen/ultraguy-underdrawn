// A telephone cord, which hasn't got any opinions of its own until somebody swings it.
import * as THREE from 'three';

const N = 15, STEP = 1 / 120, RINGS = 112, SIDES = 5, HIST = 24, V = new THREE.Vector3(), W = new THREE.Vector3(), A = new THREE.Vector3(), T = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), DOWN = new THREE.Vector3(0, -1, 0);
export class Cord {
  /** How long it hangs, and how far it goes. */ readonly geo = new THREE.BufferGeometry(); private readonly p = Array.from({ length: N + 1 }, () => new THREE.Vector3()); private readonly was = Array.from({ length: N + 1 }, () => new THREE.Vector3()); private readonly dirs = Array.from({ length: HIST }, () => new THREE.Vector3(0, -1, 0)); private left = 0; private fresh = true; /** How much of it's in it. */ taut = 0;
  constructor(readonly group: THREE.Group, readonly end: THREE.Group, readonly hang: number, readonly full: number, readonly thick: number, private readonly tail: number) {
    const n = (RINGS + 1) * SIDES, ix: number[] = []; for (let i = 0; i < RINGS; i++) for (let k = 0; k < SIDES; k++) { const a = i * SIDES + k, b = i * SIDES + ((k + 1) % SIDES); ix.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
    this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.geo.setIndex(ix); for (let i = 0; i <= N; i++) this.p[i].set(0, -0.12 - (i / N) * hang, 0); this.skin(M.identity());
  }
  /** Where along it, in the world: nought's his hand, and one's what hits you. */
  at(k: number, out: THREE.Vector3): THREE.Vector3 { if (this.fresh) return this.group.localToWorld(out.set(0, -0.12 - k * (this.hang + this.tail), 0)); if (k >= 1) return out.copy(this.p[N]).add(V.subVectors(this.p[N], this.p[N - 1]).normalize().multiplyScalar(this.tail)); const f = k * N, i = Math.floor(f); return out.lerpVectors(this.p[i], this.p[i + 1], f - i); }
  /** `pull`: how hard he's swinging it. `aim`: that way, whatever his hand's doing. `lag`: how late the far end is. `ground`: what it lies on. `who`: whoever it oughtn't to go through. */
  update(dt: number, pull: number, ground: number, who: { x: number; y: number; z: number; r: number; h: number } | null, aim?: THREE.Vector3, lag = 7): void {
    if (dt <= 0) return; this.group.updateWorldMatrix(true, false); const m = this.group.matrixWorld, s = V.setFromMatrixColumn(m, 1).length(), p = this.p, was = this.was; A.set(0, -0.12, 0).applyMatrix4(m); T.set(0, -1, 0).transformDirection(m); if (aim) T.copy(aim).normalize();
    if (this.fresh || dt > 0.5 || p[0].distanceTo(A) > 2.5) { this.fresh = false; for (let i = 0; i <= N; i++) { p[i].copy(A).addScaledVector(DOWN, (i / N) * this.hang * s); if (p[i].y < ground + 0.05) { p[i].x += (ground + 0.05 - p[i].y) * 0.7; p[i].y = ground + 0.05; } was[i].copy(p[i]); } for (const d of this.dirs) d.copy(T); this.left = 0; }
    this.left = Math.min(0.1, this.left + dt); const steps = Math.floor(this.left / STEP), from = W.copy(p[0]).clone(); this.left -= steps * STEP;
    for (let n = 1; n <= steps; n++) {
      p[0].lerpVectors(from, A, n / steps); was[0].copy(p[0]); this.dirs.unshift(this.dirs.pop()!.copy(T)); this.taut += (pull - this.taut) * Math.min(1, STEP * (pull > this.taut ? 34 : 9)); const k = this.taut, L = (this.hang + (this.full - this.hang) * k * k) * s / N;
      for (let i = 1; i <= N; i++) { V.subVectors(p[i], was[i]); const v = V.length(); if (v > 0.3) V.multiplyScalar(0.3 / v); was[i].copy(p[i]); p[i].addScaledVector(V, 0.986); p[i].y -= 15 * STEP * STEP;
        if (pull > 0.05 && k > 0.03) { /* the far end hears about it last */ const d = this.dirs[Math.min(HIST - 1, Math.round((i / N) * lag))]; B.copy(p[0]).addScaledVector(d, L * i); p[i].lerp(B, Math.min(1, k * k * 0.5 * pull)); } }
      for (let q = 0; q < 7; q++) for (let i = 1; i <= N; i++) { V.subVectors(p[i], p[i - 1]); const d = V.length() || 1e-6, e = (d - L) / d, /* what's on the end of it's the heavy bit */ a = i === 1 ? 0 : i === N ? 0.82 : 0.5; p[i - 1].addScaledVector(V, e * a); p[i].addScaledVector(V, -e * (1 - a)); if (i === 1) p[0].copy(was[0]); }
      for (let i = 1; i <= N; i++) { if (who && this.taut < 0.5 && p[i].y > who.y && p[i].y < who.y + who.h) { const x = p[i].x - who.x, z = p[i].z - who.z, d = Math.hypot(x, z); if (d < who.r && d > 1e-4) { p[i].x += (x / d) * (who.r - d); p[i].z += (z / d) * (who.r - d); } } const g = ground + (i === N ? 0.12 : 0.04) * s; if (p[i].y < g) { p[i].y = g; was[i].x += (p[i].x - was[i].x) * 0.3; was[i].z += (p[i].z - was[i].z) * 0.3; was[i].y = g; } }
    }
    M.copy(m).invert(); this.skin(M);
  }
  private skin(inv: THREE.Matrix4): void {
    const pos = this.geo.attributes.position.array as Float32Array, nor = this.geo.attributes.normal.array as Float32Array, l = LP; let len = 0; for (let i = 0; i <= N; i++) { l[i].copy(this.p[i]).applyMatrix4(inv); if (i) len += l[i].distanceTo(l[i - 1]); }
    const at = (k: number, o: THREE.Vector3): THREE.Vector3 => { const f = Math.max(0, Math.min(N - 1e-4, k * N)), i = Math.floor(f), t = f - i, a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(N, i + 2)], t2 = t * t, t3 = t2 * t; return o.set(0, 0, 0).addScaledVector(a, -0.5 * t3 + t2 - 0.5 * t).addScaledVector(b, 1.5 * t3 - 2.5 * t2 + 1).addScaledVector(c, -1.5 * t3 + 2 * t2 + 0.5 * t).addScaledVector(d, 0.5 * t3 - 0.5 * t2); };
    /* pulled out straight, there's less of a curl to it */ const curl = this.thick * 3.2 * Math.sqrt(Math.min(1, this.hang / Math.max(0.01, len))) ** 3, turns = this.hang * 13; X.set(1, 0, 0);
    const spot = (i: number, o: THREE.Vector3): void => { const k = i / RINGS; at(k, o); at(Math.min(1, k + 0.02), C1); at(Math.max(0, k - 0.02), C2); C1.sub(C2).normalize(); X.addScaledVector(C1, -X.dot(C1)).normalize(); Y.crossVectors(C1, X); const a = k * turns * Math.PI * 2, r = curl * Math.min(1, k * 12, (1 - k) * 9); o.addScaledVector(X, Math.cos(a) * r).addScaledVector(Y, Math.sin(a) * r); };
    for (let i = 0; i <= RINGS; i++) spot(i, RP[i]); X.set(1, 0, 0);
    for (let i = 0; i <= RINGS; i++) { C1.subVectors(RP[Math.min(RINGS, i + 1)], RP[Math.max(0, i - 1)]).normalize(); X.addScaledVector(C1, -X.dot(C1)); if (X.lengthSq() < 1e-6) X.set(C1.y, -C1.x, C1.z + 0.1); X.normalize(); Y.crossVectors(C1, X); for (let k = 0; k < SIDES; k++) { const a = (k / SIDES) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = (i * SIDES + k) * 3; for (let j = 0; j < 3; j++) { const n = X.getComponent(j) * c + Y.getComponent(j) * s; nor[q + j] = n; pos[q + j] = RP[i].getComponent(j) + n * this.thick; } } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; this.end.position.copy(l[N]); C1.subVectors(l[N], l[N - 1]).normalize(); this.end.quaternion.copy(Q.setFromUnitVectors(DOWN, C1));
  }
}
const LP = Array.from({ length: N + 1 }, () => new THREE.Vector3()), RP = Array.from({ length: RINGS + 1 }, () => new THREE.Vector3()), X = new THREE.Vector3(), Y = new THREE.Vector3(), C1 = new THREE.Vector3(), C2 = new THREE.Vector3();
