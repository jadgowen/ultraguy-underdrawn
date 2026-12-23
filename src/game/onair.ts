// The Announcer. Nobody's ever seen him. You can hear him, and he leaves footprints; and he's got to say it, or it doesn't happen.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { inRadio, STUDIO } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const p0 = (g: Game): number => g.player.counter;
/** How long a cut shows him up for; how far into a swing you can see it's him. */
export const AIR = { shown: 2.6, from: 0.24, from2: 0.42, steps: 1.15 };
export class OnAir {
  private dodged = 0;
  /** How much of him there is to look at. */ vis = 1; private shown = 0; private at = new THREE.Vector3(); private went = 0; private foot = 1; private talk = 0; private held: Enemy | null = null; private heldT = 0; private ghost: { x: number; z: number; a: number; t: number; d: number } | null = null; private ghostT = 6;
  constructor(private readonly g: Game) {}
  clear(): void { this.vis = 1; this.shown = 0; this.held = null; this.ghost = null; this.ghostT = 6; }
  hidden(e: Enemy): boolean { return e.s.k === 'voice' && e.alive && this.vis < 0.4; }
  /** That's him. There. */
  reveal(t = AIR.shown): void { this.shown = Math.max(this.shown, t); }
  private word(x: number, z: number): string { const p = this.g.player.b, a = wrap(Math.atan2(x - p.x, z - p.z) - this.g.camYaw); return Math.abs(a) < 0.7 ? 'AHEAD' : Math.abs(a) > 2.4 ? 'BEHIND' : a > 0 ? 'LEFT' : 'RIGHT'; }
  private tread(x: number, z: number, a: number, loud: number): void { const g = this.g, p = g.player.b, d = Math.hypot(x - p.x, z - p.z), s = this.foot = -this.foot; g.fx.print(x + Math.cos(a) * 0.2 * s, STUDIO.y + 0.03, z - Math.sin(a) * 0.2 * s, a, INK.paper, 0.85, 2); g.audio.from(Math.sin(wrap(g.camYaw - Math.atan2(x - p.x, z - p.z))), d); g.audio.step(loud, 'wood' as never); g.audio.near(); g.fx.burst(new THREE.Vector3(x, STUDIO.y + 0.06, z), INK.paper, 2, { speed: 0.7, size: 0.04, life: 0.4 }); }
  /** Horses. It's two halves of a coconut, and it goes straight through you. */
  horses(e: Enemy, dmg: number): void {
    const g = this.g, n = e.phase >= 2 ? 4 : 3, a0 = Math.random() * 6.28; g.hint('horses', 'THEY COME THROUGH IN A LINE'); for (let i = 0; i < n; i++) g.after(i * 0.72, () => { if (!e.alive || e.state === 'broken') return; const p = g.player.b, a = a0 + i * 1.25, fx = Math.sin(a), fz = Math.cos(a), L = 15, W = 1; for (const o of [-W, 0, W]) g.redLine(p.x - fx * L + fz * o, p.z - fz * L - fx * o, p.x + fx * L + fz * o, p.z + fz * L - fx * o, STUDIO.y, 0.95, dmg, e); const x0 = p.x, z0 = p.z; for (let k = 0; k < 16; k++) g.after(0.72 + k * 0.032, () => { const s = -L + k * 1.9, o = k % 2 ? 0.7 : -0.7, x = x0 + fx * s + fz * o, z = z0 + fz * s - fx * o; if (Math.abs(x - STUDIO.x) > STUDIO.w || Math.abs(z - STUDIO.z) > STUDIO.d) return; g.fx.print(x, STUDIO.y + 0.03, z, a, INK.paper, 0.8, 2.2); g.fx.burst(new THREE.Vector3(x, STUDIO.y + 0.1, z), INK.paper, 4, { speed: 2, up: 2, size: 0.07 }); g.audio.tone(k % 2 ? 620 : 480, k % 2 ? 420 : 330, 0.05, 0.16, 'square'); }); });
  }
  update(dt: number): void {
    const g = this.g; if (!inRadio(g.player.b)) return; const e = g.enemies.find((q) => q.s.k === 'voice'), p = g.player.b; if (!e?.fig) { g.city.radio.air(false, false); return; } this.shown -= dt; if (p0(g) > this.dodged) this.reveal(1.8); this.dodged = p0(g); const s = e.state, m = e.move, at = s === 'attack' && !!m, late = e.phase >= 2 ? AIR.from2 : AIR.from;
    const want = s === 'broken' || s === 'impaled' || s === 'hurt' || s === 'dead' ? 1 : s === 'roar' ? 0.62 + 0.38 * Math.sin(g.time * 21) : at && e.t > m!.wind * late ? 1 : this.shown > 0 ? 0.85 : at && this.vis > 0.5 ? this.vis : 0; this.vis += (want - this.vis) * Math.min(1, dt * (want > this.vis ? 11 : 3.4)); if (want === 0 && this.vis < 0.03) this.vis = 0;
    for (const q of e.fig.h.mats) { if (!q.alphaHash) { q.alphaHash = true; q.needsUpdate = true; } q.opacity = this.vis; } g.city.radio.air(e.aware && e.alive, at && !!m!.red && e.t < m!.hit);
    // whoever you were looking at isn't there; when he is, you're still looking
    if (g.lock === e && this.hidden(e)) { this.held = e; this.heldT = 5; g.lock = null; g.hint('unseen', 'LISTEN. AND WATCH THE FLOOR'); } if (this.held && (this.heldT -= dt) < 0) this.held = null; if (this.held && !g.lock && this.vis > 0.6 && e.alive) { g.lock = this.held; this.held = null; }
    if (!e.aware || !e.alive || g.player.dead) { this.at.set(e.b.x, 0, e.b.z); return; } const dx = e.b.x - this.at.x, dz = e.b.z - this.at.z, l = Math.hypot(dx, dz); this.talk -= dt; if (l > 4) this.at.set(e.b.x, 0, e.b.z); else if (l > AIR.steps) { this.at.set(e.b.x, 0, e.b.z); this.went++; this.tread(e.b.x, e.b.z, Math.atan2(dx, dz), 1.3); if (this.vis < 0.3 && this.talk < 0) { this.talk = 2; g.hud.quip(`(FOOTSTEPS, ${this.word(e.b.x, e.b.z)})`); } }
    // later on, he's got somebody else to do some of them
    if (e.phase >= 2 && !this.ghost && (this.ghostT -= dt) < 0 && s === 'chase') { const a = Math.atan2(e.b.x - p.x, e.b.z - p.z) + Math.PI + (Math.random() - 0.5); this.ghost = { x: p.x + Math.sin(a) * 5, z: p.z + Math.cos(a) * 5, a: a + Math.PI / 2, t: 2.2, d: 0 }; this.ghostT = 7 + Math.random() * 4; if (this.vis < 0.3) { this.talk = 2; g.hud.quip(`(FOOTSTEPS, ${this.word(this.ghost.x, this.ghost.z)})`); } } const q = this.ghost; if (q) { q.t -= dt; q.d += dt * 3; if (q.d > AIR.steps) { q.d = 0; q.x += Math.sin(q.a) * AIR.steps; q.z += Math.cos(q.a) * AIR.steps; if (Math.abs(q.x - STUDIO.x) < STUDIO.w - 1 && Math.abs(q.z - STUDIO.z) < STUDIO.d - 1) this.tread(q.x, q.z, q.a, 1); } if (q.t < 0) this.ghost = null; }
  }
}
