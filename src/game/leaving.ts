// Nobody on a page falls over and lies there. They get rubbed out, or they run, or somebody screws them up.
import * as THREE from 'three';
import type { Kind } from '../world/kit';
import { INK, type InkMat, inkMat } from '../render/ink';
import type { WeaponId } from '../world/kit';
import type { Enemy } from './enemy';
import { FINISH } from './finish';
import type { Game } from './game';

/** rub: somebody goes over them with a rubber. run: they were still wet. ball: screwed up and thrown away. burn: just that. thin: back through the pencil lines to nothing. */
export type Way = 'rub' | 'run' | 'ball' | 'burn' | 'thin';
/** `n`: which one the shader knows it as. `wait`: how long he staggers first. `dur`: how long it takes, after that. */
export const WAYS: Record<Way, { n: number; wait: number; dur: number }> = { rub: { n: 1, wait: 0.26, dur: 1.15 }, run: { n: 2, wait: 0.16, dur: 1.7 }, ball: { n: 3, wait: 0.14, dur: 2.1 }, burn: { n: 4, wait: 0.12, dur: 1.6 }, thin: { n: 5, wait: 0.2, dur: 1.2 } };
/** What they were made of has a say in it. */
const MADE: Partial<Record<Kind, Way>> = {
  folio: 'ball', crane: 'ball', dart: 'ball', stamp: 'ball', dropcap: 'ball', doll: 'ball', knave: 'ball', ransom: 'ball', clerk: 'ball', postie: 'ball', blot: 'run', bloom: 'run', penguin: 'run', tetra: 'run', smudge: 'run', diver: 'run', wick: 'burn', coal: 'burn', valve: 'burn',
  fuzz: 'thin', byte: 'thin', invader: 'thin', outtake: 'thin', extra: 'thin', key: 'thin', moth: 'thin', sketch: 'rub', quill: 'rub', eraser: 'rub', stick: 'rub', hatcher: 'rub', dunce: 'rub', odd: 'rub',
};
export interface Blow { burning: boolean; shot: boolean; crit: boolean; by: WeaponId }
let last: Way | null = null;
/** How this one goes. `r`: nought to one, for a bit of luck in it. */
export const wayOf = (k: Kind, o: Blow, r = Math.random()): Way => {
  const own = MADE[k]; if (o.burning) return 'burn'; if (k === 'blot') return 'run';
  const make = FINISH[o.by].make, l: Way[] = o.shot ? ['thin', 'thin', 'burn'] : make === 'wet' ? ['run'] : make === 'blunt' ? ['ball', 'ball', 'rub'] : ['rub', 'run', 'thin']; if (own) l.push(...l.map(() => own));
  /* flat on his back already: there's nothing to go down line by line */ const can = l.map((w) => (o.crit && w === 'rub' ? 'thin' : w)), fresh = can.filter((w) => w !== last); const from = fresh.length ? fresh : can; return (last = from[Math.min(from.length - 1, Math.floor(r * from.length))]);
};

