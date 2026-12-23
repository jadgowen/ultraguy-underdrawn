// UltraGuy, down here: slower, heavier, and everything he does costs him.
import * as THREE from 'three';
import { makeHero } from '../rig/bodies';
import { HERO } from '../rig/anims';
import { Trail } from '../render/fx';
import { INK } from '../render/ink';
import type { Body } from '../world/collide';
import type { Enemy } from './enemy';
import type { Game } from './game';
import { ARTS, type HeroMove, RULES, type WeaponDef, WEAPONS } from './moves';
import type { WeaponId } from '../world/kit';
import { COATS, ITEMS } from './items';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)); const V = new THREE.Vector3(), W = new THREE.Vector3();
export type PState = 'free' | 'attack' | 'charge' | 'roll' | 'shoot' | 'heal' | 'hurt' | 'crit' | 'rest' | 'dead' | 'busy' | 'art' | 'item';
export interface Stats { line: number; weight: number; edge: number; charge: number; press: number; stock: number; flourish: number; pigment: number }
type Buf = 'attack' | 'heavy' | 'dodge' | 'shoot' | 'heal' | 'art' | 'item';

export class Player {
  /** Seconds left of each: gold paint, varnish, coffee. */ readonly buffs: Record<string, number> = {}; private using = ''; private sealed = false; private turned = 0;
  readonly b: Body = { x: 0, y: 0, z: 0, vy: 0, r: 0.36, h: 1.7, grounded: true }; yaw = 0; readonly rig = makeHero(); readonly trail = new Trail(INK.mint, 0.18);
  hp = 100; ghost = 100; private ghostT = 0; stam = 100; private stamT = 0; flasks = 4; cells = 6;
  state: PState = 'free'; t = 0; private dur = 0; guarding = false; private guardT = 9; private guardGap = 9; private mv: HeroMove | null = null; private combo = 0; private comboT = 0; private pw = 0; private readonly struck = new Set<Enemy>();
  private buf: { a: Buf; t: number } | null = null; private dirX = 0; private dirZ = 1; private back = false; private speed = 0; private rel = 0; private smoothY = 0; private stepT = 0; private flash = 0; private did = false; victim: Enemy | null = null; sprinting = false; private sprintLock = false; quiet = false; safeAt = new THREE.Vector3(); private safeT = 0; pushV = new THREE.Vector3(); private onDone: (() => void) | null = null; fell = false; wp: WeaponDef = WEAPONS.edge; /** 0..1: what he's got saved up. */ ultra = 0; private artN = 0; private heavyOn = false;
  constructor(readonly g: Game) { g.scene.add(this.rig.h.root, this.trail.mesh); this.rig.h.setStance(HERO.carry); this.rig.h.stanceW = 0.75; }
  get maxHp(): number { return RULES.hp + (this.g.save.stats.line - 1) * 11; }
  get maxStam(): number { return RULES.stamina + (this.g.save.stats.weight - 1) * 7; }
  get maxFlasks(): number { return RULES.flasks + this.g.save.flasks; }
  get maxCells(): number { return RULES.cells + this.g.save.cells + Math.floor((this.g.save.stats.charge - 1) / 2); }
  /** How much the last of what's in his hands does: potions, bombs. */
  get power(): number { return 1 + (this.g.save.stats.pigment - 1) * 0.08; }
  get nerve(): number { return (1 + (this.g.save.stats.press - 1) * 0.06) * (this.g.wears('cog') ? 1.25 : 1); }
  get tough(): number { return 1 / (1 + (this.g.save.stats.stock - 1) * 0.035); }
  get dmgMul(): number { const g = this.g; return (1 + (g.save.temper[g.save.weapon] ?? 0) * 0.07) * (this.buffs.gilt > 0 ? 1.25 : 1) * (g.wears('stub') && this.hp < this.maxHp * 0.35 ? 1.35 : 1) * (1 + (this.g.save.stats.edge - 1) * 0.075) * (1 + this.g.save.shards * 0.14) * (this.g.wears('nib') ? 1.2 : 1); }
  get dead(): boolean { return this.state === 'dead'; }
  get inv(): boolean { return (this.state === 'roll' && this.t > RULES.rollSafe[0] && this.t < (this.back ? 0.28 : RULES.rollSafe[1])) || this.state === 'crit' || this.state === 'rest' || this.state === 'busy' || this.state === 'art' || this.dead || (this.state === 'attack' && this.heavyOn && !!this.wp.ghost && this.t < 0.24) || (this.state === 'hurt' && this.dur > 1 && this.t > 0.3); }
  /** Repaints him. */
  coat(id: string): void { const c = COATS[id] ?? COATS.own, k = new THREE.Color(), q = { h: 0, s: 0, l: 0 }; for (const m of this.rig.h.mats) { m.userData.c0 ??= m.color.clone(); m.color.copy(m.userData.c0 as THREE.Color); if (!c.main) continue; m.color.getHSL(q); if (q.s > 0.45 && q.h > 0.01 && q.h < 0.16 && q.l > 0.08) { const l = q.l; k.set(c.main); m.color.copy(k).multiplyScalar(Math.min(1.5, 0.45 + l * 1.3)); } } }
  /** Changes what's in his hand. */
  wield(id: WeaponId): void { const w = this.rig.arms[id]; if (!w) return; this.rig.w.group.visible = false; this.rig.w = w; w.group.visible = true; this.wp = WEAPONS[id]; this.combo = 0; }
  charge(n: number): void { if (this.dead) return; const was = this.ultra; this.ultra = Math.min(1, this.ultra + n * (1 + (this.g.save.stats.flourish - 1) * 0.07) * (this.g.wears('carbon') ? 1.5 : 1)); if (was < 1 && this.ultra >= 1) { this.g.audio.play('powerUp', 0.4, 1.3); this.g.fx.glint(this.chest(V), '#5ef0c8', 1.6); } }
  refill(): void { this.hp = this.ghost = this.maxHp; this.stam = this.maxStam; this.flasks = this.maxFlasks; this.cells = this.maxCells; this.sealed = false; }
  put(x: number, y: number, z: number, yaw: number): void { Object.assign(this.b, { x, y, z, vy: 0, grounded: true }); this.yaw = yaw; this.smoothY = y; this.safeAt.set(x, y, z); this.pushV.set(0, 0, 0); this.fell = false; }
  chest(out = new THREE.Vector3()): THREE.Vector3 { return out.set(this.b.x, this.smoothY + 1.15, this.b.z); }
  private go(s: PState, dur = 0): void { this.state = s; this.t = 0; this.dur = dur; this.did = false; this.rig.flask.visible = false; }
  free(): void { this.go('free'); this.rig.h.stop(); }
  act(anim: keyof typeof HERO, dur: number, done?: () => void, st: PState = 'busy'): void { this.go(st, dur); this.guarding = false; this.rig.h.play(HERO[anim] as never, 0.2); this.onDone = done ?? null; }
  push(yaw: number, v: number): void { this.pushV.set(Math.sin(yaw) * v, 0, Math.cos(yaw) * v); }
  private spend(n: number): boolean { if (this.stam <= 0) { this.g.hud.noStam(); return false; } this.stam = Math.max(-12, this.stam - n); this.stamT = RULES.regenDelay; return true; }

