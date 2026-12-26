// What goes on in the Toy Cupboard: a train, two marbles, and a fist on a spring that comes back.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, inkMat } from '../render/ink';
import { fistParts } from '../rig/toy';
import { BOX, inToys, marbleAt, marbles, RUN, trainAt, TRACK } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
interface Fist { by: Enemy | null; x: number; y: number; z: number; yaw: number; t: number; dmg: number; post: number; out: number; far: number; m: THREE.Group; coil: THREE.Mesh; went: Set<unknown>; back: boolean }
interface Ball { x: number; z: number; t: number; wait: number; dir: number; dmg: number; by: Enemy; m: THREE.Mesh; hit: boolean }
/** One lot of marbles: how fat, how far apart, how fast. */
export const ROW = { r: 1.15, gap: 3.1, v: 11, warn: 1.15, lanes: 10 };
/** Which lanes are left clear: two together, and never far from where he's stood. */
export const gapFor = (x: number, roll: number): number => { const at = Math.floor((x - BOX.x) / ROW.gap + ROW.lanes / 2), k = at + (roll < 0.5 ? -2 : 1); return Math.max(0, Math.min(ROW.lanes - 2, k < 0 ? at + 1 : k > ROW.lanes - 2 ? at - 2 : k)); };
export const laneX = (i: number): number => BOX.x + (i - ROW.lanes / 2 + 0.5) * ROW.gap;

