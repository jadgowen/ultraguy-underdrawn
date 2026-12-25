// What goes on in the Cabinet: shots, dots, squares that light up, and a second player who isn't finished.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { BOARD, BOLT, boltAt, DOTS, inArcade, LANES } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
/** How long a square's lit before it goes; and how long he's got to put another coin in. */
export const LIT = 1.15, CONTINUE = { safe: 1.1, over: 5.6, back: 0.3 };
/** What falls. Each of them's four squares. */
export const SHAPES: [number, number][][] = [[[0, 0], [1, 0], [2, 0], [-1, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [-1, 0], [0, 1]], [[0, 0], [0, 1], [0, 2], [1, 0]], [[0, 0], [1, 0], [1, 1], [2, 1]]];
export const squareOf = (x: number, z: number): [number, number] => [Math.floor((x - BOARD.x) / BOARD.cell + BOARD.n / 2), Math.floor((z - BOARD.z) / BOARD.cell + BOARD.n / 2)];
export const middleOf = (i: number, j: number): [number, number] => [BOARD.x + (i - BOARD.n / 2 + 0.5) * BOARD.cell, BOARD.z + (j - BOARD.n / 2 + 0.5) * BOARD.cell];
const on = (i: number, j: number) => i >= 0 && j >= 0 && i < BOARD.n && j < BOARD.n;
/** The four squares it'll land on: always one of them yours. */
export function fallOn(i: number, j: number, shape: number, turn: number): [number, number][] { return SHAPES[shape].map(([a, b]) => { for (let k = 0; k < turn; k++) [a, b] = [-b, a]; return [i + a, j + b] as [number, number]; }).filter(([a, b]) => on(a, b)); }
/** Whether there's a square next to you that it isn't going to land on. */
export const fair = (i: number, j: number, at: [number, number][]): boolean => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => on(i + a, j + b) && !at.some(([c, d]) => c === i + a && d === j + b));
interface Lit { at: [number, number][]; t: number; wait: number; dmg: number; by: Enemy; m?: THREE.Group }
export class Arcade {
  readonly eaten = new Set<number>(); private hurt = 0; private lit: Lit[] = []; /** In a row. */ private run = 0; private runT = 0;
  constructor(private readonly g: Game) {}
  clear(): void { for (const l of this.lit) this.off(l); this.lit = []; this.eaten.clear(); this.run = 0; }
  private off(l: Lit): void { if (l.m) { this.g.scene.remove(l.m); l.m.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); } for (const [i, j] of l.at) this.g.city.coin.light(j * BOARD.n + i, 0); }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b; this.hurt -= dt; if (this.run && (this.runT -= dt) < 0) this.run = 0; this.falling(dt); if (!inArcade(b)) return; g.city.coin.update(clock, this.eaten);
    if (b.z > BOLT.z0 - 1 && b.z < BOLT.z1 + 1 && b.y < 5 && this.hurt <= 0 && !p.dead) LANES.forEach((x, i) => { const z = boltAt(i, clock); if (z === null || Math.abs(b.x - x) > BOLT.half + b.r * 0.6 || Math.abs(b.z - z) > 0.8) return; this.hurt = 0.7; if (p.take(24 * g.hardDmg, 22, { x, z: b.z + 1 }, { shot: true }) === 'hit') g.hint('bolt', 'GET BEHIND SOMETHING GREEN'); g.audio.play('zap', 0.6, 0.6); });
    if (b.z > 2722 && b.z < 2754 && !p.dead) DOTS.forEach(([x, z], i) => { if (this.eaten.has(i) || Math.abs(x - b.x) > 0.95 || Math.abs(z - b.z) > 0.95 || b.y > 4.6) return; this.eaten.add(i); g.audio.tone(this.eaten.size % 2 ? 523 : 392, this.eaten.size % 2 ? 392 : 523, 0.07, 0.05, 'square'); const n = DOTS.length - this.eaten.size; if (n === 25) g.hud.say('TWENTY-FIVE TO GO'); if (!n) this.full(); else if (this.eaten.size === 1) g.hint('dots', 'EVERY ONE OF THEM'); });
  }
  /** Nobody ever wrote down what happens. */
  private full(): void { const g = this.g, p = g.player, was = g.save.items.includes('dots'); p.flasks = p.maxFlasks; p.hp = p.ghost = p.maxHp; g.audio.play('powerUp', 0.9, 1.2); g.fx.shock(p.b.x, p.b.y, p.b.z, 7, INK.mint, 0.8); g.fx.burst(p.chest(V), INK.orange, 80, { speed: 7, size: 0.1, up: 4 }); if (was) { g.hud.say('EXTRA LIFE'); return; } g.save.items.push('dots'); g.save.shards++; g.gain(3000); g.hud.item('EXTRA LIFE', 'So that is what happens. A whetstone, a good deal of ink, and a very small tune.', 'shard'); g.persist(); }

  // --- him
  private light(at: [number, number][], wait: number, dmg: number, by: Enemy, m?: THREE.Group): void { this.lit.push({ at, t: 0, wait, dmg, by, m }); this.g.audio.tone(220, 440, 0.12, 0.12, 'square'); }
  /** Every other square, yours first; then the ones you went and stood on. */
  board(by: Enemy, dmg: number, n: number): void { const p = this.g.player.b, [i0, j0] = squareOf(p.x, p.z), par = (i0 + j0) & 1; for (let k = 0; k < n; k++) this.g.after(k * (LIT + 0.35), () => { if (!by.alive) return; const at: [number, number][] = []; for (let i = 0; i < BOARD.n; i++) for (let j = 0; j < BOARD.n; j++) if (((i + j) & 1) === ((par + k) & 1)) at.push([i, j]); this.light(at, LIT, dmg, by); }); }
  /** One of those, from a long way up, on the square you're on. */
  drop(by: Enemy, dmg: number): void {
    const p = this.g.player.b, [i, j] = squareOf(p.x, p.z).map((q) => Math.max(0, Math.min(BOARD.n - 1, q))); let s = 0, at = fallOn(i, j, 0, 1); for (let k = 0; k < 9; k++) { const s2 = Math.floor(Math.random() * SHAPES.length), a2 = fallOn(i, j, s2, Math.floor(Math.random() * 4)); if (fair(i, j, a2)) { s = s2; at = a2; break; } } const m = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: ['#58b8c8', '#d2a336', '#8a5ac0', '#d87a3a', '#5aa85a'][s], emissive: ['#1a5a70', '#6a4a08', '#3a1a70', '#6a2a08', '#1a5a1a'][s], roughness: 0.5 }); for (const [a, b] of at) { const [x, z] = middleOf(a, b), q = new THREE.Mesh(new THREE.BoxGeometry(BOARD.cell - 0.14, BOARD.cell - 0.14, BOARD.cell - 0.14), mat); q.position.set(x, BOARD.y + BOARD.cell / 2, z); q.castShadow = true; m.add(q); } m.position.y = 30; this.g.scene.add(m); this.light(at, LIT + 0.1, dmg, by, m);
  }
  private falling(dt: number): void {
    const g = this.g, p = g.player; for (let n = this.lit.length - 1; n >= 0; n--) {
      const l = this.lit[n], was = l.t; l.t += dt; if (!l.by.alive || l.t > l.wait + 0.55) { this.off(l); this.lit.splice(n, 1); continue; } const k = Math.min(1, l.t / l.wait), gone = l.t >= l.wait; for (const [i, j] of l.at) g.city.coin.light(j * BOARD.n + i, gone ? Math.max(0, 1 - (l.t - l.wait) / 0.35) : 0.16 + 0.34 * k * (Math.floor(l.t * (5 + k * 9)) % 2 ? 1 : 0.45)); if (l.m) l.m.position.y = gone ? 0 : Math.ceil(((1 - k) * 26) / 1.4) * 1.4;
      if (gone && was < l.wait) { const [i, j] = squareOf(p.b.x, p.b.z); g.fx.shake = Math.max(g.fx.shake, l.m ? 0.6 : 0.4); g.audio.thud(1); g.audio.play(l.m ? 'titanCrush' : 'zap', 0.7, l.m ? 0.8 : 0.5); for (const [a, b] of l.at.slice(0, 12)) { const [x, z] = middleOf(a, b); g.fx.burst(V.set(x, BOARD.y + 0.1, z), INK.red, 7, { speed: 2, up: 7, size: 0.12, life: 0.5 }); } if (l.at.some(([a, b]) => a === i && b === j) && p.b.y < BOARD.y + (l.m ? 4 : 1)) { const [x, z] = middleOf(i, j); p.take(l.dmg * g.hardDmg, 30, { x, z: z + 0.01 }, { red: true, by: l.by, big: !!l.m }); } }
      if (l.m && l.t > l.wait + 0.3) l.m.visible = Math.floor(l.t * 22) % 2 === 0;
    }
  }
  /** For the bot, and for anybody else who'd like to know: somewhere near that isn't lit. */
  refuge(): { x: number; z: number; left: number } | null { const p = this.g.player.b, [i, j] = squareOf(p.x, p.z), hot = (a: number, b: number) => this.lit.some((l) => l.t < l.wait && l.at.some(([c, d]) => c === a && d === b)); if (!hot(i, j)) return null; let best: [number, number] | null = null, bd = 1e9; for (let a = 0; a < BOARD.n; a++) for (let b = 0; b < BOARD.n; b++) if (!hot(a, b)) { const [x, z] = middleOf(a, b), d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; best = [a, b]; } } if (!best) return null; const [x, z] = middleOf(...best); return { x, z, left: Math.min(...this.lit.filter((l) => l.t < l.wait).map((l) => l.wait - l.t)) }; }
  /** He's down. He's got one more coin. */
  counting(e: Enemy, was: number): boolean { const g = this.g, n = (t: number) => 9 - Math.floor(((t - 0.4) / (CONTINUE.over - 0.4)) * 10); if (n(e.t) !== n(was) && e.t > 0.4 && n(e.t) >= 0) { g.hud.quip(`CONTINUE? ${n(e.t)}`); g.audio.tone(330 - (9 - n(e.t)) * 16, 200, 0.14, 0.16, 'square'); } return e.t > CONTINUE.over; }

  // --- what you get for it
  ouch(): void { this.run = 0; }
  /** Ten in a row, and it gives you something back. */
  struck(): void { const g = this.g, p = g.player; if (!g.save.items.includes('combo')) return; this.run++; this.runT = 4.5; if (this.run % 10) { if (this.run >= 5) g.hud.count(this.run); return; } g.hud.count(this.run); p.stam = p.maxStam; p.cells = Math.min(p.maxCells, p.cells + 1); g.audio.play('powerUp', 0.45, 1.5); g.fx.shock(p.b.x, p.b.y, p.b.z, 3, INK.mint, 0.4); g.hud.quip(`${this.run} HITS!`); }
}
