// A body that wears poses, and the hero's own clips, baked so that every other body can wear them too.
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { type Anim, BONES, type Bone, HIP_Y, N, PARENT, quats, sampleAnim, sampleLoose, standY } from './pose';
import { INK, type InkMat, inkify } from '../render/ink';
import { clasp } from './clasp';

const B = BONES.length;
interface Baked { dur: number; n: number; q: THREE.Quaternion[][]; y: number[] }
export type ClipName = 'idle' | 'run' | 'strafeL' | 'strafeR' | 'backpedal' | 'fall' | 'death';
const clips = new Map<string, Baked>();
let heroSrc: GLTF | null = null;
const REST = new Map<Bone, THREE.Quaternion>();

/** Reads the hero's model once: his rest pose, and his clips as rotations any humanoid can use. */
export function bakeHero(g: GLTF): void {
  heroSrc = g; const s = g.scene; s.updateMatrixWorld(true);
  const bone = (n: Bone) => s.getObjectByName(n);
  const inv = s.getWorldQuaternion(new THREE.Quaternion()).invert();
  for (const b of BONES) { const o = bone(b); REST.set(b, o ? inv.clone().multiply(o.getWorldQuaternion(new THREE.Quaternion())) : new THREE.Quaternion()); }
  const mixer = new THREE.AnimationMixer(s);
  for (const c of g.animations) {
    const t0 = Math.min(...c.tracks.map((t) => t.times[0] ?? 0)), dur = Math.max(0.05, c.duration - t0), n = Math.max(2, Math.ceil(dur * 30));
    const a = mixer.clipAction(c); a.play(); const q: THREE.Quaternion[][] = [], y: number[] = [];
    for (let i = 0; i <= n; i++) {
      a.time = t0 + (dur * i) / n * 0.9999; mixer.update(0);
      q.push(BONES.map((b) => { const o = bone(b); if (!o) return new THREE.Quaternion(); const p = PARENT[b]; const wp = p ? REST.get(p)! : new THREE.Quaternion(); return wp.clone().multiply(o.quaternion).multiply(REST.get(b)!.clone().invert()); }));
      y.push(bone('hips')!.position.y);
    }
    a.stop(); clips.set(c.name, { dur, n, q, y });
  }
  mixer.stopAllAction(); mixer.uncacheRoot(s);
}

export interface Motion { speed: number; rel: number; run: number; /** 0..1: how much the legs carry on walking under whatever the rest of him is doing. */ legs?: number }
const tmp = new Float32Array(N), qs = BONES.map(() => new THREE.Quaternion()), qb = BONES.map(() => new THREE.Quaternion()), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3();
const q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), LEGS = [9, 10, 11, 12], EU = new THREE.Euler(), UPW = new THREE.Vector3(), LOW = new THREE.Vector3(), FWD = new THREE.Vector3();
const UPPER = new Set([1, 2, 3, 4, 5, 6, 7, 8]);