  /** Something's hit you: what comes of it. */
  take(dmg: number, post: number, from: { x: number; z: number }, o: { red?: boolean; by?: Enemy; big?: boolean; shot?: boolean } = {}): 'safe' | 'perfect' | 'blocked' | 'hit' {
    if (this.dead) return 'safe'; if (this.inv) return 'safe'; const g = this.g; dmg *= this.tough * (this.buffs.varnish > 0 ? 0.67 : 1) * (g.wears('board') ? 0.88 : 1) * (g.wears('nib') ? 1.2 : 1); if (o.big && g.wears('pin')) o = { ...o, big: false }; const a = Math.atan2(from.x - this.b.x, from.z - this.b.z), front = Math.abs(wrap(a - this.yaw)) < 1.45;
    if (this.guarding && front && !o.red) {
      const at = this.chest(V).add(W.set(Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6)).clone();
      if (this.guardT < RULES.perfect + (g.wears('clip') ? 0.06 : 0)) { // steel on steel
        this.rig.h.play(HERO.parry, 0.02); this.guardGap = 9; this.stam = Math.min(this.maxStam, this.stam + 14); g.stats.perfect++; this.charge(0.09); g.audio.clang(1.1, 1); g.fx.glint(at, '#fff0c8', 2); g.fx.burst(at, new THREE.Color('#ffe2a0'), 26, { speed: 7, size: 0.035, life: 0.4 }); g.stop(0.075); g.fx.shake = Math.max(g.fx.shake, 0.22); g.input.rumble(0.6, 90); if (!o.shot) o.by?.addPosture(post * 1.15 + 8); this.guardT = 0.02; if (g.wears('magnet') && ++this.turned % 3 === 0) this.cells = Math.min(this.maxCells, this.cells + 1); return 'perfect';
      }
      this.stam -= (dmg * 0.95 * (g.wears('thimble') ? 0.67 : 1)) / (1 + (g.save.stats.stock - 1) * 0.04); this.stamT = RULES.regenDelay * 1.4; this.lose(dmg * 0.22, 1); this.push(a + Math.PI, 3.4); g.audio.clang(0.5, 0.7); g.audio.thud(0.4); g.fx.burst(at, new THREE.Color('#ffd890'), 9, { speed: 4, size: 0.03, life: 0.3 }); g.fx.shake = Math.max(g.fx.shake, 0.2);
      if (this.hp <= 0) this.die(); else if (this.stam <= 0) { this.stam = 0; this.go('hurt', 1.25); this.guarding = false; this.rig.h.play(HERO.gbreak, 0.05); g.audio.play('weakHit', 0.8, 0.6); g.hud.say('GUARD BROKEN'); } return 'blocked';
    }
    if (this.state === 'attack' && dmg < this.wp.poise && !o.red && !o.big) { this.lose(dmg * 0.9, 0.8); this.flash = 1; g.hurtFx(dmg / this.maxHp); g.audio.play('punchBlock', 0.6); if (this.hp <= 0) this.die(); return 'hit'; }
    this.lose(dmg * (this.state === 'heal' || this.state === 'charge' ? 1.15 : 1), 0.62); this.guarding = false; this.flash = 1; g.hurtFx(dmg / this.maxHp); g.audio.play('hurt', 0.8, 0.8); g.audio.play('punchBlock', 0.6); g.audio.thud(0.7); g.fx.burst(this.chest(V), INK.orange, 24, { speed: 5, size: 0.06, dir: new THREE.Vector3(-Math.sin(a) * 3, 1, -Math.cos(a) * 3), floor: this.b.y }); g.fx.splat(this.b.x - Math.sin(a), this.b.y, this.b.z - Math.cos(a), 0.4, new THREE.Color('#b85a10')); g.stop(0.06); g.fx.shake = Math.max(g.fx.shake, 0.5); g.input.rumble(1, 200);
    if (this.hp <= 0) { this.die(); return 'hit'; } this.push(a + Math.PI, o.big ? 7.5 : 4); if (!o.shot || o.big) this.yaw = a; this.buf = null; if (o.big) { this.go('hurt', 1.3); this.rig.h.play(HERO.knock, 0.04); } else { this.go('hurt', 0.46); this.rig.h.play(HERO.hurt, 0.03); } return 'hit';
  }
  /** What you lose leaves a pencil line behind it: hit back in time and some of it's yours again. */
  private lose(n: number, keep: number): void { const from = this.hp; this.hp = Math.max(0, this.hp - n); this.ghost = Math.max(Math.min(this.ghost, this.hp + (from - this.hp) * keep + Math.max(0, this.ghost - from) * 0.5), this.hp); this.ghostT = RULES.reclaimHold; }
  private reclaim(n: number): void { const k = Math.min(this.ghost - this.hp, n * RULES.reclaim * (this.g.wears('blotter') ? 1.7 : 1)); if (k > 0.5) { this.hp += k; this.ghostT = Math.max(this.ghostT, 0.5); } }
  die(fell = false): void { if (this.dead) return; if (!fell && this.g.wears('seal') && !this.sealed) { this.sealed = true; this.hp = this.ghost = Math.round(this.maxHp * 0.3); this.g.hud.say('THE SEAL BREAKS INSTEAD'); this.g.audio.play('crush', 0.7, 1.4); this.g.fx.burst(this.chest(V), INK.red, 50, { speed: 6, size: 0.07 }); return; } this.hp = this.ghost = 0; this.fell = fell; this.go('dead'); this.guarding = false; if (!fell) this.rig.h.play(HERO.dead, 0.08); this.g.died(); }