/** The putty rubber, and whoever's on the other end of it. */
let block: THREE.BufferGeometry | null = null, putty: InkMat[] | null = null;
const rubber = (): THREE.Mesh => { block ??= (() => { const g = new THREE.BoxGeometry(0.44, 0.2, 0.24, 1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setX(i, p.getX(i) + 0.09); g.computeVertexNormals(); return g; })(); putty ??= [inkMat({ color: '#d98a8c' })]; const m = new THREE.Mesh(block, putty[0]); m.castShadow = true; return m; };
const V = new THREE.Vector3(), ease = (k: number): number => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
const BANDS = 5, R = 0.3;

export class Leaving {
  /** For looking at one of them on purpose. */ static force: Way | null = null;
  t = 0; done = false; readonly hid = false; private readonly mats: InkMat[] = []; private readonly odd: THREE.Object3D[] = []; private readonly meshes: THREE.Mesh[] = []; private readonly ax = new THREE.Vector2(1, 0); private readonly h: number; private readonly w: number; private readonly seed = Math.random() * 40; private readonly ink: THREE.Color;
  private tool: THREE.Mesh | null = null; private band = -1; private poolT = 0; private vy = 0; private y = 0; private roll = 0; private rv = 0; private off = 0; private lit = true; private n = 0; private readonly go = new THREE.Vector2();
  constructor(private readonly g: Game, private readonly e: Enemy, readonly way: Way, from: { x: number; z: number }, color?: THREE.Color) {
    this.h = Math.max(0.6, e.d.h * (e.s.elite ? 1.18 : 1)); this.w = Math.max(e.b.r * 1.5, this.h * 0.42); this.ink = color ?? INK.ink; const a = Math.atan2(e.b.x - from.x, e.b.z - from.z), c = g.cam.matrixWorld.elements; this.go.set(Math.sin(a), Math.cos(a)); this.ax.set(c[0], c[2]).normalize();
    e.root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; this.meshes.push(m); for (const q of [m.material].flat()) { const k = q as InkMat; if (k.u?.uGone) { if (!this.mats.includes(k)) this.mats.push(k); } else if (!this.odd.includes(m)) this.odd.push(m); } });
    if (way !== 'ball') g.fx.pool(e.b.x, e.b.y, e.b.z, way === 'run' ? 0.4 + this.h * 0.4 : 0.3 + this.h * 0.24, this.ink, WAYS[way].dur * (way === 'run' ? 1 : 0.7), WAYS[way].wait);
  }
  get p(): number { return Math.max(0, Math.min(1, (this.t - WAYS[this.way].wait) / WAYS[this.way].dur)); }
  update(dt: number): void {
    if (this.done) return; this.t += dt; const { g, e } = this, p = this.p, w = WAYS[this.way], b = e.b, r = this.w; let q = p, x = b.x, y = b.y, z = b.z;
    if (p > 0 && this.n++ === 0) g.audio.leave(this.way);
    switch (this.way) {
      case 'rub': { // left to right, and back, and down a bit
        q = p * 1.08; const s = Math.min(0.999, p) * BANDS, i = Math.floor(s), k = i % 2 ? 1 - (s - i) : s - i, top = 1 - (i + 0.5) / BANDS; if (p <= 0) break;
        if (i !== this.band) { this.band = i; g.audio.leave('stroke'); } this.off = Math.sin((s - 0.1) * Math.PI * 2) * 0.05; const across = (k - 0.5) * 2 * r, d = b.r + 0.2, py = b.y + top * this.h;
        this.tool ??= (() => { const m = rubber(); g.scene.add(m); return m; })(); const cx = g.cam.position.x - b.x, cz = g.cam.position.z - b.z, cl = Math.hypot(cx, cz) || 1; V.set(b.x + this.ax.x * across + (cx / cl) * d, py, b.z + this.ax.y * across + (cz / cl) * d); this.tool.position.lerp(V, this.tool.position.lengthSq() < 0.01 ? 1 : Math.min(1, dt * 34)); this.tool.rotation.set(0, Math.atan2(-this.ax.y, this.ax.x), 0.16 + (i % 2 ? -0.3 : 0.1) * Math.sin(k * Math.PI)); this.tool.scale.setScalar(Math.max(0.7, this.h / 2) * Math.min(1, p * 14, (1 - p) * 14));
        if (Math.random() < dt * 44) g.fx.burst(this.tool.position, Math.random() < 0.6 ? CRUMB : INK.paper, 1, { speed: 0.6, up: 0.2, size: 0.026, life: 1.5, floor: b.y + 0.02 }); break;
      }
      case 'run': if (p > 0.02 && p < 0.7 && Math.random() < dt * 24) { const a = Math.random() * 6.28; g.fx.burst(V.set(b.x + Math.sin(a) * b.r * 0.8, b.y + this.h * (1 - p) * (0.3 + Math.random() * 0.5), b.z + Math.cos(a) * b.r * 0.8), this.ink, 1, { speed: 0.3, up: 0, size: 0.05, life: 0.9, floor: b.y }); } break;
      case 'ball': { // three goes at it with a fist, and then it's thrown
        const sq = Math.min(1, p * w.dur / 0.42), c = this.h * 0.5; q = ease(sq); y += c * (1 - 0) + this.y; if (p <= 0) break; if (sq >= 1) { if (!this.vy && !this.roll && this.rv === 0) { this.rv = 7.5; this.vy = 2.2; } this.vy -= 15 * dt; this.y += this.vy * dt; const lo = R - c; if (this.y < lo) { this.y = lo; if (this.vy < -1) { g.audio.leave('bounce', Math.min(1, -this.vy / 5)); if (!this.poolT) this.poolT = this.t; } this.vy = this.vy < -1.4 ? -this.vy * 0.42 : 0; this.rv *= 0.8; } this.rv *= Math.exp(-dt * 1.4); const v = this.rv * R; g.world.slide(b, this.go.x * v * dt, this.go.y * v * dt); this.roll += this.rv * dt; }
        x = b.x; z = b.z; y = b.y + c + this.y; const wet = (p * w.dur - 1.25) / (w.dur - 1.25); if (wet > 0) { if (this.poolT >= 0) { this.poolT = -1; g.fx.pool(b.x, b.y, b.z, 0.3 + this.h * 0.24, this.ink, 0.8); g.audio.leave('soak'); } q = 1 + Math.min(1, wet); } break;
      }
      case 'burn': if (p > 0 && p < 0.9) { if (Math.random() < dt * 50) { const a = Math.random() * 6.28; g.fx.mote(V.set(b.x + Math.sin(a) * r * 0.6, b.y + this.h * p * (0.5 + Math.random() * 0.6), b.z + Math.cos(a) * r * 0.6).clone(), Math.random() < 0.5 ? INK.orange : INK.ink, 1.6 + Math.random(), 0.05, 1); } } break;
      case 'thin': if (p > 0.1 && p < 0.9 && Math.random() < dt * 22) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * r * 1.4, b.y + Math.random() * this.h, b.z + (Math.random() - 0.5) * r * 1.4).clone(), INK.ink, 0.5, 0.028, 1); break;
    }
    for (const m of this.mats) { m.u.uGone.value.set(w.n, q, this.seed, this.h); m.u.uFlood.value.copy(this.ink); m.u.uAt.value.set(x, y, z, r); m.u.uTurn.value.set(this.ax.x, this.ax.y, this.roll, 0); if (this.way === 'ball') m.u.uTurn.value.set(this.go.x, this.go.y, this.roll, 0); }
    if (p > 0.3 && this.odd.length) for (const o of this.odd.splice(0)) o.visible = false; if (this.lit && p > (this.way === 'ball' ? 0.1 : 0.4)) { this.lit = false; for (const m of this.meshes) m.castShadow = false; }
    if (p >= 1) this.stop();
  }
  /** Rocked by it. */
  place(root: THREE.Object3D): void { root.position.x += this.ax.x * this.off; root.position.z += this.ax.y * this.off; }
  stop(): void { this.done = true; if (this.tool) { this.g.scene.remove(this.tool); this.tool = null; } }
}
const CRUMB = new THREE.Color('#d98a8c');
