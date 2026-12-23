// What goes on in the Snow Globe: ice, a scarf, and somebody who will keep picking it up.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { inGlobe, joltAt, onIce, POND } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
/** How long between him starting to turn it over and it being over. */
export const TIP = 0.95;
export class Globe {
  wild = 0; /** Which way up it is, in radians: near enough. */ lean = 0; private n = 0; private tips: { t: number; dmg: number; by: Enemy | null; y: number; done: boolean }[] = []; private went = 0;
  constructor(private readonly g: Game) {}
  clear(): void { this.tips = []; this.wild = 0; this.lean = 0; this.went = 0; }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b, here = inGlobe(b); let want = 0, to = 0;
    if (here && !g.inBoss) { const j = joltAt(clock); if (b.z > POND.z0 - 8 && b.z < POND.z1 + 2) { want = j.warn * 0.5; to = Math.sin(clock * 21) * 0.016 * j.warn; if (j.warn > 0.12) { g.fx.shake = Math.max(g.fx.shake, 0.1 * j.warn); g.hint('jolt', 'SOMEBODY HAS PICKED IT UP'); } if (j.n !== this.n && b.z > POND.z0 && b.z < POND.z1) this.over(24, null, 3); } this.n = j.n; }
    for (let i = this.tips.length - 1; i >= 0; i--) { const q = this.tips[i]; q.t += dt; if (q.by && !q.by.alive) { this.tips.splice(i, 1); continue; } if (q.t < TIP) { want = Math.max(want, 0.45); to = 0.2 * (q.t / TIP) ** 2 * (this.went % 2 ? 1 : -1); g.fx.shake = Math.max(g.fx.shake, 0.12); } else if (!q.done) { q.done = true; this.went++; this.over(q.dmg, q.by, q.y); this.tips.splice(i, 1); } }
    this.wild = Math.max(want, this.wild - dt * 0.6); this.lean += (to - this.lean) * Math.min(1, dt * 7); if (here) g.city.snow.update(clock, dt, b as never, this.wild);
    if (here && onIce(b) && b.grounded && p.vel > 3 && Math.random() < dt * 24) g.fx.burst(V.set(b.x, b.y + 0.05, b.z), INK.paper, 2, { speed: 1.2, size: 0.05, up: 1.5, life: 0.4 });
  }
  /** Turned over. If you were stood on something, you aren't now. */
  private over(dmg: number, by: Enemy | null, y: number): void { const g = this.g, p = g.player, b = p.b; this.wild = 1; g.audio.play('titanCrush', 0.7, 0.6); g.audio.gust(1.3, 0.5); g.audio.thud(1); g.fx.shake = Math.max(g.fx.shake, 0.9); for (let i = 0; i < 40; i++) g.fx.burst(V.set(b.x + (Math.random() - 0.5) * 22, y + 0.1, b.z + (Math.random() - 0.5) * 22), INK.paper, 3, { speed: 1, up: 8, size: 0.09, life: 0.9 }); for (const e of g.enemies) if (e.alive && !e.d.boss && inGlobe(e.b) && Math.abs(e.b.z - b.z) < 30) { e.b.vy = 6; e.b.grounded = false; e.b.y += 0.05; } if (p.dead || !b.grounded) return; if (p.take(dmg * g.hardDmg, 20, { x: b.x + 0.01, z: b.z + 0.01 }, { red: true, by: by ?? undefined }) === 'hit' && !p.dead) p.launch(7); }
  /** One of his: so many times, with long enough between to come down. */
  shake(by: Enemy, dmg: number, n: number): void { for (let i = 0; i < n; i++) this.g.after(i * 1.5, () => { if (!by.alive || by.state === 'broken') return; this.tips.push({ t: 0, dmg, by, y: by.b.y, done: false }); this.g.audio.gust(1, 0.4); this.g.audio.play('quake', 0.5, 0.7); this.g.hint('tip', 'DO NOT BE STANDING ON ANYTHING'); }); }
  /** Seconds till it's over, if it's on its way. */
  get due(): number { return this.tips.length ? TIP - this.tips[0].t : 9; }
}
