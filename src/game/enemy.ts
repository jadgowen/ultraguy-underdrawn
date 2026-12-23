// The rubbed-out: how they notice you, close in, pick a swing, and come apart.
import * as THREE from 'three';
import { type Body as Figure, makeBlot, makeBody } from '../rig/bodies';
import { Trail } from '../render/fx';
import { INK, type InkMat } from '../render/ink';
import type { Body } from '../world/collide';
import type { Spawn } from '../world/layout';
import type { Game } from './game';
import { type Def, DEFS, type Move, ROAR, RULES, SETS } from './moves';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const V = new THREE.Vector3(), W = new THREE.Vector3();
type State = 'idle' | 'chase' | 'attack' | 'hurt' | 'broken' | 'impaled' | 'roar' | 'home' | 'dead' | 'finish';

export class Enemy {
  readonly d: Def; readonly b: Body; yaw: number; hp: number; post = 0; state: State = 'idle'; t = 0;
  readonly fig: Figure | null = null; private readonly blot: ReturnType<typeof makeBlot> | null = null;
  readonly root: THREE.Group; private readonly trail: Trail | null = null;
  move: Move | null = null; private cd = 0; private postHold = 0; private landed = false; private glinted = false; private side = 1; private sideT = 0; private readonly cds = new Map<string, number>();
  private flash = 0; private vis = 0; private smoothY: number; private gone = 0; phase = 1; private speed = 0; private rel = 0; seen = 0; showBar = 0; private lost = 0; private leapFrom = new THREE.Vector3(); private leapTo = new THREE.Vector3(); private stepT = 0;
  constructor(readonly g: Game, readonly s: Spawn) {
    this.d = DEFS[s.k]; this.hp = this.maxHp; this.yaw = (s.yaw * Math.PI) / 180; this.b = { x: s.x, y: s.y, z: s.z, vy: 0, r: this.d.r, h: this.d.h, grounded: true }; this.smoothY = s.y;
    if (s.k === 'blot') { this.blot = makeBlot(); this.root = this.blot.root; } else { this.fig = makeBody(s.k); this.root = this.fig.h.root; const set = SETS[this.fig.side]; this.fig.h.setStance(s.idle === 'slump' ? set.slump : set.stance, 0.01); this.trail = new Trail(new THREE.Color(s.k === 'proof' ? '#ff5040' : '#e8ddc4')); g.scene.add(this.trail.mesh); }
    this.root.scale.setScalar(this.d.scale); g.scene.add(this.root); this.place();
  }
  get maxHp(): number { return Math.round(this.d.hp * this.g.hard); }
  get alive(): boolean { return this.state !== 'dead' && this.state !== 'finish'; }
  get aware(): boolean { return this.state !== 'idle' && this.state !== 'home'; }
  private get set() { return SETS[this.fig?.side ?? 'R']; }
  head(out = new THREE.Vector3()): THREE.Vector3 { return out.set(this.b.x, this.smoothY + this.d.h * 0.62, this.b.z); }
  dispose(): void { this.g.scene.remove(this.root); if (this.trail) this.g.scene.remove(this.trail.mesh); }
  private place(): void { this.root.position.set(this.b.x, this.smoothY, this.b.z); this.root.rotation.y = this.yaw; }
  dist(): number { const p = this.g.player.b; return Math.hypot(p.x - this.b.x, p.z - this.b.z); }
  private set2(s: State): void { this.state = s; this.t = 0; }
  sees(): boolean { const p = this.g.player.b; const d = this.dist(); if (this.g.player.dead || Math.abs(p.y - this.b.y) > 7) return false; if (d > this.d.sight) return false; const a = Math.abs(wrap(Math.atan2(p.x - this.b.x, p.z - this.b.z) - this.yaw)); if (d > (this.g.player.quiet ? 1.6 : 4) && a > 1.25 && !this.aware) return false; return this.g.world.ray(this.b.x, this.b.y + this.d.h * 0.8, this.b.z, p.x, p.y + 1.3, p.z) >= 1; }
  wake(): void { if (this.state !== 'idle' && this.state !== 'home') return; if (this.s.k === 'first') { this.set2('roar'); this.fig!.h.play(ROAR.L, 0.3); this.g.audio.play('quake', 0.8, 0.8); } else { this.set2('chase'); this.cd = 0.3 + Math.random() * 0.5; if (this.fig) this.fig.h.setStance(this.set.stance, 0.35); } if (this.d.boss) this.g.bossUp(this); }

