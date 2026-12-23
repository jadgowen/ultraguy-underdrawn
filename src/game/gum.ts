// Cow gum: where it's gone, what it does to your feet; and what he does for her with it.
import * as THREE from 'three';
import { inkMat } from '../render/ink';
import { PASTE } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3(), GOLD = new THREE.Color('#e8b83a');
/** How much of your speed it leaves you; how long it's wet. */
export const GUM = { k: 0.36, life: 9, wait: 0.95, near: 5.5, mend: 0.09, below: 0.82 };
interface Puddle { m: THREE.Mesh; x: number; z: number; r: number; t: number }
const geo = (() => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 0.9 + 0.1 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 9); if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); } return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 2 }).rotateX(-Math.PI / 2); })();
export class Gum {
  readonly pools: Puddle[] = []; private readonly fly: { m: THREE.Mesh; a: THREE.Vector3; x: number; z: number; t: number; r: number; by: Enemy }[] = []; private was = false; private tug = 0;
  private readonly mat = inkMat({ color: '#e8c050', emissive: '#c08a18', glow: 0.45 });
  constructor(private readonly g: Game) {}
  /** One of them's had enough. */
  wipe(): void { for (const q of this.pools) q.t = Math.max(q.t, GUM.life - 0.8); }
  clear(): void { this.had.clear(); for (const q of this.pools) this.g.scene.remove(q.m); for (const q of this.fly) this.g.scene.remove(q.m); this.pools.length = this.fly.length = 0; this.was = false; }
  /** What he can do in it: one's everything. You can jump out of it. */
  get k(): number { return this.on(this.g.player.b) ? GUM.k : 1; }
  private on(b: { x: number; y: number; z: number; grounded: boolean }): boolean { return b.grounded && this.pools.some((q) => Math.hypot(q.x - b.x, q.z - b.z) < q.r - 0.1) && Math.abs(b.y - PASTE.y) < 0.6; }
  drop(x: number, z: number, r: number): void { if (this.pools.length > 9) this.pools[0].t = GUM.life; const m = new THREE.Mesh(geo, this.mat); m.position.set(x, PASTE.y + 0.02, z); m.rotation.y = Math.random() * 6; m.scale.set(0.01, 1, 0.01); m.receiveShadow = true; this.g.scene.add(m); this.pools.push({ m, x, z, r, t: 0 }); this.g.audio.play('splash', 0.6, 0.6); }
  /** Off the end of the brush: one at you, and the rest where you'd go. */
  fling(by: Enemy, dmg: number): void { const g = this.g, n = by.phase === 2 ? 5 : 3, p = g.player.b, a0 = Math.random() * 6.28; for (let i = 0; i < n; i++) g.after(i * 0.16, () => { if (!by.alive) return; const a = a0 + (i / (n - 1)) * 6.28, d = i ? 3.1 : 0, x = Math.max(PASTE.x - PASTE.w + 2, Math.min(PASTE.x + PASTE.w - 2, p.x + Math.sin(a) * d)), z = Math.max(PASTE.z - PASTE.d + 2, Math.min(PASTE.z + PASTE.d - 2, p.z + Math.cos(a) * d)); g.pool2(x, PASTE.y, z, 1.9, GUM.wait, dmg, by); const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 9), this.mat); g.scene.add(m); this.fly.push({ m, a: by.head(new THREE.Vector3()).clone(), x, z, t: 0, r: 2, by }); g.audio.swish(0.6); }); g.hint('gum', 'IT IS STICKY. JUMP OUT OF IT'); }
  /** Is there anybody to stick back together? */
  other(e: Enemy): Enemy | null { return this.g.enemies.find((o) => o.s.k === e.d.pair && o.alive) ?? null; }
  canMend(e: Enemy): boolean { const o = this.other(e); return !!o && o.hp < o.maxHp * GUM.below && Math.hypot(o.b.x - e.b.x, o.b.z - e.b.z) < GUM.near * 2.4; }
  mend(e: Enemy): void { const o = this.other(e), g = this.g; if (!o) return; const n = Math.round(o.maxHp * GUM.mend); o.hp = Math.min(o.maxHp, o.hp + n); g.audio.play('powerUp', 0.6, 0.8); g.fx.burst(o.head(V), GOLD, 50, { speed: 2.4, grav: -1, life: 1, size: 0.08 }); g.fx.line(e.b.x, e.b.z, o.b.x, o.b.z, PASTE.y, 0.3, GOLD, 0.6); g.hud.say('HE HAS STUCK HER BACK TOGETHER'); }
  /** Yours, now: a heavy one, and there they stay. */
  private readonly had = new Map<Enemy, number>();
  stick(e: Enemy): void { if (!e.alive || e.d.giant || this.g.time - (this.had.get(e) ?? -99) < (e.d.boss ? 9 : 5)) return; this.had.set(e, this.g.time); e.stuck = Math.max(e.stuck, e.d.boss ? 1.8 : 3); this.g.audio.play('splash', 0.5, 0.6); this.g.fx.burst(e.head(V), GOLD, 26, { speed: 2.6, size: 0.08, floor: e.b.y }); this.g.fx.shock(e.b.x, e.b.y, e.b.z, 1.6, GOLD, 0.4); }
  update(dt: number): void {
    const g = this.g; for (const q of [...this.fly]) { q.t += dt; const k = Math.min(1, q.t / GUM.wait); q.m.position.set(q.a.x + (q.x - q.a.x) * k, q.a.y + (PASTE.y - q.a.y) * k + Math.sin(k * Math.PI) * 3.4, q.a.z + (q.z - q.a.z) * k); if (k >= 1) { g.scene.remove(q.m); this.fly.splice(this.fly.indexOf(q), 1); this.drop(q.x, q.z, q.r); } }
    for (const q of [...this.pools]) { q.t += dt; const k = Math.min(1, q.t * 5) * Math.min(1, Math.max(0, (GUM.life - q.t) / 0.8)); q.m.scale.set(Math.max(0.01, q.r * k), 1, Math.max(0.01, q.r * k)); if (q.t > GUM.life) { g.scene.remove(q.m); this.pools.splice(this.pools.indexOf(q), 1); } }
    const on = this.on(g.player.b); if (on && !this.was) { g.audio.play('splash', 0.4, 0.5); this.tug = 0.35; } this.was = on; if (on) { if ((this.tug -= dt) < 0) { this.tug = 0.5; g.fx.burst(V.set(g.player.b.x, PASTE.y + 0.15, g.player.b.z), GOLD, 5, { speed: 1, up: 1.6, size: 0.06, life: 0.4 }); /* she'd been waiting for that */ const c = g.enemies.find((e) => e.s.k === 'cut' && e.alive); if (c && c.dist() > 4) c.order('dash'); } }
  }
}
