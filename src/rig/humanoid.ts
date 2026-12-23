// A body that wears poses, and the hero's own clips, baked so that every other body can wear them too.
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { type Anim, BONES, type Bone, HIP_Y, N, PARENT, quats, sampleAnim, standY } from './pose';
import { INK, type InkMat, inkify } from '../render/ink';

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

export interface Motion { speed: number; rel: number; run: number }
const tmp = new Float32Array(N), qs = BONES.map(() => new THREE.Quaternion()), qb = BONES.map(() => new THREE.Quaternion()), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3();
const UPPER = new Set([1, 2, 3, 4, 5, 6, 7, 8]);

export class Humanoid {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  readonly bones = {} as Record<Bone, THREE.Object3D>;
  private readonly cur = BONES.map(() => new THREE.Quaternion());
  private readonly from = BONES.map(() => new THREE.Quaternion());
  private curY = HIP_Y; private fromY = HIP_Y; private rollA = 0;
  private fade = 1; private fadeLen = 0.1; private phase = Math.random();
  private act: Anim | null = null; actT = 0; rate = 1;
  /** How he carries his arms while he moves about (over the clips), and how much. */
  stance: Anim | null = null; stanceT = 0; stanceW = 0.8;
  readonly hero: boolean;
  readonly mats: InkMat[] = [];
  meshRoot: THREE.Object3D | null = null;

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
  private snap(f: number): void { for (let i = 0; i < B; i++) this.from[i].copy(this.cur[i]); this.fromY = this.curY; this.fade = 0; this.fadeLen = f; }

  private addClip(name: ClipName, w: number, acc: number, ph: number): number {
    const c = clips.get(name); if (!c || w < 0.001) return acc;
    const x = ((ph % 1) + 1) % 1 * c.n, i = Math.floor(x), f = x - i, k = w / (acc + w);
    for (let b = 0; b < B; b++) { q1.slerpQuaternions(c.q[i][b], c.q[i + 1][b], f); if (acc === 0) qb[b].copy(q1); else qb[b].slerp(q1, k); }
    const y = c.y[i] + (c.y[i + 1] - c.y[i]) * f; this.baseY = acc === 0 ? y : this.baseY + (y - this.baseY) * k;
    return acc + w;
  }
  private baseY = HIP_Y;

  update(dt: number, m: Motion): void {
    // what the legs are doing
    const mv = Math.min(1, m.speed / 1.6); const run = clips.get('run'), idle = clips.get('idle');
    this.phase += dt * (mv > 0.02 ? (Math.max(0.5, Math.min(1.5, m.speed / m.run)) / (run?.dur ?? 0.7)) * mv + ((1 - mv) / (idle?.dur ?? 2)) : 1 / (idle?.dur ?? 2));
    const c = Math.cos(m.rel), s = Math.sin(m.rel); let acc = this.addClip('idle', 1 - mv, 0, this.phase);
    acc = this.addClip('run', c > 0 ? c * c * mv : 0, acc, this.phase); acc = this.addClip('backpedal', c < 0 ? c * c * mv : 0, acc, this.phase);
    acc = this.addClip('strafeL', s > 0 ? s * s * mv : 0, acc, this.phase); this.addClip('strafeR', s < 0 ? s * s * mv : 0, acc, this.phase);
    // a slow walk's a small run: legs only part of the way
    const small = mv > 0 ? Math.min(1, 0.45 + (m.speed / m.run) * 0.6) : 1;
    if (small < 1 && mv > 0.02) for (const i of [9, 10, 11, 12]) qb[i].slerp(q1.identity(), (1 - small) * mv);
    if (this.stance) {
      this.stanceT += dt; quats(sampleAnim(this.stance, this.stanceT, tmp), qs); const w = this.stanceW;
      for (let i = 0; i < B; i++) if (!this.stance.upper || UPPER.has(i)) qb[i].slerp(qs[i], this.stance.upper ? w : w * (1 - mv));
      if (!this.stance.upper) this.baseY += (standY(qb) - this.baseY) * w * (1 - mv);
    }
    let roll = 0, y = this.baseY;
    if (this.act) {
      this.actT += dt * this.rate; sampleAnim(this.act, this.actT, tmp); quats(tmp, qs); roll = tmp[40];
      if (this.act.upper) { for (const i of UPPER) qb[i].copy(qs[i]); }
      else { for (let i = 0; i < B; i++) qb[i].copy(qs[i]); y = standY(qs) + tmp[39]; }
    }
    this.fade = Math.min(1, this.fade + dt / this.fadeLen); const k = this.fade * this.fade * (3 - 2 * this.fade);
    for (let i = 0; i < B; i++) this.cur[i].slerpQuaternions(this.from[i], qb[i], k);
    this.curY = this.fromY + (y - this.fromY) * k; this.rollA = roll; this.apply();
  }
  private apply(): void {
    for (let i = 0; i < B; i++) {
      const b = BONES[i], o = this.bones[b];
      if (!this.hero) { o.quaternion.copy(this.cur[i]); continue; }
      const p = PARENT[b]; o.quaternion.copy(this.cur[i]); if (p) o.quaternion.premultiply(q1.copy(REST.get(p)!).invert());
      if (b !== 'handL' && b !== 'handR') o.quaternion.multiply(REST.get(b)!);
    }
    this.bones.hips.position.y = this.curY;
    const a = (this.rollA * Math.PI) / 180, pv = 0.62; this.body.rotation.x = a; this.body.position.set(0, pv, 0).sub(v1.set(0, pv, 0).applyAxisAngle(v1.clone().set(1, 0, 0), a));
    if (!this.rollA) this.body.position.set(0, 0, 0);
  }
  at(b: Bone, out = new THREE.Vector3(), local?: THREE.Vector3): THREE.Vector3 { const o = this.bones[b]; o.updateWorldMatrix(true, false); return local ? out.copy(local).applyMatrix4(o.matrixWorld) : out.setFromMatrixPosition(o.matrixWorld); }
  setFade(f: number): void { for (const m of this.mats) m.u.uFade.value = f; }
  flash(c: THREE.Color, k: number): void { for (const m of this.mats) m.u.uFlash.value.copy(c).multiplyScalar(k); }
}
export { INK };
