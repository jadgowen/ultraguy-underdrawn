// What goes on on the Fridge Door: the floor, when it's lava; who's It; and the dog.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { makePup } from '../rig/wax';
import { cushions, HIGH, HOME, inFridge, lavaAt, mats5, PAGE1 } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3(), wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** On the page: how long you get, and how long it's on for. */
export const BOIL = { warn: 2.1, on: 3.4, two: 4.6 };
/** Being It: how long, and how much worse everything is. */
export const IT = { t: 9, k: 1.25 };
export class Fridge {
  /** Seconds since he said so; -1 if he hasn't. */ private boil = -1; private boilFor = 0; private boilDmg = 0; private boiler: Enemy | null = null; private burnT = 0; private readonly foes = new Map<Enemy, number>(); private n = 0; /** Who's It, and for how much longer. */ you = 0; him = 0;
  private dog: ReturnType<typeof makePup> | null = null; private readonly d = { x: 0, y: 0, z: 0, yaw: 0, t: 0, cd: 3, sp: 0, on: false, e: null as Enemy | null };
  private disc: THREE.Group | null = null; private discK = 0;
  constructor(private readonly g: Game) {}
  /** It's a circle. He drew it in front of him, so there it is. */
  private shield(dt: number): void {
    const g = this.g, e = g.boss, on = !!e && e.s.k === 'dad' && e.state === 'attack' && e.move?.special === 'shield' && e.t > 0.25 && e.t < e.move.hit; this.discK += ((on ? 1 : 0) - this.discK) * Math.min(1, dt * 14); if (!this.disc) { if (!on) return; const m = (c: string, o: number) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }), d = (this.disc = new THREE.Group()); d.add(new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), m('#5ef0c8', 0.26))); for (const [r, w, c] of [[1.72, 0.07, '#2f6fc4'], [1.62, 0.04, '#2f6fc4'], [1.1, 0.05, '#d8372c'], [0.5, 0.05, '#f4c92a']] as const) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, w, 6, 40).scale(1, 0.96, 1), m(c, 0.95)); t.rotation.z = r * 3; d.add(t); } g.scene.add(d); }
    this.disc.visible = this.discK > 0.03; if (e && this.disc.visible) { const y = e.yaw; this.disc.position.set(e.b.x + Math.sin(y) * 1.35, e.b.y + 1.75, e.b.z + Math.cos(y) * 1.35); this.disc.rotation.set(0, y, Math.floor(g.time * 7) * 0.7); this.disc.scale.setScalar(this.discK); }
  }
  clear(): void { this.boil = -1; this.boiler = null; this.you = this.him = 0; this.foes.clear(); this.d.on = false; this.d.e = null; if (this.dog) this.dog.root.visible = false; }
  /** Is it safe there? Off the ground is. */
  private safe(b: { x: number; y: number; z: number; grounded: boolean }, y: number, l: typeof cushions): boolean { return !b.grounded || b.y > y + 0.2 || l.some(([x, z, w, d]) => Math.abs(b.x - x) < w && Math.abs(b.z - z) < d); }
  /** For the bot: the nearest cushion, while it matters. */
  get refuge(): { x: number; z: number; left: number } | null { if (this.boil < 0) return null; const b = this.g.player.b, q = [...mats5].sort((m, n) => Math.hypot(m[0] - b.x, m[1] - b.z) - Math.hypot(n[0] - b.x, n[1] - b.z))[0]; return { x: q[0], z: q[1], left: 1 }; }
  /** How long till the arena's floor is hot; under nought if it is. Nine if nobody's said anything. */
  get due(): number { return this.boil < 0 ? 9 : BOIL.warn - this.boil; }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b; this.follow(dt); this.shield(dt); this.you = Math.max(0, this.you - dt); this.him = Math.max(0, this.him - dt); if (this.you > 0 && Math.random() < dt * 14) g.fx.mote(p.chest(V).clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.9, (Math.random() - 0.5) * 0.8)), INK.red, 0.9, 0.07, 0.6); if (this.him > 0 && g.boss && Math.random() < dt * 20) g.fx.mote(g.boss.head(V).clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 1, (Math.random() - 0.5) * 2)), INK.mint, 0.9, 0.09, 0.7);
    if (!inFridge(b)) return; const q = lavaAt(clock), home = b.z > HOME.z0 - 12 && b.z < HOME.z1 + 4; let hot = 0, hot2 = 0; if (home) { hot = q.on ? 1 : q.warn * 0.9; if (q.warn > 0) g.hint('lava', 'THE FLOOR IS LAVA'); if (q.n !== this.n) { this.n = q.n; g.audio.play('chargeShot', 0.6, 0.4); g.audio.gust(1, 0.4); g.audio.play('splash', 0.6, 0.5); } if (q.on && b.z > HOME.z0 + 1 && b.z < HOME.z1) this.scald(dt, HOME.y, cushions, 11); if (q.on) this.scaldThem(dt, HOME.y, cushions); }
    if (this.boil >= 0) { const was = this.boil; this.boil += dt; if (!this.boiler?.alive) this.boil = -1; else if (this.boil < BOIL.warn) { hot2 = Math.min(0.9, (this.boil / BOIL.warn) * 0.95); } else { if (was < BOIL.warn) { g.audio.play('chargeShot', 0.8, 0.35); g.audio.gust(1.2, 0.5); g.audio.play('titanCrush', 0.5, 0.6); g.fx.shake = Math.max(g.fx.shake, 0.5); } hot2 = 1; this.scald(dt, PAGE1.y, mats5, this.boilDmg); this.scaldThem(dt, PAGE1.y, mats5); if (this.boil > BOIL.warn + this.boilFor) this.boil = -1; } }
    g.city.crayon.update(clock, b as never, hot, hot2);
  }
  private scald(dt: number, y: number, l: typeof cushions, dmg: number): void { const g = this.g, p = g.player, b = p.b; this.burnT -= dt; if (Math.random() < dt * 20) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * 14, y + 0.1, b.z + (Math.random() - 0.5) * 14).clone(), INK.orange, 1.6, 0.09, 1); if (p.dead || b.y > y + HIGH + 0.2 || this.safe(b, y, l) || this.burnT > 0) return; this.burnT = 0.5; p.take(dmg * g.hardDmg, 0, { x: b.x + 0.1, z: b.z }, { soft: true }); g.audio.play('chargeShot', 0.4, 0.8); g.fx.burst(V.set(b.x, y + 0.1, b.z), INK.orange, 22, { speed: 2, up: 5, size: 0.08, life: 0.6 }); g.hint('hot', 'GET ON A CUSHION'); }
  private scaldThem(dt: number, y: number, l: typeof cushions): void { for (const e of [...this.g.enemies]) { if (!e.alive || e.d.boss || !inFridge(e.b) || Math.abs(e.b.y - y) > 0.3 || (y === HOME.y && (e.b.z < HOME.z0 || e.b.z > HOME.z1)) || this.safe(e.b, y, l)) continue; const t = (this.foes.get(e) ?? 0) - dt; if (t > 0) { this.foes.set(e, t); continue; } this.foes.set(e, 0.6); e.hurt(17, 8, { x: e.b.x + 0.1, z: e.b.z }, { shot: true }); this.g.fx.burst(V.set(e.b.x, y + 0.1, e.b.z), INK.orange, 14, { speed: 2, up: 4, size: 0.07, life: 0.5 }); } }
  /** He's said it, so it is. */
  floorIs(by: Enemy, dmg: number): void { this.boil = 0; this.boiler = by; this.boilDmg = dmg; this.boilFor = by.phase === 2 ? BOIL.two : BOIL.on; this.burnT = 0; this.g.hint('lava', 'THE FLOOR IS LAVA'); }
  /** Tag. */
  tag(): void { this.you = IT.t; this.him = 0; this.g.hud.say('YOU ARE IT'); }
  /** No you are. */
  back(): void { this.you = 0; this.him = IT.t * 0.8; this.g.hud.say('HE IS IT'); this.g.audio.play('pip_trill', 0.6, 0.8); }
  /** Out of the eyes: a line, and another line. */
  eyes(by: Enemy, dmg: number): void { const g = this.g, n = by.phase === 2 ? 5 : 3; for (let i = 0; i < n; i++) g.after(i * 0.55, () => { if (!by.alive || by.state === 'broken') return; const b = g.player.b, a = Math.atan2(b.x - by.b.x, b.z - by.b.z), o = i % 3 === 0 ? 0 : (i % 2 ? 1 : -1) * 0.16; g.redLine(by.b.x + Math.sin(a) * 0.8, by.b.z + Math.cos(a) * 0.8, by.b.x + Math.sin(a + o) * 26, by.b.z + Math.cos(a + o) * 26, by.b.y, 0.7, dmg, by); g.audio.play('zap', 0.4, 1.4); }); }
  // --- DOG. It comes with you. It didn't ask
  private follow(dt: number): void {
    const g = this.g, p = g.player, b = p.b, d = this.d; if (!g.save.items.includes('pup')) return; if (!this.dog) { this.dog = makePup(true); this.dog.root.scale.setScalar(0.86); g.scene.add(this.dog.root); } const root = this.dog.root, far = Math.hypot(b.x - d.x, b.z - d.z);
    if (!d.on || far > 17 || Math.abs(b.y - d.y) > 4.5) { if (!b.grounded || p.dead) { root.visible = d.on && far < 17; if (!d.on) return; } else { d.on = true; d.x = b.x - Math.sin(p.yaw) * 1.3; d.z = b.z - Math.cos(p.yaw) * 1.3; d.y = g.world.floor(d.x, d.z, b.y); if (d.y < b.y - 1) { d.x = b.x; d.z = b.z; d.y = b.y; } d.e = null; g.fx.burst(V.set(d.x, d.y + 0.5, d.z), INK.orange, 14, { speed: 2, size: 0.05 }); } }
    root.visible = true; d.t += dt; d.cd -= dt; if (d.e && (!d.e.alive || d.e.cut)) d.e = null; if (!d.e && d.cd <= 0 && !p.dead) { let s = 8.5; for (const e of g.enemies) if (e.alive && e.aware && !e.cut && Math.abs(e.b.y - b.y) < 1.2 && e.dist() < s) { s = e.dist(); d.e = e; } }
    const to = d.e ? { x: d.e.b.x, z: d.e.b.z, near: d.e.b.r + 0.75 } : { x: b.x + Math.cos(p.yaw) * 1.3 - Math.sin(p.yaw) * 1.1, z: b.z - Math.sin(p.yaw) * 1.3 - Math.cos(p.yaw) * 1.1, near: 0.5 }; const dx = to.x - d.x, dz = to.z - d.z, l = Math.hypot(dx, dz); let sp = 0;
    if (l > to.near) { sp = Math.min(d.e ? 10.5 : 9, (l - to.near) * 5 + 1.2); const v = Math.min(sp * dt, l - to.near), nx = d.x + (dx / l) * v, nz = d.z + (dz / l) * v, f = g.world.floor(nx, nz, d.y + 0.2); d.yaw += wrap(Math.atan2(dx, dz) - d.yaw) * Math.min(1, dt * 11); if (f > d.y - 1.4) { d.x = nx; d.z = nz; d.y += (f - d.y) * Math.min(1, dt * 14); } else { d.e = null; sp = 0; } } else if (d.e) { const e = d.e; d.e = null; d.cd = 5; d.t = 0; e.hurt(26 * p.dmgMul, 14, { x: d.x, z: d.z }, { shot: true }); g.audio.play('pip_chirp', 0.6, 0.55); g.audio.play('hit', 0.5, 1.4); g.fx.glint(V.set(d.x, d.y + 1, d.z), '#5ef0c8', 1.2); }
    d.sp += (sp - d.sp) * Math.min(1, dt * 10); root.position.set(d.x, d.y, d.z); root.rotation.y = d.yaw; const bit = d.cd > 4.5; this.dog.pose({ state: bit ? 'attack' : 'chase', t: d.t, wind: 0.02, hit: 0.18, tm: g.time, dt, speed: d.sp } as never);
  }
}