  /** Hit by you. */
  hurt(dmg: number, post: number, from: { x: number; z: number }, o: { crit?: boolean; shot?: boolean } = {}): void {
    if (!this.alive || this.state === 'roar') return;
    const was = this.aware; this.hp -= dmg; this.flash = 1; this.showBar = 5; this.wake();
    const at = this.head(V).clone(); const away = W.set(this.b.x - from.x, 0, this.b.z - from.z).normalize().clone();
    this.g.fx.burst(at, INK.ink, o.crit ? 60 : 16, { speed: o.crit ? 6 : 3.6, size: 0.075, life: 0.8, dir: away.clone().multiplyScalar(3), floor: this.b.y }); this.g.fx.splat(this.b.x + away.x * (0.6 + Math.random()), this.b.y, this.b.z + away.z * (0.6 + Math.random()), 0.3 + Math.random() * 0.4 + (o.crit ? 0.6 : 0)); this.g.popup(at, Math.round(dmg), o.crit);
    if (this.hp <= 0) { this.die(); return; }
    if (this.d.boss && this.s.k === 'first' && this.phase === 1 && this.hp < this.maxHp * 0.55 && this.state !== 'impaled') { this.phaseTwo(); return; }
    if (this.state === 'broken' || this.state === 'impaled') return;
    // a posture break's how you get your opening
    this.post += post * (was ? 1 : 1.6); this.postHold = 3; if (this.post >= this.d.post) { this.break(); return; }
    const mid = this.state === 'attack' && this.move && this.t > this.move.hit - 0.12 && this.t < this.move.hit + 0.1; if (this.d.flinch && !mid && !o.shot && this.flinches < this.d.nerve) { this.flinches++; this.calm = 2.6; this.set2('hurt'); this.move = null; this.fig?.h.play(this.set.hurt, 0.04); this.g.world.slide(this.b, away.x * 0.25, away.z * 0.25); }
  }
  /** Shot in the wind-up, or worn down: on its knees and open. */
  break(): void { if (!this.alive) return; this.post = 0; this.move = null; this.set2('broken'); this.b.y = this.g.world.floor(this.b.x, this.b.z, this.b.y + 0.6); this.fig?.h.play(this.set.broken, 0.05); this.g.audio.clang(0.9, 0.55); this.g.audio.play('weakHit', 0.8, 0.7); this.g.fx.glint(this.head(), '#5ef0c8', 2.4); this.g.fx.burst(this.head(), INK.paper, 26, { speed: 5, size: 0.04 }); this.g.stop(0.09); }
  /** The cannon, in the wind-up: that's most of them on their knees. The big ones take two, unless it was the red one. */
  interrupt(): void { if (!this.alive) return; if (!this.d.boss || this.move?.red) { this.break(); return; } this.addPosture(this.d.post * 0.5); if (this.alive && this.state === 'attack') { this.move = null; this.chained = false; this.set2('hurt'); this.fig?.h.play(this.set.hurt, 0.04, 0.6); this.g.audio.clang(0.8, 0.6); this.g.stop(0.07); } }
  /** Can the cannon turn this swing aside right now? */
  get parryable(): boolean { return this.state === 'attack' && !!this.move && this.t >= this.move.hit - RULES.parryLead && this.t < this.move.hit; }
  addPosture(n: number): void { if (!this.alive || this.state === 'broken' || this.state === 'impaled' || this.state === 'roar') return; this.post += n; this.postHold = 3; this.showBar = 5; if (this.post >= this.d.post) this.break(); }
  impale(): void { this.set2('impaled'); this.fig?.h.play(this.set.impaled, 0.06); }
  private phaseTwo(): void { this.phase = 2; this.post = 0; this.move = null; this.set2('roar'); this.fig!.h.play(ROAR.L, 0.2); this.g.phaseTwo(this); }
  private die(): void {
    this.hp = 0; this.move = null; this.g.killed(this);
    if (this.s.k === 'first') { this.set2('finish'); this.fig!.h.play(this.set.kneel, 0.3); return; }
    if (this.state !== 'impaled') this.fig?.h.play(this.set.dead, 0.05); this.set2('dead'); this.g.audio.play('enemyDie', 0.5, 0.7); this.g.audio.play('bodyFall', 0.5);
    if (this.blot) { this.g.fx.splat(this.b.x, this.b.y, this.b.z, 1.2); this.g.audio.play('splash', 0.6, 0.8); }
  }

