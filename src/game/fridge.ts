// What goes on on the Fridge Door: the floor, when it's lava; who's It; and what she lets you have, after.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { cushions, HIGH, HOME, inFridge, lavaAt, mats5, PAGE1 } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
/** On the page: how long you get, and how long it's on for. */
export const BOIL = { warn: 2.1, on: 3.4, two: 4.6 };
/** Being It: how long, and how much worse everything is. */
export const IT = { t: 9, k: 1.25 };
/** No you did not: how long before you can say it again, and how long it goes on being true. */
export const DIDNOT = { every: 45, for: 0.7 };
/** It's a circle. If you've drawn a circle round somebody, that's a shield. */
function circle(): THREE.Group { const m = (c: string, o: number) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }), d = new THREE.Group(); d.add(new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), m('#5ef0c8', 0.26))); for (const [r, w, c] of [[1.72, 0.07, '#2f6fc4'], [1.62, 0.04, '#2f6fc4'], [1.1, 0.05, '#d8372c'], [0.5, 0.05, '#f4c92a']] as const) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, w, 6, 40).scale(1, 0.96, 1), m(c, 0.95)); t.rotation.z = r * 3; d.add(t); } return d; }
export class Fridge {
  /** Seconds since he said so; -1 if he hasn't. */ private boil = -1; private boilFor = 0; private boilDmg = 0; private boiler: Enemy | null = null; private burnT = 0; private readonly foes = new Map<Enemy, number>(); private n = 0; /** Who's It, and for how much longer. */ you = 0; him = 0;
  /** Yours: how long till she'll let you say it again, how long ago you did, and which way it came from. */ private rest = 0; private said = 9; private from = 0; private mine: THREE.Group | null = null;
  private disc: THREE.Group | null = null; private discK = 0;
  constructor(private readonly g: Game) {}
  /** It's a circle. He drew it in front of him, so there it is. */
  private shield(dt: number): void {
    const g = this.g, e = g.boss, on = !!e && e.s.k === 'dad' && e.state === 'attack' && e.move?.special === 'shield' && e.t > 0.25 && e.t < e.move.hit; this.discK += ((on ? 1 : 0) - this.discK) * Math.min(1, dt * 14); if (!this.disc) { if (!on) return; this.disc = circle(); g.scene.add(this.disc); }
    this.disc.visible = this.discK > 0.03; if (e && this.disc.visible) { const y = e.yaw; this.disc.position.set(e.b.x + Math.sin(y) * 1.35, e.b.y + 1.75, e.b.z + Math.cos(y) * 1.35); this.disc.rotation.set(0, y, Math.floor(g.time * 7) * 0.7); this.disc.scale.setScalar(this.discK); }
  }
  clear(): void { this.boil = -1; this.boiler = null; this.you = this.him = 0; this.foes.clear(); this.rest = 0; this.said = 9; if (this.mine) this.mine.visible = false; }
  /** Is it safe there? Off the ground is. */
  private safe(b: { x: number; y: number; z: number; grounded: boolean }, y: number, l: typeof cushions): boolean { return !b.grounded || b.y > y + 0.2 || l.some(([x, z, w, d]) => Math.abs(b.x - x) < w && Math.abs(b.z - z) < d); }
  /** For the bot: the nearest cushion, while it matters. */
  get refuge(): { x: number; z: number; left: number } | null { if (this.boil < 0) return null; const b = this.g.player.b, q = [...mats5].sort((m, n) => Math.hypot(m[0] - b.x, m[1] - b.z) - Math.hypot(n[0] - b.x, n[1] - b.z))[0]; return { x: q[0], z: q[1], left: 1 }; }
  /** How long till the arena's floor is hot; under nought if it is. Nine if nobody's said anything. */
  get due(): number { return this.boil < 0 ? 9 : BOIL.warn - this.boil; }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b; this.excuse(dt); this.shield(dt); this.you = Math.max(0, this.you - dt); this.him = Math.max(0, this.him - dt); if (this.you > 0 && Math.random() < dt * 14) g.fx.mote(p.chest(V).clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.9, (Math.random() - 0.5) * 0.8)), INK.red, 0.9, 0.07, 0.6); if (this.him > 0 && g.boss && Math.random() < dt * 20) g.fx.mote(g.boss.head(V).clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 1, (Math.random() - 0.5) * 2)), INK.mint, 0.9, 0.09, 0.7);
    if (!inFridge(b)) return; const q = lavaAt(clock), home = b.z > HOME.z0 - 12 && b.z < HOME.z1 + 4; let hot = 0, hot2 = 0; if (home) { hot = q.on ? 1 : q.warn * 0.9; if (q.warn > 0) g.hint('lava', 'THE FLOOR IS LAVA'); if (q.n !== this.n) { this.n = q.n; g.audio.play('chargeShot', 0.6, 0.4); g.audio.gust(1, 0.4); g.audio.play('splash', 0.6, 0.5); } if (q.on && b.z > HOME.z0 + 1 && b.z < HOME.z1) this.scald(dt, HOME.y, cushions, 11); if (q.on) this.scaldThem(dt, HOME.y, cushions); }
    if (this.boil >= 0) { const was = this.boil; this.boil += dt; if (!this.boiler?.alive) this.boil = -1; else if (this.boil < BOIL.warn) { hot2 = Math.min(0.9, (this.boil / BOIL.warn) * 0.95); } else { if (was < BOIL.warn) { g.audio.play('chargeShot', 0.8, 0.35); g.audio.gust(1.2, 0.5); g.audio.play('titanCrush', 0.5, 0.6); g.fx.shake = Math.max(g.fx.shake, 0.5); } hot2 = 1; this.scald(dt, PAGE1.y, mats5, this.boilDmg); this.scaldThem(dt, PAGE1.y, mats5); if (this.boil > BOIL.warn + this.boilFor) this.boil = -1; } }
    g.city.crayon.update(clock, b as never, hot, hot2);
  }
  private scald(dt: number, y: number, l: typeof cushions, dmg: number): void { const g = this.g, p = g.player, b = p.b; this.burnT -= dt; if (Math.random() < dt * 20) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * 14, y + 0.1, b.z + (Math.random() - 0.5) * 14).clone(), INK.orange, 1.6, 0.09, 1); if (p.dead || b.y > y + HIGH + 0.2 || this.safe(b, y, l) || this.burnT > 0) return; this.burnT = 0.5; p.take(dmg * g.hardDmg, 0, { x: b.x + 0.1, z: b.z }, { soft: true }); g.audio.play('chargeShot', 0.4, 0.8); g.fx.burst(V.set(b.x, y + 0.1, b.z), INK.orange, 22, { speed: 2, up: 5, size: 0.08, life: 0.6 }); g.hint('hot', 'GET ON A CUSHION'); }
  private scaldThem(dt: number, y: number, l: typeof cushions): void { for (const e of [...this.g.enemies]) { if (!e.alive || e.d.boss || !inFridge(e.b) || Math.abs(e.b.y - y) > 0.3 || (y === HOME.y && (e.b.z < HOME.z0 || e.b.z > HOME.z1)) || this.safe(e.b, y, l)) continue; const t = (this.foes.get(e) ?? 0) - dt; if (t > 0) { this.foes.set(e, t); continue; } this.foes.set(e, 0.6); e.hurt(17, 8, { x: e.b.x + 0.1, z: e.b.z }, { shot: true }); this.g.fx.burst(V.set(e.b.x, y + 0.1, e.b.z), INK.orange, 14, { speed: 2, up: 4, size: 0.07, life: 0.5 }); } }
  /** He's said it, so it is. */
  floorIs(by: Enemy, dmg: number): void { this.boil = 0; this.boiler = by; this.boilDmg = dmg; this.boilFor = by.phase >= 2 ? BOIL.two : BOIL.on; this.burnT = 0; this.g.hint('lava', 'THE FLOOR IS LAVA'); }
  /** Tag. */
  tag(): void { this.you = IT.t; this.him = 0; this.g.hud.say('YOU ARE IT'); }
  /** No you are. */
  back(): void { this.you = 0; this.him = IT.t * 0.8; this.g.hud.say('HE IS IT'); this.g.audio.play('pip_trill', 0.6, 0.8); }
  /** Out of the eyes: a line, and another line. */
  eyes(by: Enemy, dmg: number): void { const g = this.g, n = by.phase >= 2 ? 5 : 3; for (let i = 0; i < n; i++) g.after(i * 0.55, () => { if (!by.alive || by.state === 'broken') return; const b = g.player.b, a = Math.atan2(b.x - by.b.x, b.z - by.b.z), o = i % 3 === 0 ? 0 : (i % 2 ? 1 : -1) * 0.16; g.redLine(by.b.x + Math.sin(a) * 0.8, by.b.z + Math.cos(a) * 0.8, by.b.x + Math.sin(a + o) * 26, by.b.z + Math.cos(a + o) * 26, by.b.y, 0.7, dmg, by); g.audio.play('zap', 0.4, 1.4); }); }
  // --- NO YOU DID NOT. She's lent you the rule
  /** Somebody's got you. Only they didn't. */
  didNot(from: { x: number; z: number }): boolean {
    const g = this.g, p = g.player, b = p.b; if (!g.save.items.includes('didnot')) return false; if (this.said < DIDNOT.for) return true; if (this.rest > 0) return false;
    this.rest = DIDNOT.every; this.said = 0; this.from = Math.atan2(from.x - b.x, from.z - b.z); g.hud.say('NO YOU DID NOT'); g.audio.play('pip_trill', 0.7, 0.9); g.audio.play('punchBlock', 0.6, 1.3); g.audio.scratch(); g.fx.shock(b.x, b.y, b.z, 3, INK.mint, 0.4); g.fx.burst(p.chest(V), INK.mint, 26, { speed: 5, size: 0.06 }); g.fx.shake = Math.max(g.fx.shake, 0.2); g.stop(0.07); g.input.rumble(0.5, 120); return true;
  }
  private excuse(dt: number): void {
    const g = this.g, p = g.player; this.said += dt; if (this.rest > 0 && (this.rest -= dt) <= 0) { g.audio.play('pip_chirp', 0.4, 1.1); g.fx.glint(p.chest(V), '#5ef0c8', 1.4); }
    const k = this.said < DIDNOT.for + 0.3 ? Math.min(1, this.said * 14) * Math.min(1, (DIDNOT.for + 0.3 - this.said) / 0.3) : 0; if (!this.mine) { if (!k) return; this.mine = circle(); g.scene.add(this.mine); } this.mine.visible = k > 0.03; if (!this.mine.visible) return;
    this.mine.position.set(p.b.x + Math.sin(this.from) * 0.75, p.b.y + 0.95, p.b.z + Math.cos(this.from) * 0.75); this.mine.rotation.set(0, this.from, Math.floor(g.time * 7) * 0.7); this.mine.scale.setScalar(k * 0.62);
  }
}
