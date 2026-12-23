// What goes on in the Fish Tank: how you go up, how you come down, and what you're going to breathe. Also Sunday, forgetting.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { DEPTH, inTank, lidAt, LUNG, stoneAt, stones } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';
import type { Move } from './moves';

const V = new THREE.Vector3();
/** Under water: what's left of falling, how fast you ever get, one stroke, and how soon you can have another. */
export const SWIM = { float: 0.62, sink: 3.4, dive: 11, up: 4.7, gap: 0.3, cost: 6 };
/** A short memory: how long without being hurt, and how much of it you forget. */
export const MEMORY = { t: 3, k: 0.3 };
export class Tank {
  air = LUNG; private gasp = 0; private puff = 0; private was = false; stroked = 9; private hurtN = 0; private hurtT = 0; private fizz = 0;
  constructor(private readonly g: Game) {}
  clear(): void { this.air = this.lung; this.gasp = 0; this.hurtN = 0; this.was = false; this.g.hud?.air(-1); }
  /** For the bot: the nearest thing you could breathe, if you ought to be going there. */
  get refuge(): { x: number; z: number; left: number } | null { const b = this.g.player.b; if (!inTank(b) || this.air > this.lung * (stoneAt(b) ? 0.95 : 0.28)) return null; const q = [...stones].sort((m, n) => Math.hypot(m.x - b.x, m.z - b.z) - Math.hypot(n.x - b.x, n.z - b.z))[0]; return { x: q.x, z: q.z, left: 1 }; }
  get lung(): number { return LUNG * (this.g.wears?.('airstone') ? 1.5 : 1); }
  /** Something got you. Never mind; in a bit you won't remember it. */
  ouch(n: number): void { if (!this.g.save.items.includes('memory')) return; this.hurtN += n; this.hurtT = MEMORY.t; }
  /** Before he falls: that he hardly does. */
  swim(dt: number): void {
    const p = this.g.player, b = p.b; this.stroked += dt; if (!inTank(b) || p.dead || b.grounded) return; b.vy = Math.max(b.vy + 24 * SWIM.float * dt, p.state === 'plunge' && p.t > 0.17 ? -SWIM.dive : -SWIM.sink); b.lim = b.y + 0.5; const top = lidAt(b) - b.h; if (b.y > top) { b.y = top; b.vy = Math.min(0, b.vy); }
    const s = stoneAt(b); if (s && p.state !== 'plunge' && b.y < s.y + 9) b.vy = Math.min(3.6, b.vy + 26 * dt);
  }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b, here = inTank(b);
    if (this.hurtN > 0 && (this.hurtT -= dt) <= 0) { if (!p.dead) { p.hp = Math.min(p.maxHp, p.hp + this.hurtN * MEMORY.k); g.audio.pluck(0.35, 7); g.fx.burst(p.chest(V), new THREE.Color('#ffa84a'), 18, { speed: 1.6, grav: -1, size: 0.05, life: 0.8 }); } this.hurtN = 0; }
    if (!here) { if (this.was) { this.was = false; g.hud.air(-1); } return; } if (!this.was) { this.was = true; this.air = this.lung; }
    g.city.bubbles.update(clock, dt, b as never); if (p.dead) return; const s = stoneAt(b), quiet = p.state === 'rest' || p.state === 'busy' || g.hud.reading;
    if (s) { if (this.air < this.lung * 0.75 && this.fizz <= 0) { this.fizz = 0.5; g.audio.play('splash', 0.35, 1.7); } this.fizz -= dt; this.air = Math.min(this.lung, this.air + (this.lung / 1.6) * dt); this.gasp = 0; } else if (quiet) { if (p.state === 'rest') this.air = this.lung; } else this.air = Math.max(0, this.air - dt);
    if (this.air < 13 && !s) g.hint('air', this.air > 0 ? 'STAND IN THE BUBBLES' : 'YOU HAVE RUN OUT'); if (this.air <= 0 && (this.gasp -= dt) <= 0) { this.gasp = 1; p.take(9 * g.hardDmg, 0, { x: b.x + 0.1, z: b.z }, { soft: true }); g.audio.play('splash', 0.4, 0.7); }
    g.hud.air(this.air / this.lung); if ((this.puff -= dt) <= 0) { this.puff = this.air < 10 ? 0.7 : 2.6; for (let i = 0; i < 4; i++) g.fx.mote(p.chest(V).clone().add(new THREE.Vector3(Math.sin(p.yaw) * 0.3 + (Math.random() - 0.5) * 0.2, 0.55 + i * 0.09, Math.cos(p.yaw) * 0.3)), INK.paper, 1.6, 0.05, 1.5); }
  }
  /** Up a bit. Every one costs, but not much. */
  stroke(): boolean { const g = this.g, p = g.player, b = p.b; if (!inTank(b) || b.grounded) return false; if (this.stroked < SWIM.gap) return false; this.stroked = 0; b.vy = SWIM.up; g.audio.play('splash', 0.16, 1.5); g.fx.burst(V.set(b.x, b.y, b.z), INK.paper, 8, { speed: 1.4, size: 0.04, up: 0.4, grav: -1, life: 0.6 }); return true; }
  /** He's got his mouth open, and you're in the water with it. */
  suck(e: Enemy, dt: number): void { const g = this.g, p = g.player, d = e.dist(); if (p.dead || p.inv || d > 13 || d < e.b.r + 1) return; const a = Math.atan2(e.b.x - p.b.x, e.b.z - p.b.z), v = 4.7 * dt * (g.wears('cork') ? 0.5 : 1); g.world.slide(p.b, Math.sin(a) * v, Math.cos(a) * v); if (Math.random() < dt * 40) { const r = 2 + Math.random() * 6, o = e.yaw + (Math.random() - 0.5) * 1.2; g.fx.burst(V.set(e.b.x + Math.sin(o) * r, e.b.y + 0.5 + Math.random() * 2.4, e.b.z + Math.cos(o) * r), INK.paper, 1, { speed: 0.4, size: 0.06, grav: 0, life: 0.5, dir: new THREE.Vector3(-Math.sin(o) * 7, 0, -Math.cos(o) * 7) }); } }
  /** He got a good mouthful, and some of it was yours. */
  gulped(): void { this.air = Math.max(0, this.air - 14); this.g.hud.say('THAT WAS YOUR AIR'); }
  /** Slow, and a lot of them, and they go off if they touch you. */
  blow(e: Enemy, m: Move, dmg: number): void { const g = this.g, go = (n: number, off: number) => { const p = g.player.b, a = Math.atan2(p.x - e.b.x, p.z - e.b.z), at = new THREE.Vector3(e.b.x + Math.sin(e.yaw) * 1.9, e.b.y + 1.5, e.b.z + Math.cos(e.yaw) * 1.9), d = Math.max(2, Math.hypot(p.x - at.x, p.z - at.z)); for (let i = 0; i < n; i++) g.shot(at.clone(), a + (i - (n - 1) / 2) * 0.27 + off, (p.y + 1 - at.y) / d, 7.5, dmg, m.post, e); g.audio.play('splash', 0.6, 1.3); }; go(7, 0); g.after(0.7, () => e.alive && e.state === 'attack' && go(6, 0)); if (e.phase === 2) g.after(1.4, () => e.alive && go(7, 0.05)); }
  /** Two of them. They came in the same bag. */
  shoal(e: Enemy): void { const f = { x: Math.sin(e.yaw), z: Math.cos(e.yaw) }; for (const o of [-1, 1]) this.g.conjure('tetra', Math.max(DEPTH.x - 17, Math.min(DEPTH.x + 17, e.b.x + f.z * o * 3)), e.b.y, e.b.z - f.x * o * 3); }
  /** It's gone. The castle; you; all of it. */
  forgot(e: Enemy): void { const g = this.g; g.hud.quip('HELLO'); g.audio.play('pip_trill', 0.5, 0.45); g.hint('forgot', 'HE HAS FORGOTTEN YOU'); g.after(1.5, () => { if (e.alive && e.move?.name === 'blank') { g.hud.quip('IS THAT A CASTLE'); g.audio.play('pip_chirp', 0.5, 0.4); } }); }
  /** And there you are again, for the first time. */
  again(e: Enemy): void { const g = this.g; g.after(0.5, () => e.alive && g.hud.boss(e.d.name, e.d.title)); }
}