  private start(m: Move): void { this.move = m; this.set2('attack'); this.landed = false; this.glinted = false; this.fig?.h.play(m.anim, m.w === 0 ? 0.12 : 0.16); if (m.cd) this.cds.set(m.name, m.cd); if (m.red) this.g.audio.scratch(); this.leapFrom.set(this.b.x, this.b.y, this.b.z); }
  private pick(d: number): Move | null {
    const ok = this.d.moves.filter((m) => m.w > 0 && d >= m.min && d <= m.max && (!m.only2 || this.phase === 2) && !(this.cds.get(m.name)! > 0)); if (!ok.length) return null;
    // caught drinking: something long
    let sum = 0; const wt = (m: Move) => m.w * (this.g.player.state === 'heal' && m.min >= 2 ? 3 : 1) * (this.move === m ? 0.4 : 1); for (const m of ok) sum += wt(m); let r = Math.random() * sum; for (const m of ok) if ((r -= wt(m)) <= 0) return m; return ok[0];
  }
  private turn(to: number, rate: number, dt: number): void { const a = wrap(to - this.yaw); this.yaw += Math.sign(a) * Math.min(Math.abs(a), rate * dt); }
  /** A step, if there's floor there: sideways round what's in the way. */
  private walk(dir: number, speed: number, dt: number): void {
    const w = this.g.world, b = this.b; for (const o of [0, 0.6, -0.6, 1.2, -1.2]) { const a = dir + o * this.side, nx = b.x + Math.sin(a) * (b.r + 0.5), nz = b.z + Math.cos(a) * (b.r + 0.5); const f = w.floor(nx, nz, b.y); if (f < b.y - 1) continue; const lo = b.y + 0.7; if (o !== 1.2 && w.ray(b.x, lo, b.z, b.x + Math.sin(a) * (b.r + 0.6), lo, b.z + Math.cos(a) * (b.r + 0.6)) < 1) continue; w.slide(b, Math.sin(a) * speed * dt, Math.cos(a) * speed * dt); this.speed = speed; this.rel = wrap(a - this.yaw); return; }
  }
  private lunge(dist: number, dt: number, over: number): void { const v = (dist / over) * dt, w = this.g.world; const nx = this.b.x + Math.sin(this.yaw) * (this.b.r + v), nz = this.b.z + Math.cos(this.yaw) * (this.b.r + v); if (w.floor(nx, nz, this.b.y) < this.b.y - 1) return; if (this.dist() < this.b.r + 0.75) return; w.slide(this.b, Math.sin(this.yaw) * v, Math.cos(this.yaw) * v); }