export class Toys {
  private fists: Fist[] = []; private balls: Ball[] = []; private bumped = 0; private far = 99; private wind = 0; private ready = false; private att = false; private readonly glove = inkMat({ color: '#b5302a' }); private readonly cuff = inkMat({ color: '#e0b030' }); private readonly lit = inkMat({ color: '#ffd0a0', emissive: '#ffb14a', glow: 1 }); private readonly steel = inkMat({ color: '#b6bcc6' }); private readonly ballGeo = new THREE.SphereGeometry(ROW.r, 22, 16); private readonly glass = ['#d8553f', '#4f8fd0', '#5aa06a', '#dcae3a'].map((c) => inkMat({ color: c, emissive: c, glow: 0.22 }));
  constructor(private readonly g: Game) {}
  clear(): void { for (const f of this.fists) this.home(f); this.fists = []; for (const b of this.balls) this.g.scene.remove(b.m); this.balls = []; this.wind = 0; this.ready = false; }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player; this.bumped -= dt; if (inToys(p.b)) { g.city.toys.update(clock); this.train(clock); this.run(clock); } this.flying(dt); this.rolling(dt);
    // the key in your back, if you've got one
    const a = p.state === 'attack' || p.state === 'art'; if (a) { this.att = true; this.wind = 0; } else { if (this.att) { this.att = false; this.ready = false; } if (g.wears('winder') && !p.dead && !this.ready && (this.wind += dt) >= 2.5) { this.ready = true; g.audio.count(0.14, true); g.fx.glint(p.chest(V), '#ffd27a', 1.4); } }
  }
  /** What the next one's worth. */
  struck(): number { if (!this.ready) return 1; this.ready = false; this.g.audio.count(0.4, false); this.g.fx.shock(this.g.player.b.x, this.g.player.b.y, this.g.player.b.z, 2.2, INK.orange, 0.3); return 1.5; }

  // --- the furniture
  private bump(x: number, z: number, dmg: number, say: string): void { const g = this.g, p = g.player; if (this.bumped > 0 || p.dead) return; if (p.take(dmg * g.hardDmg, 30, { x, z }, { red: true, big: true }) === 'safe') return; this.bumped = 1.1; g.audio.thud(1); g.hint('toys', say); }
  private train(t: number): void {
    const g = this.g, p = g.player.b, cars = trainAt(t); let near = 99;
    cars.forEach((q, i) => { const hit = (o: { x: number; z: number; r: number; y: number }): boolean => { const dx = o.x - q.x, dz = o.z - q.z, f = dx * Math.sin(q.yaw) + dz * Math.cos(q.yaw), s = dx * Math.cos(q.yaw) - dz * Math.sin(q.yaw); return Math.abs(f) < 1.25 + o.r * 0.5 && Math.abs(s) < TRACK.half + o.r * 0.6 && o.y < TRACK.y + 1.35; }; if (hit(p)) { const s = Math.sign((p.x - q.x) * Math.cos(q.yaw) - (p.z - q.z) * Math.sin(q.yaw)) || 1; this.bump(p.x - Math.cos(q.yaw) * s, p.z + Math.sin(q.yaw) * s, 24, 'IT DOES NOT STOP'); } for (const e of g.enemies) if (e.alive && !e.d.boss && !e.d.fixed && e.state !== 'hurt' && hit({ ...e.b })) { e.hurt(34, 20, { x: q.x, z: q.z }, { shot: true }); e.shove(Math.atan2(e.b.x - q.x, e.b.z - q.z), 7); g.audio.thud(0.7); } if (i === 0) near = Math.hypot(p.x - q.x, p.z - q.z); });
    if (near < 9 && this.far >= 9) { g.audio.count(0.12, true); g.audio.gust(0.5, 0.16); } this.far = near; const f = g.city.toys.funnel; if (near < 40 && Math.random() < 0.16) g.fx.mote(f.clone(), INK.paper, 0.9, 0.17, 1.3);
  }
  private run(t: number): void { const p = this.g.player.b; if (p.z < RUN.z0 - 3 || p.z > RUN.z1 + 3) return; for (const m of marbles) { const q = marbleAt(m, t); if (q && Math.hypot(p.x - q.x, p.z - q.z) < RUN.r + p.r * 0.7 && p.y < q.y + RUN.r * 0.75) this.bump(q.x, q.z + 0.4, 28, 'ONE SIDE, AND THEN THE OTHER'); } }

  // --- a fist on a spring
  /** Out, and back again. It does it both ways. Nobody means you. */
  launch(by: Enemy | null, x: number, y: number, z: number, yaw: number, far: number, dmg: number, post: number): void {
    const k = by ? 2.1 : 1.15, m = new THREE.Group(), q = fistParts(k), add = (gs: THREE.BufferGeometry[], mt: THREE.Material) => m.add(new THREE.Mesh(mergeGeometries(gs), mt)); add(q.glove, this.glove); add(q.cuff, this.cuff); add(q.knuckle, this.lit); for (const c of m.children) { (c as THREE.Mesh).geometry.rotateX(-Math.PI / 2); c.castShadow = true; } m.rotation.y = yaw; m.position.set(x, y, z);
    const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 150 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.7) * 0.11 * k, Math.sin(i * 0.7) * 0.11 * k, (i / 149) * 8))), 420, 0.02 * k, 5).scale(1, 1, 1 / 8), this.steel); this.g.scene.add(m, coil); if (by?.fig) by.fig.weapon.group.visible = false; else if (!by) this.g.player.rig.arms.fist.group.visible = false;
    this.fists.push({ by, x, y, z, yaw, t: 0, dmg, post, out: 0.12 + far / 24, far, m, coil, went: new Set(), back: false }); this.g.audio.play('zap', 0.4, 0.5); this.g.audio.gust(0.3, 0.3); this.g.audio.count(0.4, false);
  }
  /** Back on the end of whoever's arm it was. */
  private home(f: Fist): void { this.g.scene.remove(f.m, f.coil); f.coil.geometry.dispose(); for (const c of f.m.children) (c as THREE.Mesh).geometry.dispose(); if (f.by?.fig) f.by.fig.weapon.group.visible = true; else if (!f.by) this.g.player.rig.arms.fist.group.visible = this.g.player.holding === 'fist'; }
  /** Is there one of them on its way out already? */
  get away(): boolean { return this.fists.some((f) => !f.by); }
  private flying(dt: number): void {
    const g = this.g; for (let i = this.fists.length - 1; i >= 0; i--) {
      const f = this.fists[i], o = f.by ? f.by.b : g.player.b, S = f.by ? 1.9 : 1.15; f.t += dt; const hold = f.by ? 0.16 : 0.05, k = f.t < f.out ? 1 - (1 - f.t / f.out) ** 2 : f.t < f.out + hold ? 1 : Math.max(0, 1 - ((f.t - f.out - hold) / f.out) ** 1.6), ex = f.x + Math.sin(f.yaw) * f.far, ez = f.z + Math.cos(f.yaw) * f.far, hx = o.x + Math.sin(f.yaw) * 0.6, hz = o.z + Math.cos(f.yaw) * 0.6, back = f.t > f.out + hold; const sx = back ? hx : f.x, sz = back ? hz : f.z, sy = back ? o.y + S : f.y, x = sx + (ex - sx) * k, z = sz + (ez - sz) * k, y = sy + ((f.by ? Math.min(f.y, o.y + 1.15) : f.y) - sy) * k;
      if (!f.back && k > 0.05 && f.t < f.out && (f.by ? g.blocked(f.m.position.x, y, f.m.position.z, x, y, z) : g.world.ray(f.m.position.x, y, f.m.position.z, x, y, z) < 1)) { f.far *= k; f.t = f.out; g.audio.thud(0.8); g.fx.burst(V.set(x, y, z), INK.paper, 14, { speed: 4, size: 0.05 }); } if (back && !f.back) { f.back = true; f.went.clear(); g.audio.gust(0.25, 0.2, true); }
      f.m.position.set(x, y, z); const L = Math.hypot(x - hx, z - hz); f.coil.position.set(hx, o.y + S, hz); f.coil.lookAt(f.m.position); f.coil.scale.set(1, 1, Math.max(0.05, L));
      if (f.by) { const p = g.player; if (!f.went.has(p) && Math.hypot(p.b.x - x, p.b.z - z) < 0.85 + p.b.r && p.b.y < y + 0.7 && p.b.y + 1.7 > y - 0.7) { f.went.add(p); p.take(f.dmg * (f.back ? 0.8 : 1) * g.hardDmg, f.post, { x: x - Math.sin(f.yaw) * (f.back ? -1 : 1), z: z - Math.cos(f.yaw) * (f.back ? -1 : 1) }, { by: f.by, big: true }); } }
      else for (const e of [...g.enemies]) if (e.alive && !f.went.has(e) && Math.hypot(e.b.x - x, e.b.z - z) < 0.75 + e.b.r && y > e.b.y - 0.4 && y < e.b.y + e.d.h + 0.4) { f.went.add(e); e.hurt(f.dmg * (f.back ? 0.7 : 1), f.post * (f.back ? 0.6 : 1), { x: x - Math.sin(f.yaw) * (f.back ? -1 : 1), z: z - Math.cos(f.yaw) * (f.back ? -1 : 1) }); g.audio.play('hit', 0.7, 0.7); g.audio.thud(0.6); g.stop(0.05); g.fx.glint(e.head(), '#fff4d8', 1); }
      if (f.t > f.out * 2 + hold || (f.by && !f.by.alive)) { this.home(f); this.fists.splice(i, 1); g.audio.clang(0.35, 1.5); }
    }
  }

  // --- sold separately
  /** A row of them, from the wall you're furthest from. */
  roll(by: Enemy, dmg: number, wait = 0): void {
    this.g.after(wait, () => { if (!by.alive) return; const g = this.g, p = g.player.b, dir = p.z > BOX.z ? 1 : -1, k = gapFor(p.x, Math.random()), z0 = BOX.z - dir * (BOX.d - 1); g.audio.thud(0.7); for (let i = 0; i < ROW.lanes; i++) if (i !== k && i !== k + 1) { const x = laneX(i), m = new THREE.Mesh(this.ballGeo, this.glass[i % 4]); m.castShadow = true; m.position.set(x, BOX.y + 7, z0); g.scene.add(m); this.balls.push({ x, z: z0, t: 0, wait: ROW.warn, dir, dmg, by, m, hit: false }); g.fx.line(x, z0, x, BOX.z + dir * (BOX.d - 1), BOX.y, 0.5, INK.red, ROW.warn + 0.2); } });
  }
  private rolling(dt: number): void {
    const g = this.g, p = g.player; let struck = false; for (let i = this.balls.length - 1; i >= 0; i--) { const b = this.balls[i]; b.t += dt; const fall = Math.min(1, b.t / 0.7), y = BOX.y + ROW.r + 6 * (1 - fall * fall); if (b.t > b.wait) { b.z += b.dir * ROW.v * dt; /* into the back of the bricks */ if (g.world.floor(b.x, b.z + b.dir * ROW.r * 0.7, BOX.y + 3.6) > BOX.y + 0.9) { g.audio.clang(0.4, 1.5); g.fx.burst(V.set(b.x, BOX.y + 1, b.z), INK.paper, 16, { speed: 5, size: 0.08 }); g.scene.remove(b.m); this.balls.splice(i, 1); continue; } b.m.rotation.x += (b.dir * ROW.v * dt) / ROW.r; } b.m.position.set(b.x, y, b.z); if (!struck && !b.hit && b.t > b.wait && Math.hypot(p.b.x - b.x, p.b.z - b.z) < ROW.r + p.b.r * 0.7 && p.b.y < BOX.y + ROW.r * 1.6) { b.hit = struck = true; p.take(b.dmg * g.hardDmg, 34, { x: b.x, z: b.z - b.dir * 0.5 }, { red: true, by: b.by, big: true }); } if (Math.abs(b.z - BOX.z) > BOX.d - 0.6 && b.t > b.wait + 1) { g.scene.remove(b.m); this.balls.splice(i, 1); if (i % 3 === 0) g.audio.clang(0.3, 1.8); g.fx.burst(V.set(b.x, BOX.y + 1, b.z), INK.paper, 8, { speed: 4, size: 0.06 }); } }
  }
  /** For the bot: which way to be out of the way of the marbles, if any. */
  dodgeX(x: number): number { const l = this.balls.filter((b) => !b.hit && (this.g.player.b.z - b.z) * b.dir > -1.5); if (!l.length || !l.some((b) => Math.abs(b.x - x) < ROW.r + 0.45)) return 0; for (let d = 0.2; d < 34; d += 0.2) for (const s of [1, -1]) { const q = x + s * d; if (Math.abs(q - BOX.x) < BOX.w - 0.5 && !l.some((b) => Math.abs(b.x - q) < ROW.r + 0.5)) return s; } return 0; }
}

