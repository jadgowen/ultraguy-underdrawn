// House Rules. He rolls, and that's how many you get. He counts them out loud. Then it's your go.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { LAST, inGames } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';
import type { Move } from './moves';

const WORDS = ['NONE', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'], V = new THREE.Vector3();
/** A square's this big; how long you've got to get off it; how long he sits back afterwards. */
export const SQUARES = { cell: 4.5, wait: 1.35, gap: 0.55 };
export const parity = (x: number, z: number): 0 | 1 => ((Math.floor((x - LAST.x + LAST.w) / SQUARES.cell) + Math.floor((z - LAST.z + LAST.d) / SQUARES.cell)) & 1) as 0 | 1;
export class HouseRules {
  /** How many he's still got. */ left = 0; private count = 0; private spent = false; private lit: { p: 0 | 1; t: number; dmg: number; by: Enemy }[] = []; private readonly tiles: THREE.Mesh[] = []; private cheats = 0; private tut = 4;
  constructor(private readonly g: Game) {
    for (const p of [0, 1]) { const n = (LAST.w * 2) / SQUARES.cell; const geo = new THREE.BufferGeometry(), v: number[] = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (((i + j) & 1) === p) { const x0 = LAST.x - LAST.w + i * SQUARES.cell + 0.12, z0 = LAST.z - LAST.d + j * SQUARES.cell + 0.12, x1 = x0 + SQUARES.cell - 0.24, z1 = z0 + SQUARES.cell - 0.24; v.push(x0, 0, z0, x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z1, x1, 0, z0); } geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: p ? '#ff3a20' : '#ff7a18', transparent: true, opacity: 0, depthWrite: false })); m.position.y = LAST.y + 0.05; m.visible = false; m.frustumCulled = false; this.g.scene.add(m); this.tiles.push(m); }
  }
  clear(): void { this.left = 0; this.count = 0; this.spent = false; this.lit.length = 0; for (const m of this.tiles) m.visible = false; }
  /** What it has to be, if it's got to be something. */
  next(): 'roll' | 'spent' | null { if (this.spent) return 'spent'; return this.left > 0 ? null : 'roll'; }
  /** Is it your go? It goes in a good deal further if it is. */
  turn(e: Enemy): number { if (e.move?.name === 'spent') { this.g.hint('yourgo', 'IT IS YOUR GO'); return 1.5; } if (this.left <= 0) return 1; this.g.hint('notgo', 'IT IS NOT YOUR GO. COUNT, AND WAIT'); if ((this.tut -= 1) < 0) { this.tut = 9; this.g.audio.clang(0.25, 0.6); } return 0.5; }
  /** That's one of them. */
  began(m: Move): void { if (m.name === 'spent') { this.spent = false; this.left = 0; this.count = 0; this.g.hint('spent', 'THAT IS ALL OF THEM. YOUR GO'); return; } if (m.name === 'roll' || !m.dmg || this.left <= 0) return; this.left--; this.count++; this.g.hud.quip(this.left ? WORDS[this.count] : `${WORDS[this.count]}. THAT IS ME`); this.g.audio.tone(300 + this.count * 45, 300 + this.count * 45, 0.09, 0.09, 'square'); if (!this.left) this.spent = true; }
  roll(e: Enemy): void {
    const g = this.g, d = (n: number) => 1 + Math.floor(Math.random() * n), say = (n: number, t = `${WORDS[n]}!`): void => { this.left = n; this.count = 0; this.spent = false; g.city.games.rolled(n); g.hud.quip(t); g.audio.clang(0.35, 1.7); for (let i = 0; i < n; i++) g.fx.glint(e.head(V).clone().add(new THREE.Vector3((i - (n - 1) / 2) * 0.42, 1.5, 0)), '#ffe0a0', 1); };
    for (let i = 0; i < 5; i++) g.after(i * 0.05, () => g.audio.tone(900 + Math.random() * 700, 500, 0.03, 0.12, 'square')); const n = e.phase >= 2 ? d(4) + d(4) : d(6); if (n === 1) { g.after(0.42, () => { if (!e.alive || this.count) return; g.audio.squawk(0.4, 0.9); say(3 + d(3), 'ONES DO NOT COUNT'); }); say(1, 'ONE'); return; } if (e.phase >= 2 && n < 6 && (++this.cheats % 2 === 1)) { say(n); g.after(0.5, () => { if (!e.alive || this.count) return; g.audio.squawk(0.5, 0.8); say(Math.min(8, n + 2 + d(2)), 'THAT WAS COCKED'); }); g.hint('cocked', 'HE ROLLED AGAIN'); } else say(n);
  }
  /** Everybody on that colour. And then everybody on the other one. */
  squares(e: Enemy, dmg: number): void { const p = this.g.player.b, a = parity(p.x, p.z); this.lit.push({ p: a, t: SQUARES.wait, dmg, by: e }, { p: a ? 0 : 1, t: SQUARES.wait * 2 + SQUARES.gap, dmg, by: e }); this.g.audio.toll(1.7); this.g.hint('squares', 'GET OFF THE LIT ONES'); }
  /** For the bot: the nearest place that isn't about to go. */
  get refuge(): { x: number; z: number; left: number } | null { const q = this.lit.find((s) => s.t < SQUARES.wait); if (!q) return null; const b = this.g.player.b, c = SQUARES.cell; if (parity(b.x, b.z) !== q.p) return { x: b.x, z: b.z, left: q.t }; const cx = LAST.x - LAST.w + (Math.floor((b.x - LAST.x + LAST.w) / c) + 0.5) * c, cz = LAST.z - LAST.d + (Math.floor((b.z - LAST.z + LAST.d) / c) + 0.5) * c; let best = { x: cx, z: cz }, s = 1e9; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + i * c, z = cz + j * c; if (Math.abs(x - LAST.x) > LAST.w || Math.abs(z - LAST.z) > LAST.d) continue; const k = Math.hypot(x - b.x, z - b.z); if (k < s) { s = k; best = { x, z }; } } return { ...best, left: q.t }; }
  update(dt: number): void {
    if (!inGames(this.g.player.b)) return; const g = this.g, on = [0, 0]; for (let i = this.lit.length - 1; i >= 0; i--) { const q = this.lit[i], was = q.t; q.t -= dt; if (!q.by.alive) { this.lit.splice(i, 1); continue; } if (was >= SQUARES.wait && q.t < SQUARES.wait) { g.audio.scratch(); g.hud.quip(q.p ? 'EVERYBODY ON RED' : 'EVERYBODY ON ORANGE'); } if (q.t < SQUARES.wait) on[q.p] = Math.max(on[q.p], q.t > 0 ? 0.34 + 0.22 * (1 - q.t / SQUARES.wait) + (q.t < 0.45 ? 0.24 * Math.abs(Math.sin(q.t * 26)) : 0) : 0.95); if (was > 0 && q.t <= 0) { const p = g.player; g.audio.play('crush', 0.6, 0.9); g.audio.thud(1); g.fx.shake = Math.max(g.fx.shake, 0.45); for (let k = 0; k < 40; k++) { const x = LAST.x + (Math.random() - 0.5) * LAST.w * 2, z = LAST.z + (Math.random() - 0.5) * LAST.d * 2; if (parity(x, z) === q.p) g.fx.burst(V.set(x, LAST.y + 0.1, z), INK.red, 2, { speed: 1, up: 8, size: 0.09, life: 0.5 }); } if (parity(p.b.x, p.b.z) === q.p && p.b.y < LAST.y + 2) { p.take(q.dmg * g.hardDmg, 22, { x: p.b.x + 0.1, z: p.b.z }, { red: true, by: q.by }); if (!p.dead) g.hud.say('MISS A TURN'); } } if (q.t < -0.16) this.lit.splice(i, 1); }
    this.tiles.forEach((m, i) => { m.visible = on[i] > 0; (m.material as THREE.MeshBasicMaterial).opacity = on[i]; });
  }
}