  update(dt: number): void {
    const g = this.g, p = g.player, b = this.b, d = this.dist(), to = Math.atan2(p.b.x - b.x, p.b.z - b.z); this.t += dt; this.speed = 0; this.flash = Math.max(0, this.flash - dt * 7); this.showBar -= dt; for (const [k, v] of this.cds) this.cds.set(k, v - dt);
    if ((this.calm -= dt) < 0) this.flinches = 0; this.postHold -= dt; if (this.postHold < 0 && this.state !== 'broken') this.post = Math.max(0, this.post - this.d.post * 0.12 * dt);
    const fast = this.phase === 2 ? 1.14 : 1;
    switch (this.state) {
      case 'idle': this.seen = this.sees() ? this.seen + dt : 0; if (this.seen > (this.s.k === 'proof' || this.d.fixed ? 0.05 : 0.25) && (this.s.k !== 'first' || g.inBoss)) { this.wake(); if (this.s.k === 'sketch') g.audio.scratch(); } break;
      case 'roar': if (this.t > 0.9 && this.t - dt <= 0.9) { g.fx.shake = Math.max(g.fx.shake, 0.9); g.audio.play('titanCrush', 0.9, 0.6); g.fx.shock(b.x, b.y, b.z, 9, this.phase === 2 ? INK.red : INK.paper, 0.8); if (d < 5 && this.phase === 2) p.push(to, 7); } if (this.t > 2.3) { this.set2('chase'); this.cd = 0.4; } break;
      case 'home': { const hx = this.s.x - b.x, hz = this.s.z - b.z; if (this.sees() && d < this.d.sight * 0.7) { this.wake(); break; } if (Math.hypot(hx, hz) < 0.6) { this.set2('idle'); this.hp = this.maxHp; break; } const a = Math.atan2(hx, hz); this.turn(a, 5, dt); this.walk(a, this.d.speed * 0.7, dt); if (this.t > 14) { b.x = this.s.x; b.z = this.s.z; b.y = this.s.y; } break; }
      case 'chase': {
        if (p.dead) { if (this.t > 2) this.set2('home'); break; }
        this.lost = this.sees() ? 0 : this.lost + dt; if (!this.d.boss && (this.lost > 5 || Math.hypot(b.x - this.s.x, b.z - this.s.z) > 34)) { this.set2('home'); break; }
        if (this.s.k === 'proof' && d > 32) { this.set2('home'); g.bossGone(this); break; }
        this.cd -= dt; this.sideT -= dt; if (this.sideT < 0) { this.sideT = 1 + Math.random() * 2; this.side = Math.random() < 0.5 ? -1 : 1; } this.turn(to, 6, dt);
        const level = Math.abs(p.b.y - b.y) < 1.6; const can = this.cd <= 0 && (level || this.d.fixed) && this.lost < 0.4 && Math.abs(wrap(to - this.yaw)) < 0.6 && g.token(this);
        if (can) { const m = this.pick(d); if (m) { this.start(m); break; } }
        if (this.d.fixed) break; const near = this.cd > 0 || !g.token(this) ? this.d.keep : Math.min(this.d.keep, 1.7 * this.d.scale);
        if (d > near + 0.4) this.walk(to, this.d.speed * fast * (d > 7 ? 1.25 : 1), dt); else if (d < near - 0.8) this.walk(to + Math.PI, this.d.speed * 0.5, dt); else if (this.cd > 0) this.walk(to + (Math.PI / 2) * this.side, this.d.speed * 0.45, dt); break;
      }
      case 'attack': {
        const m = this.move!; if (this.fig) this.fig.h.rate = fast; this.t += dt * (fast - 1); const t = this.t;
        if (t < m.hit - (m.track ?? 0.18)) this.turn(to, t < m.wind * 0.7 ? 5.5 : 2.6, dt);
        if (!this.glinted && t > m.hit - RULES.parryLead) { this.glinted = true; const at = this.tip(); g.fx.glint(at, m.red ? '#ff3020' : '#ffffff', (m.red ? 2.2 : 1) * Math.sqrt(this.d.scale)); if (m.red) g.audio.play('zap', 0.3); }
        if (m.special === 'leap' || m.special === 'hop') this.leap(m, t, dt); else if (m.step && t > m.hit - 0.26 && t < m.hit + 0.04) this.lunge(m.step, dt, 0.3);
        if (!this.landed && t >= m.hit) { this.landed = true; this.strike(m); }
        else if (this.landed && t < m.hit + 0.09 && m.reach > 0 && !this.connected) this.reach(m);
        if (t >= m.end - (m.next ? 0.45 : 0)) { if (m.next && !this.chained && Math.random() < (m.nextP ?? 1) && d < (this.d.moves.find((q) => q.name === m.next)!.reach || 9) + 2.4 && !p.dead) { this.start(this.d.moves.find((q) => q.name === m.next)!); break; } this.chained = true; }
        if (t >= m.end) { this.chained = false; this.fig?.h.stop(0.2); this.set2('chase'); this.cd = (this.d.pause[0] + Math.random() * (this.d.pause[1] - this.d.pause[0])) * (this.phase === 2 ? 0.75 : 1); } break;
      }
      case 'hurt': if (this.t > (this.d.boss ? 0.95 : 0.42)) { this.fig?.h.stop(0.15); this.set2('chase'); this.cd = this.flinches >= this.d.nerve ? 0 : Math.random() * 0.4; } break;
      case 'broken': if (this.t > (this.blot ? 2.2 : 4)) { this.fig?.h.stop(0.2); this.set2('chase'); this.cd = 0.5; } break;
      case 'impaled': if (this.t > 1.9) { this.fig?.h.play(this.set.getup, 0.1); if (this.t > 2.8) { this.fig?.h.stop(0.2); this.set2('chase'); this.cd = 0.6; } } break;
      case 'finish': g.finishing(this, this.t); break;
      case 'dead': if (this.t > 1.6) { this.gone += dt * 0.55; if (Math.random() < dt * 40) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * 1.4, b.y + 0.2, b.z + (Math.random() - 0.5) * 1.4).clone(), INK.ink, 0.6, 0.06, 1.6); } this.root.visible = this.gone < 1; this.smoothY = b.y - this.gone * 0.6; break;
    }
    if (this.state !== 'dead' && !(this.state === 'attack' && (this.move?.special === 'leap' || this.move?.special === 'hop') && this.t < this.move.hit)) g.world.fall(b, dt);
    if (this.state !== 'dead') this.smoothY += (b.y - this.smoothY) * Math.min(1, dt * 14);
    if (this.alive && this.state !== 'impaled' && this.state !== 'broken') this.apart(dt);
    this.stepT += this.speed * dt; if (this.d.scale > 1.3 && this.stepT > 1.9) { this.stepT = 0; g.audio.thud(Math.min(0.5, 3 / (d + 1))); if (d < 12) g.fx.shake = Math.max(g.fx.shake, 0.06); }
    this.place(); this.draw(dt);
  }
  private flinches = 0; private calm = 0; private chained = false; private connected = false;
  private tip(): THREE.Vector3 { if (!this.fig) return this.head(); return this.fig.weapon.group.localToWorld(this.fig.weapon.tip.clone()); }
  private leap(m: Move, t: number, _dt: number): void {
    const t0 = m.special === 'hop' ? m.wind : m.wind - 0.1; const p = this.g.player.b, b = this.b;
    if (t < t0) { this.leapFrom.set(b.x, b.y, b.z); const a = Math.atan2(p.x - b.x, p.z - b.z), l = Math.max(0, Math.min(m.special === 'hop' ? m.step! : 13, Math.hypot(p.x - b.x, p.z - b.z) - (m.special === 'hop' ? 0.3 : 1.7))); this.leapTo.set(b.x + Math.sin(a) * l, b.y, b.z + Math.cos(a) * l); return; }
    const k = Math.min(1, (t - t0) / (m.hit - t0)); const nx = this.leapFrom.x + (this.leapTo.x - this.leapFrom.x) * k, nz = this.leapFrom.z + (this.leapTo.z - this.leapFrom.z) * k; const f = this.g.world.floor(nx, nz, this.leapFrom.y); if (f > this.leapFrom.y - 1.2) this.g.world.slide(b, nx - b.x, nz - b.z); b.y = Math.max(this.g.world.floor(b.x, b.z, this.leapFrom.y), this.leapFrom.y - 1) + Math.sin(k * Math.PI) * (m.special === 'hop' ? 1.1 : 4.2); b.vy = 0; this.smoothY = b.y;
  }
  private strike(m: Move): void {
    const g = this.g, b = this.b, f = { x: Math.sin(this.yaw), z: Math.cos(this.yaw) }; this.connected = false; g.audio.swish(1 / this.d.scale); if (this.d.scale > 1.3) g.audio.play('whoosh', 0.35, 0.7);
    if (m.reach > 0) this.reach(m);
    const p = g.player.b;
    if (m.special === 'ring' || m.special === 'leap') { const r = m.special === 'ring' ? 2 : 0.8, x = b.x + f.x * r, z = b.z + f.z * r; g.fx.shock(x, b.y, z, 5, INK.red, 0.4); g.fx.shake = Math.max(g.fx.shake, 0.7); g.audio.play('titanCrush', 0.8, 0.8); g.audio.thud(1); g.fx.burst(V.set(x, b.y + 0.2, z), INK.paper, 30, { speed: 7, size: 0.07, up: 4, floor: b.y }); if (!this.connected && Math.hypot(p.x - x, p.z - z) < 4.2 && Math.abs(p.y - b.y) < 1.2) this.deal(m, 0.7); }
    if (m.special === 'nib') this.shoot(m, [0], 15); if (m.special === 'fan') this.shoot(m, [-0.34, -0.17, 0, 0.17, 0.34], 14);
    if (m.special === 'shots') { this.shoot(m, [0], 19); g.after(0.26, () => this.alive && this.state === 'attack' && this.shoot(m, [0], 19)); g.after(0.52, () => this.alive && this.state === 'attack' && this.shoot(m, [0], 19)); }
    if (m.special === 'wave') g.wave(b.x + f.x * 2, b.y, b.z + f.z * 2, this.yaw, m.dmg, this);
    if (m.special === 'strike') g.redLine(b.x + f.x, b.z + f.z, b.x + f.x * 11, b.z + f.z * 11, b.y, 0.35, m.dmg, this);
    if (m.special === 'cross') { const c = (dl: number) => g.after(dl, () => { if (!this.alive) return; const { x, z } = g.player.b, a = Math.random() * 1.2; for (const o of [0, Math.PI / 2]) g.redLine(x - Math.sin(a + o) * 9, z - Math.cos(a + o) * 9, x + Math.sin(a + o) * 9, z + Math.cos(a + o) * 9, b.y, 0.95, m.dmg, this); }); c(0); c(0.75); c(1.5); }
  }
  private shoot(m: Move, spread: number[], v: number): void { const p = this.g.player.b, at = this.fig!.h.at(this.fig!.side === 'R' ? 'handL' : 'handR'); const a = Math.atan2(p.x - at.x, p.z - at.z), d = Math.hypot(p.x - at.x, p.z - at.z); this.g.audio.play('chargeShot', 0.3, 1.4); for (const s of spread) this.g.shot(at, a + s, (p.y + 1 - at.y) / Math.max(1, d), v, m.dmg, m.post, this); }
  private reach(m: Move): void { const p = this.g.player, dx = p.b.x - this.b.x, dz = p.b.z - this.b.z; if (Math.hypot(dx, dz) - p.b.r > m.reach || Math.abs(p.b.y - this.b.y) > 1.9) return; if (Math.abs(wrap(Math.atan2(dx, dz) - this.yaw)) > (m.arc * Math.PI) / 180 && Math.hypot(dx, dz) > this.b.r + 0.5) return; this.deal(m, 1); }
  private deal(m: Move, k: number): void { if (this.connected) return; const r = this.g.player.take(m.dmg * k * this.g.hardDmg, m.post, this.b, { red: m.red, by: this, big: m.dmg >= 34 }); if (r !== 'safe') this.connected = true; }
  /** They don't stand in each other, or in you. */
  private apart(_dt: number): void { for (const o of this.g.enemies) if (o !== this && o.alive && Math.abs(o.b.y - this.b.y) < 1.5) { const dx = this.b.x - o.b.x, dz = this.b.z - o.b.z, l = Math.hypot(dx, dz), r = this.b.r + o.b.r + 0.15; if (l < r && l > 0.001) this.g.world.slide(this.b, (dx / l) * (r - l) * 0.3, (dz / l) * (r - l) * 0.3); } }
  private draw(dt: number): void {
    const near = this.dist() < 75; this.root.visible = near && this.gone < 1; if (!near) return; const f = this.flash * this.flash;
    if (this.blot) { const { body, mat } = this.blot; const t = performance.now() / 1000 + this.s.x; let sy = 1 + Math.sin(t * 3) * 0.07; if (this.state === 'attack') { const m = this.move!; sy = this.t < m.wind ? 1 - 0.5 * Math.min(1, this.t / m.wind) : this.t < m.hit ? 1.35 : 0.8 + 0.2 * Math.min(1, (this.t - m.hit) * 3); } if (this.state === 'dead') sy = Math.max(0.05, 1 - this.t * 4); if (this.state === 'broken') sy = 0.45; if (this.state === 'idle') sy = 0.35 + Math.sin(t * 1.5) * 0.03; const c = body.scale.y + (sy - body.scale.y) * Math.min(1, dt * 14); body.scale.set(1 / Math.sqrt(Math.max(0.1, c)), c, 1 / Math.sqrt(Math.max(0.1, c))); mat.u.uFlash.value.setScalar(f * 0.8); return; }
    const h = this.fig!.h; h.update(dt, { speed: this.speed / this.d.scale, rel: this.rel, run: 4.6 }); const mats: InkMat[] = h.mats; for (const m of mats) m.u.uFlash.value.set(f * 0.9, f * 0.82, f * 0.7);
    const m = this.move, red = this.state === 'attack' && m?.red && this.t < m.hit + 0.15; const e = this.fig!.weapon.edge; e.userData.e0 ??= e.emissive.clone(); e.userData.i0 ??= e.emissiveIntensity; if (red) { e.emissive.copy(INK.red); e.emissiveIntensity += (3.2 - e.emissiveIntensity) * Math.min(1, dt * 8); } else { e.emissive.copy(this.phase === 2 ? INK.red : (e.userData.e0 as THREE.Color)); e.emissiveIntensity = this.phase === 2 ? 1.3 : (e.userData.i0 as number); }
    if (this.trail) { const live = this.state === 'attack' && m && this.t > m.hit - 0.13 && this.t < m.hit + 0.12 && m.reach > 0; if (live) { const w = this.fig!.weapon; this.trail.mat.uniforms.c.value.set(m.red || this.phase === 2 ? '#ff3a28' : '#e8ddc4'); this.trail.add(w.group.localToWorld(V.copy(w.base)), w.group.localToWorld(W.copy(w.tip))); } this.trail.update(dt); }
    void this.vis;
  }
}
