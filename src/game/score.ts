// What keeps time in the Score: the beat, everything that lands on it, and you, if you can.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { BEAT, inScore, KEYS, PODIUM, runnerAt, runners } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
/** How near enough is, either side, and how much quicker he takes it when he's cross. */
export const ON = 0.12, PRESTO = 1.12;
/** One more for every one running, up to here. Less of it if what you're holding isn't his. */
export const swell = (streak: number, his = true): number => 1 + (0.22 + 0.07 * Math.min(5, streak)) * (his ? 1 : 0.55);
export class Score {
  beat = 0; streak = 0; private n = 0; private last = -99; private seen = 0; private wait = 0;
  constructor(private readonly g: Game) {}
  clear(): void { this.streak = 0; this.last = -99; this.wait = 0; }
  get tempo(): number { const m = this.g.enemies.find((e) => e.s.k === 'maestro'); return m && m.alive && m.phase === 2 ? PRESTO : 1; }
  /** Seconds, at the rate he's going now, from here to the nearest one. */
  get off(): number { const f = this.beat - Math.round(this.beat); return Math.abs(f) * BEAT; }
  /** How long to hang on so that something this far off lands on one. */
  hold(hit: number): number { const f = (((this.beat + hit / BEAT) % 1) + 1) % 1; return f < 0.02 ? 0 : ((1 - f) * BEAT) / this.tempo; }
  get heard(): boolean { return inScore(this.g.player.b) || this.g.player.holding === 'baton'; }

  update(dt: number): void {
    const g = this.g, b = g.player.b, here = inScore(b), was = Math.floor(this.beat); this.beat += (dt * (here ? this.tempo : 1)) / BEAT; this.n = Math.floor(this.beat); this.wait -= dt; if (this.beat - this.last > 3.4) this.streak = 0;
    if (this.n !== was && this.heard && !g.player.dead) { const one = this.n % 4 === 0; g.audio.count(here ? (g.inBoss === 'maestro' ? 0.2 : 0.11) : 0.045, one); if (here) g.hud.beat(one); }
    if (!here) return; const r = g.city.tune.update(this.beat);
    for (const i of r.landed) { const q = runnerAt(runners[i], this.n + 0.999), d = Math.hypot(b.x - q.x, b.z - q.z); if (d < 16) g.audio.pluck(0.14 * (1 - d / 16), [0, 3, 7, 10, 12][runners[i].lane]); if (d < 0.95 && Math.abs(b.y - q.y) < 0.9 && this.wait <= 0 && !g.player.dead) { this.wait = 0.5; if (g.player.take(18 * g.hardDmg, 14, { x: q.x, z: q.z + 0.4 }) !== 'safe') g.hint('runner', 'STAND ON THE BAR LINE, BETWEEN THEM'); } }
    if (r.struck.length) {
      const d = (KEYS.z1 - KEYS.z0) / KEYS.n, i = Math.floor((b.z - KEYS.z0) / d), far = Math.max(0, KEYS.z0 - b.z, b.z - KEYS.z1); if (far < 24) { g.audio.chord(0.3 * (1 - far / 24), r.struck[0] % 2); g.audio.thud(0.6 * (1 - far / 24)); g.fx.shake = Math.max(g.fx.shake, 0.25 * (1 - far / 24)); }
      if (r.struck.includes(i) && Math.abs(b.x) < KEYS.w && b.y < KEYS.y0 + ((KEYS.y1 - KEYS.y0) * (i + 1)) / KEYS.n + 0.9 && !g.player.dead) if (g.player.take(32 * g.hardDmg, 0, { x: b.x, z: b.z + 1 }, { red: true, big: true }) !== 'safe') g.hint('key', 'NOT THE ONE THAT IS LIT');
      for (const e of [...g.enemies]) if (e.alive && !e.d.boss && r.struck.includes(Math.floor((e.b.z - KEYS.z0) / d)) && Math.abs(e.b.x) < KEYS.w) e.hurt(70, 40, { x: e.b.x, z: e.b.z + 0.2 });
    }
  }
  /** A cut's just gone in. Was that on the beat? Then it goes in further. */
  struck(at: THREE.Vector3): number {
    if (!this.heard) return 1; const g = this.g; if (this.off > ON) { this.streak = 0; return 1; } if (this.beat - this.last < 0.4) return swell(this.streak, g.player.holding === 'baton'); this.last = this.beat; this.streak++; const k = swell(this.streak, g.player.holding === 'baton');
    g.audio.pluck(0.3, [0, 4, 7, 12, 16, 19][Math.min(5, this.streak - 1)] + 12); g.fx.glint(at, '#ffd98a', 1.4 + this.streak * 0.2); g.fx.shock(at.x, g.player.b.y, at.z, 1.4 + Math.min(5, this.streak) * 0.3, INK.orange, 0.3); for (let i = 0; i < 4; i++) g.fx.mote(V.set(at.x + (Math.random() - 0.5), at.y, at.z + (Math.random() - 0.5)).clone(), INK.orange, 1.8, 0.05, 0.8);
    if (++this.seen < 4 || this.streak % 4 === 0) g.hud.say(this.streak < 3 ? 'IN TIME' : `IN TIME, ${this.streak} RUNNING`); return k;
  }

  /** Five lines, ruled right across. Stand in a space. */
  stave(by: Enemy, dmg: number, wait: number, half = 0): void {
    const g = this.g, P = PODIUM, z0 = g.player.b.z + half * 1.35; g.audio.play('zap', 0.3, 0.6); g.hint('stave', 'STAND IN THE SPACES');
    for (let i = -2; i <= 2; i++) { const z = z0 + i * 2.7; if (z < P.z - P.d + 0.4 || z > P.z + P.d - 0.4) continue; g.redLine(P.x - P.w, z, P.x + P.w, z, P.y, wait + (i + 2) * 0.03, dmg, by); g.after(wait + (i + 2) * 0.03, () => by.alive && g.audio.pluck(0.35, [0, 3, 7, 10, 14][i + 2] - 12)); }
  }
}
