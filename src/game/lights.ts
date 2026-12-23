// What goes on After Lights Out: who's on the stairs, what the hands are, and yours, which has got one of its own now.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { makePaw } from '../rig/night';
import { CHECK, checkAt, inLights, ROOM } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3(), DARK = new THREE.Color('#1a1230');
/** Your shadow: how long after, and how hard. */
export const SHADE = { wait: 0.28, k: 0.34 }; export const TOYS = 2; export const NIGHT = { after: 4, upTo: 1 / 3, rate: 0.03 };
const AS: Record<string, number> = { snap: 0, snap2: 0, bird: 1, bird2: 1, croc: 2, croc2: 2, clap: 2, wolf: 3, bunnies: 1, thump: 3, sweep: 0, sweep2: 0 };
export class Lights {
  private open = false; private k = 0; private steps = 0; private what = 0; private said = -1; private readonly falling: { p: ReturnType<typeof makePaw>; x: number; y: number; z: number; t: number; w: number }[] = []; private well = 0; private hp = 0; private big = 0.8;
  constructor(private readonly g: Game) {}
  clear(): void { for (const q of this.falling) this.g.scene.remove(q.p.root); this.falling.length = 0; this.open = false; this.well = 0; this.said = -1; }
  /** Somebody's looking. Everything has to be what it was. */
  still(e: Enemy): boolean { return this.open && !e.d.boss && inLights(e.b) && e.b.z > ROOM.z0 - 1 && e.b.z < ROOM.z1; }
  /** The other one of you. It's a moment behind, and it does mean it. */
  cut(e: Enemy, dmg: number): void { const g = this.g, b = g.player.b, fx = b.x, fz = b.z; g.after(SHADE.wait, () => { if (!e.alive || e.cut) return; e.hurt(dmg * SHADE.k, 3, { x: fx, z: fz }, { shot: true }); g.fx.burst(e.head(V), DARK, 16, { speed: 3.4, size: 0.09, life: 0.5 }); const a = Math.atan2(e.b.x - fx, e.b.z - fz); g.fx.line(e.b.x - Math.cos(a) * 1.2, e.b.z + Math.sin(a) * 1.2, e.b.x + Math.cos(a) * 1.2, e.b.z - Math.sin(a) * 1.2, e.b.y + 0.02, 0.16, DARK, 0.3); g.audio.swish(0.7); }); }
  /** You see it on the sheet first; then on the floor; then it's not a shadow. */
  slaps(by: Enemy, dmg: number): void { const g = this.g, n = by.phase === 2 ? 6 : 4; for (let i = 0; i < n; i++) g.after(i * 0.62, () => { if (!by.alive || by.state === 'broken') return; const b = g.player.b, x = b.x, z = b.z, y = by.b.y, w = 0.92; g.pool2(x, y, z, 2, w, dmg, by); const p = makePaw(i % 2 ? 1 : -1); p.set([0.06, 0.03, 0.05, 0.1], 1.1, -0.2); p.root.scale.setScalar(1.75); p.root.rotation.set(0, g.camYaw + (i % 2 ? 0.4 : -0.4), 0); p.root.position.set(x, y + 9, z); g.scene.add(p.root); this.falling.push({ p, x, y, z, t: 0, w }); g.audio.play('whoosh', 0.4, 0.6); }); g.hint('slaps', 'LOOK AT THE FLOOR'); }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b; if (p.hp < this.hp - 0.01 || p.dead) this.well = 0; else this.well += dt; this.hp = p.hp; if (g.wears('nightlight') && !p.dead && this.well > NIGHT.after && p.hp < p.maxHp * NIGHT.upTo) { p.hp = Math.min(p.maxHp * NIGHT.upTo, p.hp + p.maxHp * NIGHT.rate * dt); this.hp = p.hp; if (Math.random() < dt * 6) g.fx.mote(p.chest(V).clone(), INK.orange, 0.5, 0.06, 0.9); }
    for (const q of [...this.falling]) { q.t += dt; const k = Math.min(1, q.t / q.w), f = Math.sin(q.p.root.rotation.y), c = Math.cos(q.p.root.rotation.y), up = k < 0.8 ? 9 - k * 2.5 : 7 * (1 - (k - 0.8) / 0.2) ** 0.7; q.p.root.position.set(q.x - f * 1.3, q.y + 0.3 + (k >= 1 ? 0 : up), q.z - c * 1.3); if (k >= 1 && q.t - dt < q.w) { g.audio.thud(1); g.audio.play('titanCrush', 0.5, 0.9); g.fx.shake = Math.max(g.fx.shake, 0.4); } if (q.t > q.w + 0.45) { q.p.root.scale.multiplyScalar(Math.exp(-dt * 9)); if (q.t > q.w + 0.9) { g.scene.remove(q.p.root); this.falling.splice(this.falling.indexOf(q), 1); } } }
    if (!inLights(b)) { this.open = false; return; } const q = checkAt(clock), room = b.z > ROOM.z0 - 14 && b.z < ROOM.z1 + 2; if (q.open !== this.open) { this.open = q.open; if (room) { g.audio.play('crush', 0.5, q.open ? 0.5 : 0.7); if (q.open) { g.audio.tone(196, 247, 0.8, 0.05, 'triangle'); g.hud.say('ONLY TOYS'); } } } if (room && q.hear > 0 && q.n !== this.said) { this.said = q.n; g.hint('stairs', 'SOMEBODY IS ON THE STAIRS'); }
    if (room && q.hear > 0 && (this.steps -= dt) < 0) { this.steps = 0.52; g.audio.thud(0.25 + q.hear * 0.5); g.audio.step(0.5 + q.hear); } this.k += ((q.open ? 1 : q.hear * 0.14) - this.k) * Math.min(1, dt * 3);
    const e = g.boss?.s.k === 'hands' ? g.boss : null; if (e?.state === 'attack' && e.move && e.move.name in AS) this.what = AS[e.move.name]; else if (!e) this.what = Math.floor(clock / 5) % 4; const hot = e?.state === 'attack' && e.move ? Math.min(1, e.t / e.move.wind) : 0; this.big += ((e ? 0.62 + hot * 0.34 : 0.8) - this.big) * Math.min(1, dt * 5); g.city.shade.update(clock, this.k, this.what, e ? Math.max(-0.5, Math.min(0.5, -(e.b.x - 0) / 34)) : Math.sin(clock * 0.2) * 0.3, this.big);
  }
}
export { CHECK };