export class Humanoid {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  readonly bones = {} as Record<Bone, THREE.Object3D>;
  private readonly cur = BONES.map(() => new THREE.Quaternion());
  private readonly from = BONES.map(() => new THREE.Quaternion());
  private curY = HIP_Y; private fromY = HIP_Y; private rollA = 0;
  private readonly prev = BONES.map(() => new THREE.Quaternion()); private readonly spin = BONES.map(() => new THREE.Quaternion()); private spinK = 0; private lastDt = 1 / 60;
  // what the weight of him does about it: leaning, and being squashed
  private px = NaN; private pz = 0; private pyaw = 0; private vx = 0; private vz = 0; private lx = 0; private lz = 0; private lxv = 0; private lzv = 0; private twist = 0; private sq = 0; private sqv = 0; lean = 1;
  /** Squashes him (or stretches, if it's less than nothing); he springs back. */
  kick(v: number): void { this.sqv += v; }
  private weigh(dt: number): void {
    const p = this.root.position, y = this.root.rotation.y; if (dt < 1e-4) return; if (Number.isNaN(this.px) || Math.hypot(p.x - this.px, p.z - this.pz) > 1.6) { this.px = p.x; this.pz = p.z; this.pyaw = y; this.vx = this.vz = 0; }
    const nx = (p.x - this.px) / dt, nz = (p.z - this.pz) / dt, k = Math.min(1, dt * 16), ax = ((nx - this.vx) * k) / dt, az = ((nz - this.vz) * k) / dt; this.vx += (nx - this.vx) * k; this.vz += (nz - this.vz) * k; this.px = p.x; this.pz = p.z; const dy = Math.atan2(Math.sin(y - this.pyaw), Math.cos(y - this.pyaw)) / dt; this.pyaw = y; this.spinV += (dy - this.spinV) * Math.min(1, dt * 14);
    const s = Math.sin(y), c = Math.cos(y), cl = (v: number, m: number) => Math.max(-m, Math.min(m, v)), W = this.lean / Math.max(1, this.root.scale.x); const tx = cl((ax * s + az * c) * 0.0052 + (this.vx * s + this.vz * c) * 0.011, 0.24) * W, tz = -cl((ax * c - az * s) * 0.0062 + (this.vx * c - this.vz * s) * 0.013, 0.26) * W;
    const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) { this.lxv += ((tx - this.lx) * 150 - this.lxv * 17) * h; this.lx += this.lxv * h; this.lzv += ((tz - this.lz) * 150 - this.lzv * 17) * h; this.lz += this.lzv * h; this.sqv += (-this.sq * 420 - this.sqv * 24) * h; this.sq += this.sqv * h; } this.sq = cl(this.sq, 0.22); this.twist += (cl(-dy * 0.022, 0.3) * W - this.twist) * Math.min(1, dt * 12);
  }
  private fade = 1; private fadeLen = 0.1; private phase = Math.random();
  private act: Anim | null = null; actT = 0; rate = 1;
  /** How he carries his arms while he moves about (over the clips), and how much. */
  stance: Anim | null = null; stanceT = 0; stanceW = 0.8; /** The arm that's got the weapon in it doesn't swing about like the other one, or what's in it goes in the floor. */ armW = 0; /** ...or the other one, if there are two of them. */ pair = false;
  readonly hero: boolean;
  readonly mats: InkMat[] = [];
  /** Skirts, cloaks, robes: whatever hangs off him and gets there later. */
  readonly cloths: { mat: InkMat; bone: Bone; p: THREE.Vector4; v: THREE.Vector4 }[] = [];
  private spinV = 0;
  private hang(dt: number): void {
    if (!this.cloths.length || dt < 1e-4) return; const sc = Math.max(1, this.root.scale.x); this.root.updateMatrixWorld(true); const n = Math.max(1, Math.ceil(dt / 0.012)), h = Math.min(0.02, dt / n);
    for (const c of this.cloths) {
      this.bones[c.bone].getWorldQuaternion(q1).invert(); v1.set(-this.vx * 0.075 / sc, -1, -this.vz * 0.075 / sc).applyQuaternion(q1); const cl = (v: number, m: number): number => Math.max(-m, Math.min(m, v)), tx = cl(v1.x, 0.62) * 0.62, ty = Math.max(0, 1 + v1.y) * 0.25, tz = cl(v1.z, 0.62) * 0.62, tw = Math.min(0.42, Math.abs(this.spinV) * 0.034);
      for (let i = 0; i < n; i++) { const p = c.p, v = c.v; v.x += ((tx - p.x) * 95 - v.x * 8) * h; v.y += ((ty - p.y) * 95 - v.y * 12) * h; v.z += ((tz - p.z) * 95 - v.z * 8) * h; v.w += ((tw - p.w) * 60 - v.w * 8) * h; p.addScaledVector(v, h); }
      c.p.w = Math.max(0, c.p.w); c.mat.u.uHang.value.copy(c.p); if (c.bone === 'hips') { const o = this.bones.hips; (['L', 'R'] as const).forEach((s, i) => { const k = this.bones[`shin${s}`], g = c.mat.u.uLegs.value; o.worldToLocal(k.getWorldPosition(g[i * 2])); o.worldToLocal(k.localToWorld(g[i * 2 + 1].set(0, -0.44, 0.05))); }); }
    }
  }
  /** Something to look at: how far round it is from the way he's facing, how far up, and how much he cares. */
  private gz = { y: 0, p: 0, w: 0 }; private gt = { y: 0, p: 0, w: 0 };
  look(yaw: number, pitch: number, w: number): void { const g = this.gt; if (Math.abs(yaw) > 1.9) w *= 0; g.y = Math.max(-1.25, Math.min(1.25, yaw)); g.p = Math.max(-0.5, Math.min(0.6, pitch)); g.w = w; }
  meshRoot: THREE.Object3D | null = null;
  /** The other way round: his poses are all written with the sword in his left hand, and he's right-handed. */
  private flip = 1; mirror(): void { this.flip = -1; this.meshRoot!.scale.x = -1; }
  /** Both hands on what he's holding: how far along it the other one goes. */
  grip = 0; /** ...and how much he means it. */ gripW = 0; private gripK = 0; private readonly out = BONES.map(() => new THREE.Quaternion());
  /** His own forearm, or the gun he wears over it. (It's the right arm in here, whichever side it comes out.) */
  private bare: { m: THREE.Mesh; gun: THREE.BufferGeometry; hand: THREE.BufferGeometry }[] | null = null; private slung: THREE.Group | null = null;
  gun(on: boolean): void { if (!this.bare) this.split(); for (const q of this.bare!) q.m.geometry = on ? q.gun : q.hand; this.bones.handR.position.y = on ? 0.53 : 0.3; if (this.slung) this.slung.visible = !on; }
  private split(): void {
    this.bare = []; const slung = new THREE.Group(); this.meshRoot!.traverse((o) => {
      const m = o as THREE.SkinnedMesh; if (!m.isSkinnedMesh) return; const g = m.geometry, names = m.skeleton.bones.map((b) => b.name), L = names.indexOf('foreArmL'), Rr = names.indexOf('foreArmR'), Mz = names.indexOf('muzzle'), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = g.attributes.position.count, main = new Int16Array(n);
      for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > w) { w = sw.getComponent(i, k); b = si.getComponent(i, k); } main[i] = b; }
      const ix = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i), keep: number[] = [], left: number[] = [], off: number[] = []; for (let t = 0; t < ix.length; t += 3) { const f = [ix[t], ix[t + 1], ix[t + 2]], c = (b: (x: number) => boolean) => f.filter((v) => b(main[v])).length >= 2; if (c((x) => x === Rr || x === Mz)) off.push(...f); else { keep.push(...f); if (c((x) => x === L)) left.push(...f); } }
      const map = new Map<number, number>(), src: number[] = []; for (const v of left) if (!map.has(v)) { map.set(v, n + src.length); src.push(v); } const h = new THREE.BufferGeometry();
      for (const [name, a] of Object.entries(g.attributes)) { const k = a.itemSize, C = a.array.constructor as new (n: number) => THREE.TypedArray, ar = new C((n + src.length) * k), b = new THREE.BufferAttribute(ar, k, a.normalized); for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) b.setComponent(i, c, a.getComponent(i, c)); src.forEach((v, j) => { for (let c = 0; c < k; c++) { let x = a.getComponent(v, c); if (c === 0 && (name === 'position' || name === 'normal' || name === 'tangent')) x = -x; if (name === 'skinIndex') { const w = names[x], to = names.indexOf(w.endsWith('L') ? `${w.slice(0, -1)}R` : w.endsWith('R') ? `${w.slice(0, -1)}L` : w); x = to < 0 ? x : to; } b.setComponent(n + j, c, x); } }); h.setAttribute(name, b); }
      const add: number[] = []; for (let t = 0; t < left.length; t += 3) add.push(map.get(left[t])!, map.get(left[t + 2])!, map.get(left[t + 1])!); h.setIndex([...keep, ...add]); this.bare!.push({ m, gun: g, hand: h });
      if (off.length && m.name !== 'suit') { const s = new THREE.BufferGeometry(), inv = m.skeleton.boneInverses[Rr].clone().multiply(m.bindMatrix); for (const name of ['position', 'normal', 'uv']) if (g.attributes[name]) s.setAttribute(name, g.attributes[name].clone()); s.setIndex(off); s.applyMatrix4(inv); const q = new THREE.Mesh(s, m.material); q.castShadow = true; slung.add(q); }
    });
    // off his arm, it hangs at the small of his back
    slung.position.set(-0.17, 0.02, -0.2); slung.rotation.set(0.15, 0, -1.9); this.bones.spine.add(slung); this.slung = slung;
  }

  constructor(hero: boolean) {
    this.hero = hero; this.root.add(this.body);
    if (hero) {
      const m = cloneSkinned(heroSrc!.scene) as THREE.Group; this.meshRoot = m; this.body.add(m);
      const seen = new Map<THREE.Material, InkMat>();
      m.traverse((o) => {
        const mesh = o as THREE.Mesh; if (!mesh.isMesh) return; mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
        const conv = (x: THREE.Material) => { let k = seen.get(x); if (!k) { k = inkify((x as THREE.MeshStandardMaterial).clone()); k.name = x.name; k.metalness = Math.min(0.15, k.metalness); k.roughness = Math.max(0.45, k.roughness); seen.set(x, k); this.mats.push(k); } return k; };
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(conv) : conv(mesh.material);
      });
      for (const b of BONES) { const o = m.getObjectByName(b); if (o) this.bones[b] = o; }
      for (const s of ['L', 'R'] as const) { const h = new THREE.Group(); h.position.set(0, s === 'L' ? 0.3 : 0.53, 0); this.bones[`foreArm${s}`].add(h); this.bones[`hand${s}`] = h; }
    } else {
      const at: Record<Bone, [number, number, number]> = { hips: [0, HIP_Y, 0], spine: [0, 0.1, 0], head: [0, 0.44, 0], upperArmL: [0.225, 0.37, 0], foreArmL: [0, -0.29, 0], handL: [0, -0.3, 0], upperArmR: [-0.225, 0.37, 0], foreArmR: [0, -0.29, 0], handR: [0, -0.3, 0], thighL: [0.115, -0.03, 0], shinL: [0, -0.42, 0], thighR: [-0.115, -0.03, 0], shinR: [0, -0.42, 0] };
      for (const b of BONES) { const g = new THREE.Group(); g.position.set(...at[b]); this.bones[b] = g; const p = PARENT[b]; (p ? this.bones[p] : this.body).add(g); }
    }
  }
  play(a: Anim, fade = 0.09, rate = 1): void { this.snap(fade); this.act = a; this.actT = 0; this.rate = rate; }
  stop(fade = 0.18): void { if (this.act) { this.snap(fade); this.act = null; } }
  setStance(a: Anim | null, fade = 0.12): void { if (this.stance !== a) { this.snap(fade); this.stance = a; this.stanceT = 0; } }
  get acting(): Anim | null { return this.act; }
  /** What he was doing carries on into what he does next, and dies away. */
  private snap(f: number): void { for (let i = 0; i < B; i++) { this.from[i].copy(this.cur[i]); this.spin[i].copy(this.cur[i]).multiply(q1.copy(this.prev[i]).invert()); if (this.spin[i].w < 0) this.spin[i].set(-this.spin[i].x, -this.spin[i].y, -this.spin[i].z, -this.spin[i].w); } this.spinK = f > 0.03 ? 1 : 0; this.fromY = this.curY; this.fade = 0; this.fadeLen = f; }

  private addClip(name: ClipName, w: number, acc: number, ph: number): number {
    const c = clips.get(name); if (!c || w < 0.001) return acc;
    const x = ((ph % 1) + 1) % 1 * c.n, i = Math.floor(x), f = x - i, k = w / (acc + w);
    for (let b = 0; b < B; b++) { q1.slerpQuaternions(c.q[i][b], c.q[i + 1][b], f); if (acc === 0) qb[b].copy(q1); else qb[b].slerp(q1, k); }
    const y = c.y[i] + (c.y[i + 1] - c.y[i]) * f; this.baseY = acc === 0 ? y : this.baseY + (y - this.baseY) * k;
    return acc + w;
  }
  private baseY = HIP_Y;
  /** How many times he's put a foot down. The left's the even ones. */
  get trod(): number { return Math.floor((this.phase - 0.45) * 2); }

  update(dt: number, m: Motion): void {
    this.weigh(dt); { const g = this.gz, t = this.gt, k = Math.min(1, dt * 6.5); g.w += (t.w - g.w) * k; g.y += (t.y * t.w - g.y) * k; g.p += (t.p * t.w - g.p) * k; }
    // what the legs are doing
    const mv = Math.min(1, m.speed / 1.6); const run = clips.get('run'), idle = clips.get('idle');
    this.phase += dt * (mv > 0.02 ? (Math.max(0.5, Math.min(1.5, m.speed / m.run)) / (run?.dur ?? 0.7)) * mv + ((1 - mv) / (idle?.dur ?? 2)) : 1 / (idle?.dur ?? 2));
    const c = Math.cos(m.rel), s = Math.sin(m.rel) * this.flip; let acc = this.addClip('idle', 1 - mv, 0, this.phase);
    acc = this.addClip('run', c > 0 ? c * c * mv : 0, acc, this.phase); acc = this.addClip('backpedal', c < 0 ? c * c * mv : 0, acc, this.phase);
    acc = this.addClip('strafeL', s > 0 ? s * s * mv : 0, acc, this.phase); this.addClip('strafeR', s < 0 ? s * s * mv : 0, acc, this.phase);
    // a slow walk's a small run: legs only part of the way
    const small = mv > 0 ? Math.min(1, 0.45 + (m.speed / m.run) * 0.6) : 1;
    if (small < 1 && mv > 0.02) for (const i of [9, 10, 11, 12]) qb[i].slerp(q1.identity(), (1 - small) * mv);
    if (this.stance) {
      this.stanceT += dt; quats(sampleAnim(this.stance, this.stanceT, tmp), qs); const w = this.stanceW;
      for (let i = 0; i < B; i++) if (!this.stance.upper || UPPER.has(i)) qb[i].slerp(qs[i], this.stance.upper ? (i > 2 && i < (this.pair ? 9 : 6) ? Math.max(w, this.armW) : w) : w * (1 - mv));
      if (!this.stance.upper) this.baseY += (standY(qb) - this.baseY) * w * (1 - mv);
    }
    let roll = 0, y = this.baseY;
    if (this.act) {
      this.actT += dt * this.rate; sampleLoose(this.act, this.actT, tmp); quats(tmp, qs); roll = tmp[40];
      if (this.act.upper) { for (const i of UPPER) if (!this.act.still || i < 3 || i > 5) qb[i].copy(qs[i]); }
      else { const L = m.legs ?? 0; if (L > 0.01) { q2.copy(qs[0]).invert().multiply(qb[0]); for (const i of LEGS) { q1.copy(i === 10 || i === 12 ? qb[i] : q3.copy(q2).multiply(qb[i])); qs[i].slerp(q1, L); } } for (let i = 0; i < B; i++) qb[i].copy(qs[i]); y = standY(qs) + tmp[39]; }
    }
    if (this.spinK > 0.02 && dt > 1e-4 && this.fade < 1) { const e = Math.min(1.5, dt / this.lastDt) * this.spinK; for (let i = 0; i < B; i++) this.from[i].premultiply(q1.identity().slerp(this.spin[i], Math.min(1, e))); this.spinK *= Math.exp(-dt * 16); }
    this.fade = Math.min(1, this.fade + dt / this.fadeLen); const k = this.fade * this.fade * (3 - 2 * this.fade);
    for (let i = 0; i < B; i++) { if (dt > 1e-4) this.prev[i].copy(this.cur[i]); this.cur[i].slerpQuaternions(this.from[i], qb[i], k); } if (dt > 1e-4) this.lastDt = dt;
    this.gripK += (this.gripW - this.gripK) * Math.min(1, dt * 14); this.clearK += (this.clearW - this.clearK) * Math.min(1, dt * 12); this.curY = this.fromY + (y - this.fromY) * k; this.rollA = roll; this.apply(); this.hang(dt);
  }
  /** What he's holding, and which hand it's in: the outsides of it, from his palm. Where the floor is, and how much it matters just now. */
  held: [Bone, THREE.Vector3[]][] = []; floor = 0; clearW = 0; private clearK = 0;
  /** Turns his wrist up until it's clear of the floor. */
  private lift(bone: Bone, pts: THREE.Vector3[]): void {
    const h = this.bones[bone]; h.parent!.updateWorldMatrix(true, false); const e = h.parent!.matrixWorld.elements, r = this.root.matrixWorld.elements, p = h.position, sc = Math.hypot(e[1], e[5], e[9]); UPW.set(e[1], e[5], e[9]).divideScalar(sc); const need = (this.floor + 0.05 - e[13]) / sc - UPW.dot(p);
    for (let n = 0; n < 3; n++) {
      let lo = 1e9; for (const q of pts) { const d = v1.copy(q).applyQuaternion(h.quaternion).dot(UPW); if (d < lo) { lo = d; LOW.copy(v1); } } const l = LOW.length(); if (lo >= need - 0.002 || l < 0.2) return;
      const was = Math.asin(Math.max(-1, Math.min(1, lo / l))), by = (Math.asin(Math.max(-0.98, Math.min(0.7, need / l))) - was) * this.clearK; if (by <= 0) return;
      // straight down's no way to go up from: a bit forward, then
      FWD.set(e[0] * r[8] + e[1] * r[9] + e[2] * r[10], e[4] * r[8] + e[5] * r[9] + e[6] * r[10], e[8] * r[8] + e[9] * r[9] + e[10] * r[10]).normalize(); FWD.addScaledVector(UPW, -FWD.dot(UPW)); v1.copy(LOW).addScaledVector(UPW, -lo).addScaledVector(FWD, by * 0.35 * l); if (v1.lengthSq() < 1e-6) return;
      v1.normalize().multiplyScalar(Math.cos(was + by)).addScaledVector(UPW, Math.sin(was + by)); h.quaternion.premultiply(q1.setFromUnitVectors(LOW.normalize(), v1));
    }
  }
  private apply(): void {
    for (let i = 0; i < B; i++) this.out[i].copy(this.cur[i]); if (this.grip) clasp(this.out, this.grip, this.gripK);
    for (let i = 0; i < B; i++) {
      const b = BONES[i], o = this.bones[b]; q3.copy(this.out[i]); if (this.gz.w > 0.01 && (b === 'spine' || b === 'head')) { const k = b === 'spine' ? 0.22 : 0.72; q3.premultiply(q2.setFromEuler(EU.set(-this.gz.p * k, this.gz.y * k * this.flip, 0, 'YXZ'))); }
      if (!this.hero) { o.quaternion.copy(q3); continue; }
      const p = PARENT[b]; o.quaternion.copy(q3); if (p) o.quaternion.premultiply(q1.copy(REST.get(p)!).invert());
      if (b !== 'handL' && b !== 'handR') o.quaternion.multiply(REST.get(b)!);
    }
    this.bones.hips.position.y = this.curY;
    const a = (this.rollA * Math.PI) / 180, pv = 0.62; this.body.rotation.x = a; this.body.position.set(0, pv, 0).sub(v1.set(0, pv, 0).applyAxisAngle(v1.clone().set(1, 0, 0), a));
    if (!this.rollA) this.body.position.set(0, 0, 0); this.body.rotation.x = a + (this.rollA ? 0 : this.lx); this.body.rotation.z = this.lz; this.body.scale.set(1 + this.sq * 0.5, 1 - this.sq, 1 + this.sq * 0.5);
    if (this.twist) { const t = this.bones.spine; t.quaternion.premultiply(q1.setFromAxisAngle(UP, this.twist * this.flip)); this.bones.head.quaternion.premultiply(q1.setFromAxisAngle(UP, -this.twist * 1.3 * this.flip)); }
    if (this.clearK > 0.01) for (const [b, l] of this.held) this.lift(b, l);
  }
  at(b: Bone, out = new THREE.Vector3(), local?: THREE.Vector3): THREE.Vector3 { const o = this.bones[b]; o.updateWorldMatrix(true, false); return local ? out.copy(local).applyMatrix4(o.matrixWorld) : out.setFromMatrixPosition(o.matrixWorld); }
  setFade(f: number): void { for (const m of this.mats) m.u.uFade.value = f; }
  flash(c: THREE.Color, k: number): void { for (const m of this.mats) m.u.uFlash.value.copy(c).multiplyScalar(k); }
}
export { INK };