  private want(): void { const i = this.g.input; for (const a of ['attack', 'heavy', 'dodge', 'shoot', 'heal', 'art', 'item'] as const) if (i.pressed(a)) this.buf = { a, t: 0.36 }; }
  private swing(m: HeroMove, power = 0): void {
    this.mv = m; this.pw = power; this.heavyOn = m === this.wp.moves.heavy; this.struck.clear(); this.go('attack', m.anim.dur); this.guarding = false; this.rig.h.play(m.anim, 0.06); const l = this.g.lock; // face what you mean to hit
    if (l) this.yaw = Math.atan2(l.b.x - this.b.x, l.b.z - this.b.z); else { if (this.g.moveLen > 0.2) this.yaw = this.g.moveYaw; let best = 1e9, to = this.yaw; for (const e of this.g.enemies) { if (!e.alive) continue; const dx = e.b.x - this.b.x, dz = e.b.z - this.b.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz); if (d < 3.8 + e.b.r && Math.abs(e.b.y - this.b.y) < 1.5 && Math.abs(wrap(a - this.yaw)) < 1.1 && d < best) { best = d; to = a; } } this.yaw = to; }
  }
  private doBuf(): boolean {
    const u = this.buf; if (!u) return false; const g = this.g;
    if (u.a === 'attack' || u.a === 'heavy') {
      const c = u.a === 'attack' ? g.critTarget() : null; if (c) { this.buf = null; this.crit(c); return true; }
      if (this.stam <= 0) { this.buf = null; g.hud.noStam(); return false; } this.buf = null;
      if (u.a === 'heavy') { this.combo = 0; this.go('charge', 9); this.guarding = false; this.rig.h.play(this.wp.charge, 0.1); if (g.lock) this.yaw = Math.atan2(g.lock.b.x - this.b.x, g.lock.b.z - this.b.z); return true; }
      const H = this.wp.moves, m = this.sprinting && this.speed > 6 ? H.runAtk : ([H.light1, H.light2, H.light3] as const)[this.comboT > 0 ? this.combo : 0]; if (m !== H.runAtk) this.combo = ((this.comboT > 0 ? this.combo : 0) + 1) % 3; this.spend(m.stam); this.swing(m); return true;
    }
    if (u.a === 'dodge') { this.buf = null; if (!this.spend(RULES.roll * (g.wears('feather') ? 0.67 : 1))) return false; const mvn = g.moveLen > 0.2; this.back = !mvn; const y = mvn ? g.moveYaw : this.yaw + Math.PI; this.dirX = Math.sin(y); this.dirZ = Math.cos(y); if (mvn) this.yaw = y; this.go('roll', mvn ? 0.62 : 0.42); this.guarding = false; this.combo = 0; this.rig.h.play(mvn ? HERO.roll : HERO.backstep, 0.05); g.audio.play('whoosh', 0.28, 1.1); g.fx.burst(V.set(this.b.x, this.b.y + 0.1, this.b.z), INK.paper, 8, { speed: 2, size: 0.05, up: 0.6 }); return true; }
    if (u.a === 'shoot') { this.buf = null; if (this.cells <= 0) { g.hud.say('NO CELLS'); g.audio.play('select', 0.4, 0.6); return false; } this.cells--; const l = g.lock ?? g.aimed(); if (l) this.yaw = Math.atan2(l.b.x - this.b.x, l.b.z - this.b.z); else if (g.moveLen > 0.2) this.yaw = g.moveYaw; this.go('shoot', 0.56); this.guarding = false; this.rig.h.play(HERO.shoot, 0.04); return true; }
    if (u.a === 'art') { this.buf = null; if (this.ultra < 1) return false; this.ultra = 0; const a = ARTS[g.save.weapon]; this.artN = 0; const l = g.lock ?? g.aimed(); if (l) this.yaw = Math.atan2(l.b.x - this.b.x, l.b.z - this.b.z); else if (g.moveLen > 0.2) this.yaw = g.moveYaw; this.go('art', a.dur); this.guarding = false; this.rig.h.play(a.beats[0].anim ?? HERO.heavy, 0.05); g.hud.say(a.name); g.audio.play('powerUp', 0.6, 0.8); g.stop(0.12); g.fx.glint(this.chest(V), '#5ef0c8', 3); return true; }
    if (u.a === 'item') { this.buf = null; const id = g.save.quick, n = g.save.bag[id] ?? 0; if (!n || !ITEMS[id]) { g.hud.say('NOTHING IN HAND'); return false; } const no = g.cant(id); if (no) { g.hud.say(no); g.audio.play('select', 0.4, 0.6); return false; } this.using = id; const th = ITEMS[id].how === 'throw'; if (th) { const l = g.lock ?? g.aimed(); if (l) this.yaw = Math.atan2(l.b.x - this.b.x, l.b.z - this.b.z); else if (g.moveLen > 0.2) this.yaw = g.moveYaw; } this.go('item', th ? 0.62 : 0.95); this.guarding = false; this.rig.h.play(th ? HERO.shoot : HERO.heal, 0.08); return true; }
    if (u.a === 'heal') { this.buf = null; if (this.flasks <= 0) { g.hud.say('THE WELL IS DRY'); return false; } if (this.hp >= this.maxHp) return false; this.go('heal', 1.2); this.guarding = false; this.rig.h.play(HERO.heal, 0.12); this.rig.flask.visible = true; return true; }
    return false;
  }
  private crit(e: Enemy): void { this.victim = e; const behind = e.state !== 'broken'; const a = Math.atan2(e.b.x - this.b.x, e.b.z - this.b.z); this.yaw = a; const r = e.b.r + 0.95 + (e.d.scale - 1) * 0.5; const nx = e.b.x - Math.sin(a) * r, nz = e.b.z - Math.cos(a) * r; if (Math.abs(this.g.world.floor(nx, nz, this.b.y) - this.b.y) < 0.6) this.g.world.slide(this.b, nx - this.b.x, nz - this.b.z); if (!behind) e.yaw = a + Math.PI; this.go('crit', 1.3); this.guarding = false; this.rig.h.play(HERO.crit, 0.05); e.impale(); this.g.critCam(e); }

  update(dt: number): void {
    const g = this.g, i = g.input, b = this.b; this.t += dt; this.comboT -= dt; for (const k in this.buffs) this.buffs[k] = Math.max(0, this.buffs[k] - dt); this.flash = Math.max(0, this.flash - dt * 5); this.speed = 0; this.sprinting = false; if (this.buf && (this.buf.t -= dt) <= 0) this.buf = null; if (g.playing) this.want();
    // breath, and the pencil line
    this.stamT -= dt; if (this.stamT <= 0 && !this.dead) this.stam = Math.min(this.maxStam, this.stam + RULES.regen * (g.wears('spring') ? 1.25 : 1) * (this.buffs.coffee > 0 ? 1.6 : 1) * dt * (this.guarding ? 0.35 : 1)); if (this.stam > 25) this.sprintLock = false; this.ghostT -= dt; if (this.ghostT <= 0) this.ghost = Math.max(this.hp, this.ghost - 26 * dt);
    this.guardT += dt; this.guardGap += dt; const wantGuard = i.held('guard') && g.playing && (this.state === 'free'); if (wantGuard && !this.guarding) { this.guardT = this.guardGap < 0.32 ? RULES.perfect * 0.6 : 0; this.guardGap = 0; } if (!wantGuard && this.guarding) this.guardGap = Math.min(this.guardGap, 0.1); this.guarding = wantGuard;
    const over = this.dur > 0 && this.t >= this.dur;
    switch (this.state) {
      case 'free': {
        if (g.playing && b.grounded && this.doBuf()) break; const l = g.moveLen; let sp = 0;
        if (l > 0.12 && g.playing) {
          const run = i.held('sprint') && i.heldFor('sprint') > (i.pad ? 0.22 : 0) && !this.guarding && !this.sprintLock && l > 0.6; if (run && this.stam > 0) { this.sprinting = true; if (g.fighting) { this.stam -= RULES.sprintCost * dt; this.stamT = 0.3; } if (this.stam <= 0) this.sprintLock = true; }
          sp = this.guarding ? RULES.guardWalk : this.sprinting ? RULES.sprint : l < 0.55 ? RULES.walk : RULES.run; const y = g.moveYaw; const face = g.lock && !this.sprinting ? Math.atan2(g.lock.b.x - b.x, g.lock.b.z - b.z) : this.guarding && !g.lock ? this.yaw : y; this.yaw += wrap(face - this.yaw) * Math.min(1, dt * 13); if (g.lock && !this.sprinting) sp *= 0.86; const wt = g.wet(b); if (wt > 0.4) sp *= wt > 0.95 ? 0.55 : 0.78; this.move(Math.sin(y) * sp * dt, Math.cos(y) * sp * dt); this.speed = sp; this.rel = wrap(y - this.yaw); this.quiet = sp < 2.5;
        } else { this.quiet = true; if (g.lock) this.yaw += wrap(Math.atan2(g.lock.b.x - b.x, g.lock.b.z - b.z) - this.yaw) * Math.min(1, dt * 10); }
        break;
      }
      case 'attack': { const m = this.mv!; const [s0, s1, sd] = m.step; if (this.t > s0 && this.t < s1) this.advance((sd / (s1 - s0)) * dt); if (this.t >= m.on[0] && this.t <= m.on[1]) { if (!this.did) { this.did = true; if (this.wp.throws && this.heavyOn) g.myWave(b.x + Math.sin(this.yaw), b.y, b.z + Math.cos(this.yaw), this.yaw, m.dmg * 0.8 * this.dmgMul * (1 + this.pw * 0.9), 14); g.audio.swish(this.wp.poise ? 0.55 : this.heavyOn ? 0.7 : this.wp.bleed ? 1.4 : 1); if (this.wp.quake && this.heavyOn) { const x = b.x + Math.sin(this.yaw) * 1.9, z = b.z + Math.cos(this.yaw) * 1.9; g.fx.shock(x, b.y, z, this.wp.quake, INK.mint, 0.35); g.fx.shake = Math.max(g.fx.shake, 0.6); g.audio.thud(1); g.audio.play('titanCrush', 0.5, 1); g.blast(x, b.y, z, this.wp.quake, m.dmg * 0.55 * this.dmgMul, m.post * 0.5, this.struck); } } this.cut(m); }
        // held on: it's a heavy one
        if (this.combo === 1 && m === this.wp.moves.light1 && this.t < m.on[0] * 0.93 && this.t + dt >= m.on[0] * 0.93 && i.held('attack')) { this.stam += m.stam * 0.5; this.go('charge', 9); this.rig.h.play(this.wp.charge, 0.12); break; }
        if (this.t > m.cancel) { this.comboT = 0.5; if (this.doBuf()) break; if (g.moveLen > 0.3 && this.t > m.cancel + 0.12) { this.free(); break; } } else if (this.buf?.a === 'dodge' && this.t < 0.09) this.doBuf(); if (over) this.free(); break; }
      case 'charge': { const hold = i.held('attack') || i.held('heavy'); if (g.lock) this.yaw += wrap(Math.atan2(g.lock.b.x - b.x, g.lock.b.z - b.z) - this.yaw) * Math.min(1, dt * 9); const k = Math.min(1, this.t / this.wp.full); if (k >= 1 && !this.did) { this.did = true; g.fx.glint(this.rig.w.group.localToWorld(this.rig.w.tip.clone()), '#5ef0c8', 1.6); g.audio.play('powerUp', 0.3, 1.6); } if (this.buf?.a === 'dodge') { this.doBuf(); break; } if ((!hold && this.t > 0.32) || this.t > this.wp.full + 0.6) { this.spend(this.wp.moves.heavy.stam); this.swing(this.wp.moves.heavy, k); this.combo = 0; } break; }
      case 'roll': { const D = this.back ? 2.5 : RULES.rollDist, T = this.back ? 0.3 : 0.52; if (this.t < T) { const v = (D / T) * (1.35 - 0.7 * (this.t / T)); this.move(this.dirX * v * dt, this.dirZ * v * dt); } if (this.t > (this.back ? 0.32 : 0.5) && this.doBuf()) break; if (over || (this.t > 0.54 && g.moveLen > 0.3)) this.free(); break; }
      case 'shoot': if (!this.did && this.t > 0.13) { this.did = true; this.fire(); } if (this.t > 0.36 && this.doBuf()) break; if (over) this.free(); break;
      case 'art': { const a = ARTS[g.save.weapon]; const l = g.lock; if (l) this.yaw += wrap(Math.atan2(l.b.x - b.x, l.b.z - b.z) - this.yaw) * Math.min(1, dt * 6); while (this.artN < a.beats.length && this.t >= a.beats[this.artN].t) { const q = a.beats[this.artN++]; if (q.anim && this.artN > 1) this.rig.h.play(q.anim, 0.04); this.struck.clear(); this.beat(q); } if (a.glide) this.advance(a.glide * dt); if (over) this.free(); break; }
      case 'item': { const th = ITEMS[this.using].how === 'throw'; if (!this.did && this.t > (th ? 0.16 : 0.5)) { this.did = true; g.useItem(this.using); } if (this.t > (th ? 0.4 : 0.78) && this.doBuf()) break; if (over) this.free(); break; }
      case 'heal': { if (g.moveLen > 0.2) { this.yaw += wrap((g.lock ? Math.atan2(g.lock.b.x - b.x, g.lock.b.z - b.z) : g.moveYaw) - this.yaw) * dt * 8; this.move(Math.sin(g.moveYaw) * 1.5 * dt, Math.cos(g.moveYaw) * 1.5 * dt); this.speed = 1.5; this.rel = wrap(g.moveYaw - this.yaw); } if (!this.did && this.t > 0.62) { this.did = true; this.flasks--; this.hp = Math.min(this.maxHp, this.hp + RULES.flaskHeal * (1 + (g.save.stats.pigment - 1) * 0.045) * (g.wears('sponge') ? 1.33 : 1) * (1 + (this.maxHp - 100) / 260)); this.ghost = Math.max(this.ghost, this.hp); g.audio.play('powerUp', 0.45, 0.9); g.fx.burst(this.chest(V), INK.orange, 22, { speed: 1.6, size: 0.05, grav: -2, life: 1 }); this.rig.flask.visible = false; } if (this.t > 0.95 && this.doBuf()) break; if (over) this.free(); break; }
      case 'crit': { const e = this.victim!; if (!this.did && this.t > 0.28) { this.did = true; this.struck.clear(); g.audio.play('crush', 0.7, 0.8); g.audio.clang(0.4, 0.5); e.hurt(this.wp.crit * this.dmgMul, 0, b, { crit: true }); g.stop(0.12); g.fx.shake = 0.4; } if (this.did && this.t > 0.86 && !this.struck.has(e)) { this.struck.add(e); const d = this.wp.crit * this.dmgMul * RULES.critMul * (1 + (g.save.stats.press - 1) * 0.045) * (g.wears('mirror') ? 1.33 : 1); this.charge(0.14); if (e.alive) e.hurt(d, 0, b, { crit: true }); else g.fx.burst(e.head(), INK.ink, 50, { speed: 6, size: 0.09, floor: b.y }); this.hp = Math.min(this.maxHp, Math.max(this.hp, Math.min(this.ghost, this.hp + 40))); if (!e.byShot) this.cells = Math.min(this.maxCells, this.cells + 1); g.audio.play('explode', 0.6, 0.8); g.stop(0.14); g.fx.shake = 0.9; g.input.rumble(1, 260); } if (over) this.free(); break; }
      case 'hurt': if (over || (this.dur < 1 && this.t > 0.32 && this.buf?.a === 'dodge' && this.doBuf())) { if (this.state === 'hurt') this.free(); } break;
      case 'busy': if (over) { const f = this.onDone; this.onDone = null; this.free(); f?.(); } break;
      case 'rest': break;
      case 'dead': break;
    }
    if (this.pushV.lengthSq() > 0.05) { this.move(this.pushV.x * dt, this.pushV.z * dt, true); this.pushV.multiplyScalar(Math.exp(-dt * 7)); }
    if (!(this.dead && this.fell && b.y < -30)) { const land = g.world.fall(b, dt); if (land > 13 && !this.dead) { this.lose((land - 13) * 9, 0.2); g.audio.thud(1); g.fx.shake = 0.5; if (this.hp <= 0) this.die(); } else if (land > 3) { g.audio.play('land', 0.4); } } if (b.y < -7.4 && !this.dead) { g.audio.play('splash', 0.9, 0.7); g.fx.burst(V.set(b.x, -7.5, b.z), INK.ink, 60, { speed: 6, up: 7, size: 0.13 }); this.die(true); }
    if (b.grounded && !this.dead && (this.safeT += dt) > 0.4) { this.safeT = 0; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([x, z]) => g.world.floor(b.x + x, b.z + z, b.y) > b.y - 0.8)) this.safeAt.set(b.x, b.y, b.z); }
    this.smoothY = b.grounded ? this.smoothY + (b.y - this.smoothY) * Math.min(1, dt * 16) : b.y; this.draw(dt);
  }
  private move(dx: number, dz: number, careful = false): void { const b = this.b, w = this.g.world; if (careful && b.grounded && w.floor(b.x + dx * 4, b.z + dz * 4, b.y) < b.y - 1.5) return; w.slide(b, dx, dz); for (const e of this.g.enemies) if (e.alive && this.state !== 'crit' && Math.abs(e.b.y - b.y) < 1.4) { const ex = b.x - e.b.x, ez = b.z - e.b.z, l = Math.hypot(ex, ez), r = b.r + e.b.r; if (l < r && l > 0.001) w.slide(b, (ex / l) * (r - l), (ez / l) * (r - l)); } }
  /** The step into a swing: never off an edge, and not through who you're hitting. */
  private advance(d: number): void { const l = this.g.lock ?? null; if (l && Math.hypot(l.b.x - this.b.x, l.b.z - this.b.z) < l.b.r + 1.05) return; this.move(Math.sin(this.yaw) * d, Math.cos(this.yaw) * d, true); }
  private beat(q: (typeof ARTS)[WeaponId]['beats'][number]): void {
    const g = this.g, b = this.b, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), fl = 1 + (g.save.stats.flourish - 1) * 0.06, d = q.dmg * this.dmgMul * fl; g.audio.swish(0.9); g.audio.clang(0.15, 1.6);
    if (q.k === 'wave') { g.myWave(b.x + fx, b.y, b.z + fz, this.yaw, d, q.post); g.fx.shake = Math.max(g.fx.shake, 0.25); }
    if (q.k === 'cut') { this.cut({ ...this.wp.moves.light1, dmg: q.dmg * fl, post: q.post, reach: 3, arc: 100 }); g.fx.glint(V.set(b.x + fx * 1.4 + (Math.random() - 0.5), b.y + 0.7 + Math.random(), b.z + fz * 1.4 + (Math.random() - 0.5)), '#5ef0c8', 1.6); }
    if (q.k === 'fan') { for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) { const y = this.yaw + a; g.myWave(b.x + Math.sin(y), b.y, b.z + Math.cos(y), y, d * 0.72, q.post * 0.7); } g.fx.shake = Math.max(g.fx.shake, 0.35); }
    if (q.k === 'rain') { const to = g.enemies.filter((e) => e.alive && e.aware && e.dist() < 13).sort((x, y) => x.dist() - y.dist()).slice(0, 5); for (let i = 0; i < 12; i++) g.after(i * 0.09, () => { const e = to.length ? to[i % to.length] : null, a = Math.random() * 6.28, r = Math.random() * (e ? 0.9 : 3); g.spike((e ? e.b.x : b.x + fx * 4) + Math.sin(a) * r, e ? e.b.y : b.y, (e ? e.b.z : b.z + fz * 4) + Math.cos(a) * r, d, q.post); }); }
    if (q.k === 'ring') { g.fx.shock(b.x, b.y, b.z, 6, INK.mint, 0.5); g.fx.disc(b.x, b.y, b.z, 5.6, INK.mint, 0.9); g.blast(b.x, b.y, b.z, 5.6, d, q.post, this.struck); g.fx.shake = 0.8; g.audio.thud(1); g.audio.play('titanCrush', 0.6, 1.1); }
    if (q.k === 'line') { const x0 = b.x, z0 = b.z; for (let i = 0; i < 24; i++) { const nx = b.x + fx * 0.45, nz = b.z + fz * 0.45; if (g.world.floor(nx, nz, b.y) < b.y - 1.2) break; g.world.slide(b, fx * 0.45, fz * 0.45); } const x1 = b.x, z1 = b.z; g.fx.line(x0, z0, x1, z1, b.y, 0.1, INK.mint, 0.6); g.after(0.42, () => { g.fx.line(x0, z0, x1, z1, b.y, 1, INK.mint, 0.35); g.audio.play('explode', 0.6, 1.2); g.fx.shake = Math.max(g.fx.shake, 0.6); g.strip(x0, z0, x1, z1, b.y, 1.3, d, q.post); }); }
  }
  private cut(m: HeroMove): void {
    const g = this.g; for (const e of g.enemies) { if (!e.alive || this.struck.has(e) || e.state === 'impaled') continue; const dx = e.b.x - this.b.x, dz = e.b.z - this.b.z, d = Math.hypot(dx, dz); if (d - e.b.r > m.reach || e.b.y - this.b.y > 2 || this.b.y - e.b.y > e.d.h) continue; if (Math.abs(wrap(Math.atan2(dx, dz) - this.yaw)) > (m.arc * Math.PI) / 180 + e.b.r / Math.max(0.6, d)) continue; this.struck.add(e);
      const pw = this.heavyOn && this.state === 'attack' ? 1 + this.pw * 0.9 : 1, dmg = m.dmg * this.dmgMul * pw * (e.state === 'broken' ? 1.25 : 1) * (m === this.wp.moves.runAtk && g.wears('setsquare') ? 1.35 : 1) * (this.wp.far && d - e.b.r > 2.3 ? 1.35 : 1) * (0.95 + Math.random() * 0.1); e.hurt(dmg, m.post * pw * this.nerve, this.b); this.reclaim(dmg); if (this.state !== 'art') this.charge(dmg / 620); if (this.wp.bleed) e.letInk(this.wp.bleed); g.audio.play('hit', 0.75, m.dmg > 30 ? 0.7 : 0.9); g.audio.thud(0.5); g.stop(m.dmg > 30 ? 0.085 : 0.05); g.fx.shake = Math.max(g.fx.shake, m.dmg > 30 ? 0.35 : 0.16); g.input.rumble(0.5, 70); g.fx.glint(e.head(), '#fff4d8', 0.9); }
  }
  private fire(): void {
    const g = this.g, at = this.rig.h.at('handR'); g.audio.play('chargeShot', 0.7, 0.9); g.fx.glint(at, '#5ef0c8', 1.7); g.fx.shake = Math.max(g.fx.shake, 0.25); this.push(this.yaw + Math.PI, 2); const l = g.lock ?? g.aimed(); let py = 0; if (l) { const h = l.head(V); py = (h.y - at.y) / Math.max(1, Math.hypot(h.x - at.x, h.z - at.z)); } g.shot(at, this.yaw, py, 34, RULES.shotDmg * (1 + (g.save.stats.charge - 1) * 0.11) * (g.wears('lens') ? 1.3 : 1), 10, null);
  }
  private draw(dt: number): void {
    const h = this.rig.h; if (this.guarding) h.setStance(HERO.guard, 0.07); else h.setStance(HERO.carry, 0.14); h.stanceW = this.guarding ? 1 : this.speed > 6 ? 0.45 : 0.75;
    h.root.position.set(this.b.x, this.smoothY, this.b.z); h.root.rotation.y = this.yaw; h.update(dt, { speed: this.speed, rel: this.rel, run: 6 }); this.stepT += this.speed * dt; if (this.stepT > (this.sprinting ? 2.3 : 1.75)) { this.stepT = 0; this.g.audio.step(this.quiet ? 0.4 : this.sprinting ? 1.4 : 1); }
    const f = this.flash * this.flash; for (const m of h.mats) m.u.uFlash.value.set(f * 0.6, f * 0.12, f * 0.05); const m = this.mv; const live = this.state === 'art' || (this.state === 'attack' && m && this.t > m.on[0] - 0.05 && this.t < m.on[1] + 0.05) || (this.state === 'crit' && ((this.t > 0.2 && this.t < 0.34) || (this.t > 0.76 && this.t < 0.95))); const w = this.rig.w; if (live) this.trail.add(w.group.localToWorld(V.copy(w.base)), w.group.localToWorld(W.copy(w.tip))); this.trail.update(dt); const target = this.state === 'charge' ? 0.8 + Math.min(1, this.t / this.wp.full) * 2.6 : live ? 1.8 : 0.75; w.edge.emissiveIntensity += (target - w.edge.emissiveIntensity) * Math.min(1, dt * 12);
  }
}
