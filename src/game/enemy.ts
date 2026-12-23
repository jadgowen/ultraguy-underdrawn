// The rubbed-out: how they notice you, close in, pick a swing, and come apart.
import * as THREE from 'three';
import { edgeAt, sway, type Body as Figure, type Look, makeBloom, makeBlot, makeBody, makeCrumb, makeDart, makeFolio, makeMoth, makeRinger } from '../rig/bodies';
import { type Beast, makeDragon, makeRose, makeSerpent } from '../rig/beast';
import type { Pose } from '../rig/bodies';
import { makeCrane } from '../rig/paper';
import { makeCrotchet } from '../rig/song';
import { makeJack } from '../rig/toy';
import { makeClapper } from '../rig/reel';
import { makeByte, makeInvader } from '../rig/coin';
import { makeStamp } from '../rig/mail';
import { makePenguin, makeThaw } from '../rig/yule';
import { makeGoldfish, makeTetra } from '../rig/fish';
import { makeBalloon } from '../rig/comic';
import { makePup } from '../rig/wax';
import { makeOdd } from '../rig/class';
import { makeDolly } from '../rig/screen';
import { makeBunny, makeHands } from '../rig/night';
import { makeDropcap } from '../rig/pasted';
import { makeCoal, makeMonday } from '../rig/shelf';
import { makeTyper } from '../rig/suits';
import { makePawn } from '../rig/parlour';
import { makeValve } from '../rig/wireless';
import { makeBlimp } from '../rig/march';
import { BACK } from './chalk';
import { IT } from './fridge';
import { CONTINUE } from './arcade';
import { PAID } from './mail';
import { BEAT, LAIR, SPREAD } from '../world/level';
import { PRESTO } from './score';
import { Trail } from '../render/fx';
import { INK, type InkMat } from '../render/ink';
import type { Body } from '../world/collide';
import type { Spawn } from '../world/kit';
import type { Game } from './game';
import { type Def, DEFS, type Move, ROAR, RULES, setOf } from './moves';
import { BITE, caught, PLACE, press, purse, STAGE } from './scale';
import { zoneAt } from './rooms';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const V = new THREE.Vector3(), W = new THREE.Vector3();
type State = 'idle' | 'chase' | 'attack' | 'hurt' | 'broken' | 'impaled' | 'roar' | 'home' | 'dead' | 'finish';

/** The three that went missing. */
export const LENT = ['#ffc21c', '#2f7dff', '#ff4a30'].map((c) => new THREE.Color(c));
/** How much quicker than they were. */
const fastOf = (e: Enemy): number => (e.phase >= 2 ? PRESTO : 1);
export class Enemy {
  readonly d: Def; readonly b: Body; yaw: number; hp: number; post = 0; state: State = 'idle'; t = 0;
  readonly fig: Figure | null = null; private readonly blot: ReturnType<typeof makeBlot> | ReturnType<typeof makeFolio> | ReturnType<typeof makeBloom> | Beast | null = null; /** Made up on the spot: worth nothing, and goes when its maker does. */ temp = false; private sinkK = 0; private dripT = 0; private hum = 0; /** What's left in his flask. */ sips = 3; private shy = 0; /** Before he'll hop back out of the way again. */ private spry = 1; /** How much of that it'll put up with. */ private fed = 0; /** Between two drawings: not there at all. */ cut = false; bleed = 0; /** Down, and thinking about another go; and whether he's had it. */ cont = false; private coined = false; /** Seconds left of having PAID on it. */ paid = 0; /** Seconds left of drying out, and of being on fire. */ stuck = 0; burn = 0; private burnT = 0; /** On its knees because of the gun. */ byShot = false;
  readonly root: THREE.Group; private readonly trail: Trail | null = null; private trailC = '#e8ddc4';
  move: Move | null = null; private cd = 0; private postHold = 0; private landed = false; private glinted = false; private side = 1; private sideT = 0; private readonly cds = new Map<string, number>();
  private flash = 0; private vis = 0; private smoothY: number; private gone = 0; phase = 1; private speed = 0; private rel = 0; seen = 0; showBar = 0; private lost = 0; private leapFrom = new THREE.Vector3(); private leapTo = new THREE.Vector3(); private stepT = 0;
  tier: number; /** What it's worth, for how far in it is. */ readonly purse: number; private get bite(): number { return (1 + (this.tier - 1) * BITE) * (this.s.elite ? 1.2 : 1); } /** How many times he's got up. */ life = 0; get lives(): number { return (this.d.lives?.length ?? 0) - this.life; } get maxPost(): number { return this.d.post * (this.d.boss ? 1 : 1 + (this.tier - 1) * 0.16) * (this.s.elite ? 1.7 : 1); }
  constructor(readonly g: Game, readonly s: Spawn) {
    this.d = DEFS[s.k]; const st = STAGE[s.k] ?? PLACE[zoneAt(s.x, s.z)] ?? 0, now = caught(st, g.reached); this.tier = this.d.boss ? press(now) / press(st) : press(now); this.purse = (this.d.boss ? 1 : purse(st)) * (s.elite ? 3 : 1); this.hp = this.maxHp; this.yaw = (s.yaw * Math.PI) / 180; this.b = { x: s.x, y: s.y, z: s.z, vy: 0, r: this.d.r, h: this.d.h, grounded: true }; this.smoothY = s.y;
    const small = { blot: makeBlot, folio: makeFolio, bloom: makeBloom, crumb: makeCrumb, moth: makeMoth, dart: makeDart, ringer: makeRinger, crane: makeCrane as () => ReturnType<typeof makeCrane>, crotchet: makeCrotchet, rose: makeRose, serpent: makeSerpent, dragon: makeDragon, jack: makeJack, clapper: makeClapper, byte: makeByte, invader: makeInvader, stamp: makeStamp, penguin: makePenguin, thaw: makeThaw, goldfish: makeGoldfish, tetra: makeTetra, balloon: makeBalloon, pup: makePup, odd: makeOdd, dolly: makeDolly, bunny: makeBunny, hands: makeHands, dropcap: makeDropcap, coal: makeCoal, typer: makeTyper, monday: makeMonday, pawn: makePawn, valve: makeValve, blimp: makeBlimp }[s.k as 'blot']; if (small) { this.blot = small(); this.root = this.blot.root; } else { this.fig = makeBody(s.k as Look); this.root = this.fig.h.root; const set = setOf(s.k, this.fig.side); this.fig.h.setStance(s.idle === 'slump' ? set.slump : set.stance, 0.01); this.trailC = (s.k === 'proof' || s.k === 'rule' || s.k === 'doubt' || s.k === 'eight' ? '#ff5040' : s.k === 'bleed' || s.k === 'runner' || s.k === 'tween' ? '#6fa0ff' : s.k === 'wick' || s.k === 'lamp' || s.k === 'phone' || s.k === 'oper' || s.k === 'king' || s.k === 'maestro' || s.k === 'poser' || s.k === 'carol' ? '#ffc070' : s.k === 'p2' ? '#6fe8ff' : s.k === 'postmaster' ? '#ff8a60' : s.k === 'dad' ? '#5ef0c8' : s.k === 'punch' || s.k === 'teacher' || s.k === 'dunce' ? '#f2e08a' : s.k === 'weather' || s.k === 'fuzz' ? '#cfe0ff' : s.k === 'coat' ? '#e8a050' : s.k === 'cut' ? '#ffb8a4' : s.k === 'paste' ? '#f0cc60' : s.k === 'chair' ? '#ffd890' : s.k === 'diver' ? '#a8e8ff' : '#e8ddc4'); this.trail = new Trail(new THREE.Color(this.trailC)); g.scene.add(this.trail.mesh); }
    this.root.scale.setScalar(this.d.scale * (s.elite ? 1.18 : 1)); if (s.elite) for (const m of this.fig?.h.mats ?? []) if (m.name === 'visor' || m.name === 'glow') { m.emissive.set('#ffb020'); m.emissiveIntensity = 2.6; } g.scene.add(this.root); this.place();
  }
  get maxHp(): number { return Math.round(this.d.hp * this.g.hard * this.tier * (this.s.elite ? 2.1 : 1) * (this.life ? this.d.lives![this.life - 1] : 1)); }
  get alive(): boolean { return this.state !== 'dead' && this.state !== 'finish'; }
  get aware(): boolean { return this.state !== 'idle' && this.state !== 'home'; }
  private get set() { return setOf(this.s.k, this.fig?.side ?? 'R'); }
  head(out = new THREE.Vector3()): THREE.Vector3 { if (this.d.giant) return this.g.giantOf(this).eye(this, out); return out.set(this.b.x, this.smoothY + this.d.h * 0.62, this.b.z); }
  dispose(): void { this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.g.scene.remove(this.root); if (this.trail) this.g.scene.remove(this.trail.mesh); }
  private place(): void { if (this.d.giant) { this.root.position.set(this.s.x, this.s.y, this.s.z); this.root.rotation.y = Math.PI; return; } this.root.position.set(this.b.x, this.smoothY - this.sinkK * this.d.h * 1.2, this.b.z); this.root.rotation.y = this.yaw; }
  dist(): number { const p = this.g.player.b; return Math.hypot(p.x - this.b.x, p.z - this.b.z); }
  private set2(s: State): void { if (s !== 'chase') this.cue = null; this.state = s; this.t = 0; }
  /** What there is of it, if it isn't somebody. */ get beast(): unknown { return this.blot; }
  /** Does that next, if he isn't doing anything. */
  order(name: string): void { if (!this.alive || this.state !== 'chase') return; const m = this.d.moves.find((q) => q.name === name); if (m && !(this.cds.get(name)! > 0)) this.start(m); }
  take5(t: number): void { if (!this.alive || this.state === 'broken' || this.state === 'impaled') return; this.move = null; this.chained = false; this.fig?.h.stop(0.2); this.set2('chase'); this.cd = t; }
  /** There were two of them. */
  alone(): void { this.hp = Math.max(this.hp, Math.round(this.maxHp * 0.6)); this.phaseTwo(); }
  sees(): boolean { if (this.d.giant) return !this.g.player.dead && this.g.inBoss === this.s.k; if (this.g.funnies.still(this) || this.g.frozen(this)) return false; const p = this.g.player.b; const d = this.dist(); if (this.g.telly.blind(this, d)) return false; if (this.g.player.dead || Math.abs(p.y - this.b.y) > 7) return false; if (d > this.d.sight * (!this.aware && !this.d.boss && this.g.wears('tracing') ? 0.55 : 1)) return false; const a = this.s.k === 'folio' ? 0 : Math.abs(wrap(Math.atan2(p.x - this.b.x, p.z - this.b.z) - this.yaw)); if (d > (this.g.player.quiet ? 1.6 : 4) && a > 1.25 && !this.aware) return false; return this.g.world.ray(this.b.x, this.b.y + this.d.h * 0.8, this.b.z, p.x, p.y + 1.3, p.z) >= 1; }
  /** Heard somebody else, rather than seen you. */
  private rouse(): void { if (this.d.boss || this.g.save.items.includes('deadair') || this.temp || this.g.player.quiet || this.g.trial) return; const far = this.g.reached, most = far < 3 ? 1 : far < 9 ? 2 : 3; let n = 0; for (const o of this.g.enemies) { if (o === this || o.d.boss || o.aware || !o.alive || o.s.k === 'folio' || o.s.k === 'bloom' || n >= most) continue; const d = Math.hypot(o.b.x - this.b.x, o.b.z - this.b.z); if (d > (far < 3 ? 7 : 10) || Math.abs(o.b.y - this.b.y) > 2 || this.g.world.ray(this.b.x, this.b.y + 1.4, this.b.z, o.b.x, o.b.y + 1.4, o.b.z) < 1) continue; n++; this.g.after(0.3 + d * 0.05, () => { if (o.state === 'idle' && !this.g.player.dead) o.wake(false); }); } }
  wake(tell = true): void { if (this.state !== 'idle' && this.state !== 'home') return; if (tell) this.rouse(); if (this.d.two) { this.set2('roar'); this.fig?.h.play(ROAR[this.fig.side], 0.3); this.g.audio.play('quake', 0.8, 0.8); } else if (this.s.k === 'folio') { this.set2('chase'); this.cd = 0; this.g.audio.thud(0.8); this.g.audio.play('crush', 0.4, 1.4); } else { this.set2('chase'); this.cd = 0.3 + Math.random() * 0.5; if (this.fig) this.fig.h.setStance(this.set.stance, 0.35); } if (this.d.boss) this.g.bossUp(this); if (this.d.pair) this.g.enemies.find((o) => o.s.k === this.d.pair)?.wake(); if (this.s.k === 'chair') this.g.committee.convene(this); }

  /** Hit by you. */
  hurt(dmg: number, post: number, from: { x: number; z: number }, o: { crit?: boolean; shot?: boolean; lift?: number } = {}): void {
    if (!this.alive || this.state === 'roar' || this.sinkK > 0.6 || this.cut || (this.cont && this.state === 'broken' && this.t < CONTINUE.safe)) return; if (this.d.giant) { if (!this.g.giantOf(this).open) { this.g.giantOf(this).miss(this); return; } this.g.giantOf(this).ow(); } if (this.s.k === 'voice') this.g.onair.reveal(); if (this.s.k === 'house' && !o.crit && this.state !== 'broken') dmg *= this.g.house.turn(this); if (this.s.k === 'member') { this.flash = 1; if (o.crit && !o.shot) { this.hp = 0; this.die(); this.g.committee.resigned(); } else if (this.state !== 'broken' && this.state !== 'impaled') { this.g.committee.minuted(this); this.addPosture(post); } return; } if (this.state === 'attack' && this.move?.special === 'mend' && this.t < this.move.hit) post *= 2.4; if (this.paid > 0) dmg *= PAID.k; if (this.g.frozen(this)) { dmg *= 1.8; post *= 1.5; } if (this.g.chalk.away(this)) dmg *= BACK.k; if (this.s.k === 'dad') { if (this.g.fridge.you > 0 && Math.hypot(from.x - this.b.x, from.z - this.b.z) > 0.3 && !o.shot) this.g.fridge.back(); if (this.g.fridge.him > 0) dmg *= IT.k; if (!o.crit && this.state === 'attack' && this.move?.special === 'shield' && this.t > 0.35 && this.t < this.move.hit && Math.hypot(from.x - this.b.x, from.z - this.b.z) > 0.3 && Math.abs(wrap(Math.atan2(from.x - this.b.x, from.z - this.b.z) - this.yaw)) < 1.3) { this.g.audio.pluck(0.6, 5); this.g.audio.clang(0.4, 1.7); this.g.fx.shock(this.b.x + Math.sin(this.yaw), this.b.y, this.b.z + Math.cos(this.yaw), 2.6, INK.mint, 0.3); this.g.hint('shield', 'BOING. GO ROUND IT'); if (!o.shot) { this.g.player.take(24 * this.g.hardDmg, 0, this.b, { soft: true }); this.g.player.push(this.yaw, 6); } return; } } if (this.state === 'attack' && this.move?.name === 'blank' && this.t > 0.2) { dmg *= 2.2; post *= 1.5; this.move = null; this.set2('chase'); this.cd = 0.7; this.g.hud.quip('OW'); this.g.tank.again(this); this.g.stop(0.1); this.g.fx.glint(this.head(V), '#5ef0c8', 3); } if (!o.crit && this.state === 'attack' && this.move?.special === 'return' && this.t > 0.35 && this.t < this.move.hit && Math.hypot(from.x - this.b.x, from.z - this.b.z) > 0.3 && Math.abs(wrap(Math.atan2(from.x - this.b.x, from.z - this.b.z) - this.yaw)) < 1.25) { this.g.mail.back(this, 22); this.start(this.d.moves.find((q) => q.name === 'sent')!); return; } if (this.state === 'attack' && this.move?.special === 'slip' && this.t < 0.32) { this.g.fx.shock(this.b.x, this.b.y, this.b.z, 1.6, INK.red, 0.3); return; } if ((this.s.k === 'crumb' || this.s.k === 'ringer') && o.shot) { this.pop(); return; }
    if (!o.crit && this.state !== 'broken' && this.state !== 'impaled') {
      if (this.s.k === 'smudge' && this.burn <= 0 && !this.g.litAt(this.b)) { dmg *= 0.22; post *= 0.3; this.g.hint('smudge', 'NOT IN THE DARK'); }
      if (this.s.k === 'bearer' && this.aware && this.state !== 'attack' && Math.abs(wrap(Math.atan2(from.x - this.b.x, from.z - this.b.z) - this.yaw)) < 1.05) { dmg *= 0.2; post *= 0.5; this.g.audio.clang(0.6, 0.6); this.g.hint('bearer', 'THE FRAME TAKES IT'); }
    }
    const was = this.aware; this.hp -= dmg; this.flash = 1; this.showBar = 5; this.wake();
    const at = this.head(V).clone(); const away = W.set(this.b.x - from.x, 0, this.b.z - from.z).normalize().clone();
    this.g.fx.burst(at, INK.ink, o.crit ? 60 : 16, { speed: o.crit ? 6 : 3.6, size: 0.075, life: 0.8, dir: away.clone().multiplyScalar(3), floor: this.b.y }); this.g.fx.splat(this.b.x + away.x * (0.6 + Math.random()), this.b.y, this.b.z + away.z * (0.6 + Math.random()), 0.3 + Math.random() * 0.4 + (o.crit ? 0.6 : 0)); this.g.popup(at, Math.round(dmg), o.crit);
    if (this.hp <= 0) { this.die(); return; }
    if (this.d.two && !this.d.lives && this.phase === 1 && this.hp < this.maxHp * this.d.two && this.state !== 'impaled') { this.phaseTwo(); return; }
    if (this.alive && this.state !== 'broken' && this.state !== 'impaled') { if (this.s.k === 'goldfish' && this.blanks < 2 && this.hp < this.maxHp * [0.75, 0.25][this.blanks]) { this.blanks++; this.start(this.d.moves.find((q) => q.name === 'blank')!); this.g.tank.forgot(this); return; } if (this.s.k === 'dad' && !this.nod && this.phase >= 2 && this.hp < this.maxHp * 0.3) { this.nod = true; this.start(this.d.moves.find((q) => q.name === 'no')!); return; } }
    if (this.state === 'broken' || this.state === 'impaled') return;
    // a posture break's how you get your opening
    if (!o.shot && !o.crit && this.move?.name !== this.d.crowd) this.fed++; this.post += post * (was ? 1 : 1.6); this.postHold = 3; if (this.post >= this.maxPost) { this.break(); return; }
    const mid = this.state === 'attack' && this.move && this.t > this.move.hit - 0.12 && this.t < this.move.hit + 0.1; if (this.d.flinch && !this.s.elite && !mid && !o.shot && this.flinches < this.d.nerve) { this.flinches++; this.calm = 2.6; this.set2('hurt'); this.move = null; { const b = Math.abs(Math.atan2(Math.sin(Math.atan2(-away.x, -away.z) - this.yaw), Math.cos(Math.atan2(-away.x, -away.z) - this.yaw))) > 1.9; this.fig?.h.play(b ? this.set.hurtB : this.flinches % 2 ? this.set.hurt : this.set.hurtL, 0.04); } const k = o.lift ? 1.6 : 3.2 + Math.min(2.6, post * 0.07); this.kx = away.x * k; this.kz = away.z * k; this.fig?.h.kick(1.6); if (o.lift && !this.d.fixed) { this.b.vy = Math.max(this.b.vy, o.lift); this.b.grounded = false; this.b.y += 0.05; } } else { this.kx += away.x * 0.9; this.kz += away.z * 0.9; }
  }
  /** Little cuts: enough of them and it all comes out together. */
  letInk(n: number): void { if (!this.alive) return; this.bleed += n; if (this.bleed < 100) return; this.bleed = 0; this.g.audio.play('splash', 0.7, 1.2); this.g.hud.say('INK LET'); this.g.fx.burst(this.head(), INK.ink, 70, { speed: 7, size: 0.1, floor: this.b.y }); this.g.fx.splat(this.b.x, this.b.y, this.b.z, 1.6); this.hurt(Math.min(190, 45 + this.maxHp * 0.08), 12, { x: this.b.x - 0.1, z: this.b.z }, { crit: true, shot: true }); }
  /** Goes off, whoever's fault it was. */
  pop(): void { if (!this.alive) return; const { x, y, z } = this.b, m = this.d.moves[0]; this.hp = 0; this.move = null; this.g.killed(this); this.set2('dead'); this.g.after(0.08, () => this.g.boom(x, y, z, 2.5, m.dmg * this.bite, this)); }
  /** Shot in the wind-up, or worn down: on its knees and open. */
  break(): void { if (!this.alive) return; this.byShot = false; this.post = 0; this.move = null; this.set2('broken'); this.b.y = this.g.world.floor(this.b.x, this.b.z, this.b.y + 0.6); this.fig?.h.play(this.set.broken, 0.05); this.g.audio.clang(0.9, 0.55); this.g.audio.play('weakHit', 0.8, 0.7); this.g.fx.glint(this.head(), '#5ef0c8', 2.4); this.g.fx.burst(this.head(), INK.paper, 26, { speed: 5, size: 0.04 }); this.g.stop(0.09); if (this.d.giant) this.g.giantOf(this).floored(this); }
  /** The cannon, in the wind-up: that's most of them on their knees. The big ones take two, unless it was the red one. */
  interrupt(): void { if (!this.alive || (this.d.giant && !this.g.giantOf(this).open)) return; if (!this.d.boss || this.move?.red) { this.break(); this.byShot = true; return; } this.addPosture(this.maxPost * 0.5); if (this.alive && this.state === 'attack') { this.move = null; this.chained = false; this.set2('hurt'); this.fig?.h.play(this.set.hurt, 0.04, 0.6); this.g.audio.clang(0.8, 0.6); this.g.stop(0.07); } }
  /** Can the cannon turn this swing aside right now? */
  get parryable(): boolean { return this.state === 'attack' && !!this.move && this.t >= this.move.hit - RULES.parryLead - (this.g.wears('lens') ? 0.1 : 0) && this.t < this.move.hit; }
  /** Blown over that way. */
  shove(yaw: number, v: number): void { if (this.d.fixed || !this.alive) return; this.kx += Math.sin(yaw) * v; this.kz += Math.cos(yaw) * v; }
  addPosture(n: number): void { if (!this.alive || this.state === 'broken' || this.state === 'impaled' || this.state === 'roar') return; this.post += n; this.postHold = 3; this.showBar = 5; if (this.post >= this.maxPost) this.break(); }
  impale(): void { this.set2('impaled'); this.fig?.h.play(this.set.impaled, 0.06); }
  private phaseTwo(): void { this.phase++; this.bleed = 0; this.post = 0; this.move = null; this.set2('roar'); this.fig?.h.play(ROAR[this.fig.side], 0.2); if (this.fig?.second) this.fig.second.group.visible = true; this.g.phaseTwo(this); }
  private die(): void {
    if (this.s.k === 'p2' && !this.coined) { this.coined = this.cont = true; this.hp = 1; this.break(); this.g.pulseOff(this); this.g.hud.say('FINISH IT'); return; }
    if (this.lives > 0) { this.life++; this.hp = this.maxHp; this.phaseTwo(); return; }
    this.hp = 0; this.move = null; this.g.killed(this);
    if (this.s.k === 'first' && !this.g.trial) { this.set2('finish'); this.fig!.h.play(this.set.kneel, 0.3); return; }
    if (this.state !== 'impaled') this.fig?.h.play(this.set.dead, 0.05); this.set2('dead'); if (this.d.boss) for (const o of this.g.enemies) if (o.temp && o.alive) { o.hp = 0; o.set2('dead'); } this.g.audio.play('enemyDie', 0.5, 0.7); this.g.audio.play('bodyFall', 0.5);
    if (this.fig?.second) this.fig.second.group.visible = false; if (this.blot) { this.g.fx.splat(this.b.x, this.b.y, this.b.z, 1.2); this.g.audio.play('splash', 0.6, 0.8); }
  }

  /** The one after this. He's said it already. */ private due: Move | null = null; private dueT = 0;
  /** Says it, out of the front of him. */
  private quip(m: Move | null): void { if (!m?.say) return; this.g.hud.quip(m.say); this.g.audio.squawk(0.5); }
  /** Once the string's stuck, what comes out's the next one. */
  private stuckOn(): Move | null { const l = this.d.moves.filter((m) => m.say && m !== this.due && m !== this.move && !(this.cds.get(m.name)! > 0)); return l[Math.floor(Math.random() * l.length)] ?? null; }
  private start(m: Move): void { if (this.s.k === 'punch' && m.name === 'then' && Math.random() < 0.5) m = this.d.moves.find((q) => q.name === 'late')!; if ((this.s.k === 'punch' || this.s.k === 'dad' || this.s.k === 'teacher' || this.s.k === 'weather' || this.s.k === 'chair' || this.s.k === 'voice') && m.say) this.quip(m); if (this.s.k === 'house') this.g.house.began(m); if (this.d.giant) this.g.giantOf(this).begin(this, m); if (m.special === 'mend') { this.g.audio.play('powerUp', 0.4, 0.5); this.g.hint('mend', 'HE IS GOING TO PUT HER BACK TOGETHER'); } if (this.s.k === 'poser' && m.say) { if (this.phase >= 2) { this.due = this.stuckOn(); this.dueT = 0; this.quip(this.due); this.g.hint('string', 'WHAT HE SAYS IS THE ONE AFTER THIS'); } else this.quip(m); } this.move = m; this.frozen = false; this.set2('attack'); if (m.special === 'pose') { this.g.audio.toll(1.6); this.g.hud.say('HOLD STILL'); } this.landed = false; this.glinted = false; this.fig?.h.play(m.anim, m.w === 0 ? 0.12 : 0.16); if (m.cd) this.cds.set(m.name, m.cd); if (m.red) this.g.audio.scratch(); this.ruledLine = false; this.folds = 0; this.leapFrom.set(this.b.x, this.b.y, this.b.z); }
  private pick(d: number): Move | null {
    const ok = this.d.moves.filter((m) => m.w > 0 && d >= m.min && d <= m.max && (!m.only2 || this.phase >= 2) && (!m.only3 || this.phase >= 3) && (m.special !== 'mend' || this.g.gum.canMend(this)) && (m.special !== 'drink' || (this.sips > 0 && this.hp < this.maxHp * 0.62)) && !(this.cds.get(m.name)! > 0)); if (!ok.length) return null;
    // caught drinking: something long
    let sum = 0; const wt = (m: Move) => m.w * (this.g.player.state === 'heal' && m.min >= 2 ? 3 : 1) * (this.move === m ? 0.4 : 1); for (const m of ok) sum += wt(m); let r = Math.random() * sum; for (const m of ok) if ((r -= wt(m)) <= 0) return m; return ok[0];
  }
  private turn(to: number, rate: number, dt: number): void { const a = wrap(to - this.yaw); this.yaw += Math.sign(a) * Math.min(Math.abs(a), rate * dt); }
  /** A step, if there's floor there: sideways round what's in the way. */
  private walk(dir: number, speed: number, dt: number): void {
    const w = this.g.world, b = this.b; for (const o of [0, 0.6, -0.6, 1.2, -1.2]) { const a = dir + o * this.side, nx = b.x + Math.sin(a) * (b.r + 0.5), nz = b.z + Math.cos(a) * (b.r + 0.5); const f = w.floor(nx, nz, b.y); if (f < b.y - 1) continue; const lo = b.y + 0.7; if (o !== 1.2 && w.ray(b.x, lo, b.z, b.x + Math.sin(a) * (b.r + 0.6), lo, b.z + Math.cos(a) * (b.r + 0.6)) < 1) continue; w.slide(b, Math.sin(a) * speed * dt, Math.cos(a) * speed * dt); this.speed = speed; this.rel = wrap(a - this.yaw); return; }
  }
  /** Casts only: they won't while you're looking. */ private frozen = false;
  /** Which way they've been knocked. */ private kx = 0; private kz = 0; private legs = 0;
  private lunge(dist: number, dt: number, over: number): void { const v = (dist / over) * dt, w = this.g.world; const nx = this.b.x + Math.sin(this.yaw) * (this.b.r + v), nz = this.b.z + Math.cos(this.yaw) * (this.b.r + v); if (w.floor(nx, nz, this.b.y) < this.b.y - 1) return; if (this.dist() < this.b.r + 0.75) return; w.slide(this.b, Math.sin(this.yaw) * v, Math.cos(this.yaw) * v); }

  /** What he's about to do, when it comes round. */ private cue: Move | null = null; private cueT = 0;
  update(dt: number): void {
    if (this.state === 'idle' && this.g.funnies.still(this)) { this.place(); return; } { const s = this.alive && this.g.frozen(this); if (s !== this.wasStill) { this.wasStill = s; this.fig?.h.setFade(s ? 0.7 : 0); if (s) this.g.fx.burst(this.head(V), INK.paper, 10, { speed: 1.4, size: 0.05, life: 0.5 }); } if (s) { this.flash = Math.max(0, this.flash - dt * 7); this.g.world.fall(this.b, dt); this.place(); this.draw(0); return; } } const g = this.g, p = g.player, b = this.b, d = this.dist(), to = Math.atan2(p.b.x - b.x, p.b.z - b.z);
    if (this.stuck > 0) { this.stuck -= dt; const w = this.stuck > 0 && this.alive; this.fig?.h.setFade(w ? 0.75 : 0); if (w) { if (Math.random() < dt * 14) g.fx.burst(this.head(V), INK.paper, 1, { speed: 0.6, size: 0.06, life: 0.7 }); dt *= this.d.boss ? 0.6 : 0.25; } }
    if (this.burn > 0 && this.alive) { this.burn -= dt; if (Math.random() < 0.5) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * b.r * 2.4, b.y + Math.random() * this.d.h, b.z + (Math.random() - 0.5) * b.r * 2.4).clone(), INK.orange, 1.8, 0.06, 0.6); if ((this.burnT -= dt) < 0) { this.burnT = 0.5; this.hurt(9 * g.player.power * (this.d.boss ? 0.8 : 1), 1, { x: b.x - 0.1, z: b.z }, { shot: true }); if (!this.alive) return; } }
    this.t += dt; this.speed = 0; this.legs = 0; if (this.d.giant) this.kx = this.kz = 0; if (Math.abs(this.kx) + Math.abs(this.kz) > 0.1) { const nx = this.kx * dt, nz = this.kz * dt; if (g.world.floor(b.x + nx * 5, b.z + nz * 5, b.y) > b.y - 1.2 || !b.grounded) g.world.slide(b, nx, nz); const q = Math.exp(-dt * 8); this.kx *= q; this.kz *= q; } this.flash = Math.max(0, this.flash - dt * 7); this.showBar -= dt; for (const [k, v] of this.cds) this.cds.set(k, v - dt);
    this.bleed = Math.max(0, this.bleed - dt * 5); if (this.paid > 0) { this.paid -= dt; if (Math.random() < dt * 9) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * b.r * 2, b.y + this.d.h * (0.5 + Math.random() * 0.5), b.z + (Math.random() - 0.5) * b.r * 2).clone(), INK.red, 0.4, 0.07, 0.7); } if ((this.calm -= dt) < 0) this.flinches = 0; this.postHold -= dt; if (this.postHold < 0 && this.state !== 'broken') this.post = Math.max(0, this.post - this.maxPost * 0.12 * dt);
    const fast = this.phase < 2 ? 1 : this.s.k === 'maestro' ? PRESTO : 1.14; if (this.sinkK > 0 && !(this.state === 'attack' && this.move?.special === 'sink')) this.sinkK = Math.max(0, this.sinkK - dt * 4); if (this.alive && b.y < -7) { this.hp = 0; this.g.killed(this); this.set2('dead'); return; }
    switch (this.state) {
      case 'idle': this.seen = this.sees() ? this.seen + dt : 0; if (this.seen > (this.s.k === 'proof' || this.d.fixed ? 0.05 : 0.25) && (!this.d.two || g.inBoss === this.s.k || g.inBoss === this.d.pair)) { this.wake(); if (this.s.k === 'sketch') g.audio.scratch(); } break;
      case 'roar': if (this.t > 0.9 && this.t - dt <= 0.9) { g.fx.shake = Math.max(g.fx.shake, 0.9); g.audio.play('titanCrush', 0.9, 0.6); g.fx.shock(b.x, b.y, b.z, 9, this.phase >= 2 ? INK.red : INK.paper, 0.8); if (d < 5 && this.phase >= 2) p.push(to, 7); } if (this.t > 2.3) { this.set2('chase'); this.cd = 0.4; } break;
      case 'home': { const hx = this.s.x - b.x, hz = this.s.z - b.z; if (this.sees() && d < this.d.sight * 0.7) { this.wake(); break; } if (Math.hypot(hx, hz) < 0.6) { this.set2('idle'); this.hp = this.maxHp; break; } const a = Math.atan2(hx, hz); this.turn(a, 5, dt); this.walk(a, this.d.speed * 0.7, dt); if (this.t > 14) { b.x = this.s.x; b.z = this.s.z; b.y = this.s.y; } break; }
      case 'chase': {
        if (p.dead) { if (this.t > 2) this.set2('home'); break; }
        this.lost = this.sees() ? 0 : this.lost + dt; if (!this.d.boss && (this.lost > 5 || Math.hypot(b.x - this.s.x, b.z - this.s.z) > 34)) { this.set2('home'); break; }
        if (this.s.k === 'proof' && d > 32) { this.set2('home'); g.bossGone(this); break; }
        if (this.s.k === 'still') { this.frozen = d > 2.9 && g.watching(this); if (this.frozen) break; if (d < 12 && Math.random() < dt * 3) g.audio.step(0.8); }
        this.cd -= dt; this.sideT -= dt; if (this.sideT < 0) { this.sideT = 1 + Math.random() * 2; this.side = Math.random() < 0.5 ? -1 : 1; } this.turn(to, 6, dt);
        const level = Math.abs(p.b.y - b.y) < 1.6; const can = this.cd <= 0 && (level || this.d.fixed) && this.lost < 0.4 && Math.abs(wrap(to - this.yaw)) < 0.6 && g.token(this);
        if (this.d.crowd && !(this.s.k === 'house' && this.g.house.left <= 0) && (this.fed = Math.max(0, this.fed - dt * 0.9)) >= 4 && d < 5 && level) { this.fed = 0; this.cd = 0; g.audio.clang(0.5, 0.5); g.hint('crowd', this.s.k === 'dragon' ? 'IT HAS HAD ENOUGH OF THAT' : 'HE HAS HAD ENOUGH OF THAT'); this.start(this.d.moves.find((q) => q.name === this.d.crowd)!); break; }
        if (this.s.k === 'chair' && g.committee.wants(this)) { this.start(this.d.moves.find((q) => q.name === 'pass')!); break; }
        if (this.cue) { this.cueT -= dt; if (this.cueT <= 0 || d > 14) { const m = this.cue; this.cue = null; this.start(m); break; } } else if (this.due && this.cd <= 0) { this.dueT += dt; const m = this.due; if (Math.abs(wrap(to - this.yaw)) < 0.6 && (d <= m.max + 0.4 || this.dueT > 3)) { this.start(m); break; } } else if (can) { const n = this.s.k === 'house' ? this.g.house.next() : null, m = n ? this.d.moves.find((q) => q.name === n)! : this.pick(d); if (m) { if (this.s.k === 'maestro') { this.cue = m; this.cueT = g.tune.hold(m.hit); break; } this.start(m); break; } }
        if ((this.s.k === 'eight' || this.s.k === 'doll') && (this.shy -= dt) < 0 && d < 3.4 && p.state === 'attack' && p.t < 0.12) { this.shy = 0.25; if (Math.random() < (this.d.boss ? 0.42 : 0.5)) { this.shy = 1.6; this.start(this.d.moves.find((q) => q.name === 'slip')!); g.audio.play('whoosh', 0.4, 1.3); break; } }
        if (this.d.flinch && !this.d.fixed && b.grounded && (this.spry -= dt) < 0 && d < 3.3 && p.state === 'attack' && p.t < 0.1 && Math.abs(wrap(p.yaw + Math.PI - to)) < 0.9) { this.spry = 0.35; if (Math.random() < Math.min(0.5, (this.s.elite ? 0.24 : 0.08) + (this.tier - 1) * 0.11)) { const w = to + Math.PI + this.side * 0.7, v = 9.5; if (g.world.floor(b.x + Math.sin(w) * 1.6, b.z + Math.cos(w) * 1.6, b.y) > b.y - 0.8) { this.spry = 2.4 + Math.random() * 2; this.kx = Math.sin(w) * v; this.kz = Math.cos(w) * v; this.cd = Math.min(this.cd, 0.35); g.audio.play('whoosh', 0.3, 1.5); } } }
        if (this.cd > 0.12 && p.state === 'heal' && d < 9 && !this.d.boss) this.cd = 0.12; // caught drinking
        const flank = this.d.boss ? 0 : g.flank(this); if (flank) this.side = Math.sign(flank);
        if (this.d.fixed) break; const near = this.cd > 0 || !g.token(this) ? this.d.keep : Math.min(this.d.keep, this.d.r > 1 ? this.d.r + 2.7 : 1.7 * this.d.scale);
        if (d > near + 0.4) this.walk(to + flank * Math.max(0, Math.min(1, (11 - d) / 6)), this.d.speed * fast * (this.s.elite ? 1.12 : 1) * (d > 7 ? 1.25 : 1), dt); else if (d < near - 0.8) this.walk(to + Math.PI, this.d.speed * 0.5, dt); else if (this.cd > 0 || flank) this.walk(to + (Math.PI / 2) * this.side, this.d.speed * (flank ? 0.62 : 0.45), dt); break;
      }
      case 'attack': {
        const m = this.move!; if (this.fig) this.fig.h.rate = fast; this.t += dt * (fast - 1); const t = this.t;
        if (m.reach > 0 && m.step && t < m.wind * 0.62 && d > m.reach * 0.8 && !m.special) { this.walk(to, this.d.speed * 0.5 * (1 - t / m.wind), dt); this.legs = 0.75 * (1 - t / (m.wind * 0.62)); }
        if (m.special === 'turn' && t >= BACK.until && t - dt < BACK.until) { g.audio.toll(1.6); g.hud.say('HOLD STILL'); g.hud.quip('COLIN'); } if (t < m.hit - (m.track ?? 0.18)) this.turn(m.special === 'turn' && t < BACK.until ? to + Math.PI : to, t < m.wind * 0.7 ? 5.5 : 2.6, dt);
        if (!this.glinted && !m.feint && t > m.hit - RULES.glintLead) { this.glinted = true; const at = this.tip(); g.fx.glint(at, m.red ? '#ff3020' : '#ffffff', (m.red ? 2.2 : 1) * Math.sqrt(this.d.scale)); if (m.red) g.audio.play('zap', 0.3); }
        if (m.special === 'gulp' && t > 0.45 && t < m.hit) g.tank.suck(this, dt); if (m.special === 'leap' || m.special === 'hop' || m.special === 'vault') this.leap(m, t, dt); else if (m.special === 'skip') this.skip(m, t, dt); else if (m.special === 'slip') { if (t < 0.34) this.walk(to + (Math.PI * 0.62) * this.side, 10.5 * (1 - t), dt); } else if (m.special === 'sink') this.sink(m, t, dt); else if (m.special === 'fold') this.fold(m, t, dt); else if (m.step && t > m.hit - 0.26 && t < m.hit + 0.04) this.lunge(m.step, dt, 0.3);
        if (!this.landed && t >= m.hit) { this.landed = true; this.strike(m); }
        else if (m.special === 'dash' && t < m.hit) this.dash(m, t, dt);
        else if (this.landed && t < m.hit + 0.09 && m.reach > 0 && !this.connected) this.reach(m);
        if (t >= m.end - (m.next ? 0.45 : 0)) { if (m.next && !this.chained && !(this.s.k === 'house' && this.g.house.left <= 0) && Math.random() < (m.nextP ?? 1) && (this.d.giant ? 0 : d) < (this.d.moves.find((q) => q.name === m.next)!.reach || 9) + 2.4 && !p.dead) { this.start(this.d.moves.find((q) => q.name === m.next)!); break; } this.chained = true; }
        if (t >= m.end) { this.chained = false; this.fig?.h.stop(0.2); this.set2('chase'); this.cd = (this.d.pause[0] + Math.random() * (this.d.pause[1] - this.d.pause[0])) * (this.phase >= 3 ? 0.6 : this.phase >= 2 ? 0.75 : 1) * (this.s.elite ? 0.7 : 1) * (this.s.k === 'house' ? 0.25 : 1); this.sinkK = 0; } break;
      }
      case 'hurt': if (this.t > (this.d.boss ? 0.95 : 0.42) && (b.grounded || this.t > 2)) { this.fig?.h.stop(0.15); this.set2('chase'); this.cd = this.flinches >= this.d.nerve ? 0 : Math.random() * 0.4; } break;
      case 'broken': if (this.cont) { if (g.coin.counting(this, this.t - dt)) { this.cont = false; this.hp = Math.round(this.maxHp * CONTINUE.back); this.set2('roar'); this.fig?.h.play(ROAR[this.fig.side], 0.2); g.hud.say('PLAYER TWO HAS CONTINUED'); g.audio.play('powerUp', 0.9, 0.7); } break; } if (this.t > (this.blot && !this.d.boss ? 2.2 : 4)) { this.fig?.h.stop(0.2); this.set2('chase'); this.cd = 0.5; } break;
      case 'impaled': if (this.t > 1.9) { this.fig?.h.play(this.set.getup, 0.1); if (this.t > 2.8) { this.fig?.h.stop(0.2); this.set2('chase'); this.cd = 0.6; } } break;
      case 'finish': g.finishing(this, this.t); break;
      case 'dead': if (this.d.giant) break; if (this.t > 1.6) { this.gone += dt * 0.55; if (Math.random() < dt * 40) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * 1.4, b.y + 0.2, b.z + (Math.random() - 0.5) * 1.4).clone(), INK.ink, 0.6, 0.06, 1.6); } this.root.visible = this.gone < 1; this.smoothY = b.y - this.gone * 0.6; break;
    }
    if (this.state !== 'dead' && !this.d.giant && !(this.state === 'attack' && (this.move?.special === 'leap' || this.move?.special === 'hop' || this.move?.special === 'vault') && this.t < this.move.hit)) g.world.fall(b, dt);
    if (this.state !== 'dead') this.smoothY += (b.y - this.smoothY) * Math.min(1, dt * (b.grounded ? 14 : 40));
    if (this.s.k === 'dad' && this.phase >= 2 && this.fig) { const s = this.fig.weapon.group.scale; s.setScalar(s.x + (1.4 - s.x) * Math.min(1, dt * 3)); }
    if (this.alive && this.state !== 'impaled' && this.state !== 'broken' && !this.d.giant) this.apart(dt);
    this.stepT += this.speed * dt; if (this.d.scale > 1.3 && this.stepT > 1.9) { this.stepT = 0; g.audio.thud(Math.min(0.5, 3 / (d + 1))); if (d < 12) g.fx.shake = Math.max(g.fx.shake, 0.06); }
    if (this.s.elite && this.alive && d < 30 && Math.random() < dt * 9) g.fx.mote(V.set(b.x + (Math.random() - 0.5) * b.r * 2.6, b.y + this.d.h * (0.3 + Math.random() * 0.8), b.z + (Math.random() - 0.5) * b.r * 2.6).clone(), INK.orange, 0.7, 0.05, 0.9);
    if (this.phase >= 2 && this.d.lives && this.alive && Math.random() < dt * 34) { const a = Math.random() * 6.28, c = this.s.k === 'poser' ? LENT[0] : this.s.k === 'postmaster' ? LENT[1] : this.s.k === 'thaw' ? LENT[2] : this.phase >= 3 ? LENT[Math.floor(Math.random() * 3)] : INK.red; g.fx.mote(V.set(b.x + Math.cos(a) * b.r * 1.5, b.y + Math.random() * this.d.h, b.z + Math.sin(a) * b.r * 1.5).clone(), c, 0.9, 0.06, 1.1); }
    this.place(); this.draw(dt);
  }
  /** How many times he's forgotten; and whether he's said that you didn't. */ private blanks = 0; private nod = false;
  /** On something that was on the floor. */
  slipped(): void { if (!this.alive) return; const boss = this.d.boss; this.move = null; this.chained = false; this.set2('hurt'); this.fig?.h.play(this.set.hurtB, 0.04, 0.8); this.g.audio.play('whoosh', 0.6, 1.6); this.g.audio.play('bodyFall', 0.8, 1.2); this.g.stop(0.08); this.g.fx.shock(this.b.x, this.b.y, this.b.z, 2.6, INK.mint, 0.3); if (boss) this.addPosture(this.maxPost * 0.36); else this.break(); }
  private wasStill = false; private ruledLine = false; private flinches = 0; private calm = 0; private chained = false; private connected = false;
  private tip(): THREE.Vector3 { if (this.blot && 'mouth' in this.blot) return (this.blot as Beast).mouth.getWorldPosition(new THREE.Vector3()); if (!this.fig) return this.head(); return edgeAt(this.fig.weapon, this.fig.weapon.tip, new THREE.Vector3()); }
  private leap(m: Move, t: number, _dt: number): void {
    const over = m.special === 'vault', t0 = m.special === 'hop' || over ? m.wind : m.wind - 0.1; const p = this.g.player.b, b = this.b;
    if (t < t0) { this.leapFrom.set(b.x, b.y, b.z); const a = Math.atan2(p.x - b.x, p.z - b.z), l = Math.max(0, Math.min(m.special === 'hop' ? m.step! : 13, Math.hypot(p.x - b.x, p.z - b.z) + (over ? this.d.r + 1.7 : m.special === 'hop' ? -0.3 : -1.7))); this.leapTo.set(b.x + Math.sin(a) * l, b.y, b.z + Math.cos(a) * l); return; }
    const k = Math.min(1, (t - t0) / (m.hit - t0)); const nx = this.leapFrom.x + (this.leapTo.x - this.leapFrom.x) * k, nz = this.leapFrom.z + (this.leapTo.z - this.leapFrom.z) * k; const f = this.g.world.floor(nx, nz, this.leapFrom.y); if (f > this.leapFrom.y - 1.2) this.g.world.slide(b, nx - b.x, nz - b.z); b.y = Math.max(this.g.world.floor(b.x, b.z, this.leapFrom.y), this.leapFrom.y - 1) + Math.sin(k * Math.PI) * (m.special === 'hop' ? 1.1 : over ? 2.7 * Math.sqrt(this.d.scale) : 4.2); b.vy = 0; this.smoothY = b.y; if (over && k > 0.35) this.turn(Math.atan2(p.x - b.x, p.z - b.z), 14, _dt);
  }
  /** Leaves out the drawings in the middle: here, and then next to you with it already coming down. */
  private skip(m: Move, t: number, dt: number): void {
    const b = this.b, p = this.g.player.b, a = m.wind * 0.42, z = m.hit - 0.44, was = this.cut; this.cut = t > a && t < z; if (this.cut && !was) { this.g.audio.play('glitch', 0.5, 1.3); this.g.fx.burst(this.head(V), INK.blue, 26, { speed: 3, size: 0.06, floor: b.y }); this.g.fx.shock(b.x, b.y, b.z, 1.4, INK.blue, 0.4); }
    if (was && !this.cut) { const from = this.g.player.yaw + Math.PI + (Math.random() - 0.5) * 2.4; for (const o of [0, 0.9, -0.9, 2, -2, Math.PI]) { const x = p.x + Math.sin(from + o) * 2.1, z2 = p.z + Math.cos(from + o) * 2.1; if (Math.abs(this.g.world.floor(x, z2, p.y + 0.4) - b.y) < 0.6 && this.g.world.ray(p.x, b.y + 1, p.z, x, b.y + 1, z2) >= 1) { b.x = x; b.z = z2; break; } } this.yaw = Math.atan2(p.x - b.x, p.z - b.z); this.g.audio.play('glitch', 0.6, 0.9); this.g.audio.swish(1.3); this.g.fx.burst(this.head(V), INK.blue, 30, { speed: 3, size: 0.06, floor: b.y }); this.g.fx.shock(b.x, b.y, b.z, 1.6, INK.blue, 0.4); } void dt;
  }
  /** Runs down into the floor, across it, and up again next to you. */
  private sink(m: Move, t: number, dt: number): void {
    const b = this.b, p = this.g.player.b, a = m.wind * 0.3; if (t < a) { this.sinkK = t / a; if (t - dt <= 0.001) this.g.audio.play('splash', 0.5, 0.8); } else if (t < m.wind) { this.sinkK = 1; const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), want = Math.max(1.25 * this.d.scale, this.d.r + 1.1); if (Math.abs(d - want) > 0.2) { const v = Math.min(Math.abs(d - want), 13 * dt) * Math.sign(d - want), nx = b.x + (dx / d) * v, nz = b.z + (dz / d) * v; if (this.g.world.floor(nx, nz, b.y) > b.y - 1) this.g.world.slide(b, (dx / d) * v, (dz / d) * v); } this.yaw = Math.atan2(p.x - b.x, p.z - b.z); if ((this.dripT -= dt) < 0) { this.dripT = 0.06; this.g.fx.splat(b.x, b.y, b.z, 0.5 + Math.random() * 0.4 * this.d.scale, this.d.boss && m.red ? (this.s.k === 'doubt' ? INK.ink : INK.red) : INK.blue); } }
    else { if (this.sinkK === 1) { this.g.audio.play('splash', 0.9, 1.1); this.g.fx.burst(this.head(V), m.red ? INK.red : INK.blue, 40, { speed: 4, up: 5, size: 0.08, floor: b.y }); } this.sinkK = Math.max(0, 1 - ((t - m.wind) / (m.hit - m.wind)) * 1.6); }
  }
  private folds = 0;
  /** Folds himself up into something with wings, and is that for a bit. */
  private fold(m: Move, t: number, dt: number): void {
    const b = this.b, g = this.g, n = this.phase >= 2 ? 4 : 3, gap = this.phase >= 2 ? 0.72 : 0.95, was = this.cut, dr = this.s.k === 'dragon', S = dr ? LAIR : SPREAD, t0 = dr ? 0.95 : 0.55; this.cut = t > t0 && t < m.hit - 0.4; if (this.cut !== was) { g.fx.burst(this.head(V), INK.paper, 50, { speed: 5, size: 0.08, floor: b.y }); g.fx.shock(b.x, b.y, b.z, 3, INK.paper, 0.4); g.audio.play('whoosh', 0.9, this.cut ? 1.2 : 0.7); g.audio.play('crush', 0.5, 1.7); if (!this.cut) { g.audio.thud(1); g.fx.shake = Math.max(g.fx.shake, 0.5); } }
    if (this.cut && this.folds < n && t > t0 + 0.07 + this.folds * gap) { const a = this.folds === 0 ? this.yaw : this.leapFrom.y + (Math.PI * (0.55 + Math.random() * 0.35)) * this.side; this.leapFrom.y = a; const e = g.pop.dive(this, a, m.dmg, 0.8); this.leapTo.set(Math.max(S.x - S.w + 2.4, Math.min(S.x + S.w - 2.4, e.x)), b.y, Math.max(S.z - S.d + 2.4, Math.min(S.z + S.d - 2.4, e.z))); this.folds++; }
    if (this.cut && this.folds) { const k = Math.min(1, dt * 2.6); g.world.slide(b, (this.leapTo.x - b.x) * k, (this.leapTo.z - b.z) * k); } if (t > m.hit - 0.4) this.yaw = Math.atan2(g.player.b.x - b.x, g.player.b.z - b.z);
  }
  /** Rules a line through you, then goes down it. */
  private dash(m: Move, t: number, dt: number): void {
    const b = this.b, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), L = 11; if (t < m.wind) this.leapFrom.set(b.x, b.y, b.z); if (!this.ruledLine && t > m.hit - m.track!) { this.ruledLine = true; this.g.fx.line(b.x, b.z, b.x + fx * L, b.z + fz * L, b.y, 0.12, INK.red, m.track! + 0.1); this.g.audio.scratch(); }
    if (t >= m.wind) { const v = (L / (m.hit - m.wind)) * dt; if (this.g.world.floor(b.x + fx * (v + 0.6), b.z + fz * (v + 0.6), b.y) > b.y - 1) this.g.world.slide(b, fx * v, fz * v); }
  }
  private strike(m: Move): void {
    const g = this.g, b = this.b, f = { x: Math.sin(this.yaw), z: Math.cos(this.yaw) }; this.connected = false; g.audio.swish(1 / this.d.scale); if (this.d.scale > 1.3) g.audio.play('whoosh', 0.35, 0.7);
    if (m.reach > 0) this.reach(m);
    const p = g.player.b;
    if (m.special === 'ring' || m.special === 'leap') { const r = m.special === 'ring' ? 2 : 0.8, x = b.x + f.x * r, z = b.z + f.z * r; g.fx.shock(x, b.y, z, 5, INK.red, 0.4); g.fx.shake = Math.max(g.fx.shake, 0.7); g.audio.play('titanCrush', 0.8, 0.8); g.audio.thud(1); g.fx.burst(V.set(x, b.y + 0.2, z), INK.paper, 30, { speed: 7, size: 0.07, up: 4, floor: b.y }); if (!this.connected && Math.hypot(p.x - x, p.z - z) < 4.2 && Math.abs(p.y - b.y) < 1.2) this.deal(m, 0.7); }
    if (m.special === 'nib') this.shoot(m, [0], 15); if (m.special === 'fan') this.shoot(m, [-0.34, -0.17, 0, 0.17, 0.34], 14);
    if (m.special === 'shots') { this.shoot(m, [0], 19); g.after(0.26, () => this.alive && this.state === 'attack' && this.shoot(m, [0], 19)); g.after(0.52, () => this.alive && this.state === 'attack' && this.shoot(m, [0], 19)); }
    if (m.special === 'wave') g.wave(b.x + f.x * 2, b.y, b.z + f.z * 2, this.yaw, m.dmg, this);
    if (m.special === 'dash') g.redLine(this.leapFrom.x, this.leapFrom.z, b.x, b.z, b.y, 0.001, m.dmg, this);
    if (m.special === 'thread') { const at = this.fig!.h.at('handL'); g.audio.swish(1.5); g.shot(at, Math.atan2(p.x - at.x, p.z - at.z), (p.y + 1 - at.y) / Math.max(1, this.dist()), 17, m.dmg, m.post, this, true); }
    if (m.special === 'ruled') { const rule = (a: number, dl: number) => g.after(dl, () => { if (!this.alive) return; const q = g.player.b, ox = Math.cos(a), oz = -Math.sin(a), n = 3; for (let i = -n; i <= n; i++) { const x = q.x + ox * i * 2.5, z = q.z + oz * i * 2.5; g.redLine(x - Math.sin(a) * 9, z - Math.cos(a) * 9, x + Math.sin(a) * 9, z + Math.cos(a) * 9, b.y, 1, m.dmg, this); } }); rule(this.yaw, 0); if (this.phase >= 2) rule(this.yaw + Math.PI / 2, 1.15); }
    if (m.special === 'pose') g.holdStill(m.dmg, this);
    if (m.special === 'frame') { const n = this.phase >= 2 ? 4 : 2; for (let i = 0; i < n; i++) g.after(i * 0.62, () => { if (this.alive) g.frameUp(g.player.b.x, b.y, g.player.b.z, 2.3, 1.05, m.dmg, this); }); }
    if (m.special === 'beam') g.beam(this, m.dmg, this.phase >= 2);
    if (m.special === 'lob') g.lobAt(this.fig!.h.at('handL'), p.x, p.y, p.z, m.dmg * this.bite, this);
    if (m.special === 'moths') for (const o of [-0.9, 0, 0.9]) g.conjure('moth', b.x + Math.sin(this.yaw + o) * 2.6, b.y, b.z + Math.cos(this.yaw + o) * 2.6);
    if (m.special === 'casts') for (const sd of [-1, 1]) { const x = b.x + f.z * sd * 4, z = b.z - f.x * sd * 4; if (g.world.floor(x, z, b.y) > b.y - 1) g.conjure('still', x, b.y, z); }
    if (m.echo && (this.phase >= 2 || m.name !== 'cut')) g.echo(this, m, 0.72, b.x, b.z, this.yaw);
    if (m.special === 'page') { const a = this.yaw + (Math.random() < 0.5 ? 0 : Math.PI / 2); g.turnPage(this, m.dmg, a); if (this.phase >= 2) { g.after(0.95, () => this.alive && g.turnPage(this, m.dmg, a + Math.PI / 2)); g.after(1.9, () => this.alive && g.turnPage(this, m.dmg, a + Math.PI)); } }
    if (m.special === 'reel') { const n = 5, sp = this.d.moves.find((q) => q.name === 'lunge')!, a0 = g.camYaw; for (let i = 0; i < n; i++) g.after(i * 0.42, () => { if (!this.alive) return; const q = g.player.b, a = a0 + [-1.25, 1.1, -0.35, 1.75, -1.8][i] + (Math.random() - 0.5) * 0.3; g.echo(this, sp, 0.85, q.x + Math.sin(a) * 2.5, q.z + Math.cos(a) * 2.5, a + Math.PI); }); }
    if (m.special === 'drink') { this.sips--; const n = Math.round(this.maxHp * 0.13); this.hp = Math.min(this.maxHp, this.hp + n); g.audio.play('powerUp', 0.5, 0.75); g.fx.burst(this.head(V), INK.red, 30, { speed: 2, grav: -1, life: 1, size: 0.06 }); if (this.sips === 0) g.hud.say('HIS WELL IS DRY'); }
    if (m.special === 'call') g.call(this, m.dmg);
    if (m.special === 'teeth') { g.fx.shake = Math.max(g.fx.shake, 0.5); g.audio.thud(1); g.pop.teeth(this, m.dmg, this.yaw); if (this.phase >= 2) for (const [i, o] of [-0.75, 0.75].entries()) g.after(0.42 + i * 0.36, () => this.alive && g.pop.teeth(this, m.dmg, Math.atan2(g.player.b.x - b.x, g.player.b.z - b.z) + o * 0.5)); }
    if (m.special === 'wall') { const sd = p.x > SPREAD.x ? 1 : -1; g.pop.drop(this, m.dmg, sd, true); if (this.phase >= 2) g.pop.drop(this, m.dmg, sd === 1 ? -1 : 1, false); }
    if (m.special === 'cranes') for (const o of [-1, 1]) g.conjure('crane', b.x + f.z * o * 3, b.y, b.z - f.x * o * 3);
    if (m.special === 'stave') { const q = BEAT / fastOf(this); g.tune.stave(this, m.dmg, q * 2); if (this.phase >= 2) g.after(q * 2, () => this.alive && g.tune.stave(this, m.dmg, q * 2, 1)); }
    if (m.special === 'notes') for (const o of [-1, 1]) g.conjure('crotchet', b.x + f.z * o * 3, b.y, b.z - f.x * o * 3);
    if (m.special === 'scorch') { const n = this.phase >= 2 ? [-0.5, 0, 0.5] : [-0.24, 0.24]; for (const o of n) g.edge.trail(b.x, b.y, b.z, this.yaw + o, 2.6, 9, 1.5, 1, 4.6, m.dmg, this, 0.3, 0.07); g.audio.gust(1.2, 0.4); g.audio.play('chargeShot', 0.7, 0.5); }
    if (m.special === 'launch') { const at = this.tip(), go = () => { const q = g.player.b, a = Math.atan2(q.x - b.x, q.z - b.z); g.toys.launch(this, b.x + Math.sin(a), Math.min(at.y, b.y + 1.9), b.z + Math.cos(a), a, 13, m.dmg * this.bite, m.post); }; go(); }
    if (m.special === 'marbles') { g.fx.shake = Math.max(g.fx.shake, 0.4); g.toys.roll(this, m.dmg); if (this.phase >= 2) g.toys.roll(this, m.dmg, 1.5); }
    if (m.special === 'tins') for (const o of [-1, 1]) g.conjure('tin', b.x + f.z * o * 3, b.y, b.z - f.x * o * 3);
    if (m.special === 'slates') for (const o of [-1, 1]) g.conjure('clapper', b.x + f.z * o * 3, b.y, b.z - f.x * o * 3);
    if (m.special === 'splice') g.cuts.mark(this, m.dmg, this.phase >= 2 ? 3 : 2.4);
    if (m.special === 'snip') { const L = 17, go = (a: number, w: number) => g.after(w, () => { if (!this.alive) return; const o = [0.62, 0.36, 0.13], x = b.x, z = b.z; o.forEach((q, i) => g.after(i * 0.32, () => { if (!this.alive) return; for (const s of [-1, 1]) g.redLine(x, z, x + Math.sin(a + s * q) * L, z + Math.cos(a + s * q) * L, b.y, 0.72, m.dmg, this); g.audio.play('crush', 0.25, 1.7 + i * 0.15); })); }); go(this.yaw, 0); if (this.phase >= 2) go(this.yaw + 0.75 * this.side, 1.25); }
    if (m.special === 'tiles') g.coin.board(this, m.dmg, this.phase >= 2 ? 3 : 2);
    if (m.special === 'drop') { const n = this.phase >= 2 ? 6 : 4; for (let i = 0; i < n; i++) g.after(i * 0.85, () => this.alive && this.state !== 'broken' && g.coin.drop(this, m.dmg)); }
    if (m.special === 'swarm') for (const o of [-1, 1]) g.conjure('byte', b.x + f.z * o * 3, b.y, b.z - f.x * o * 3);
    if (m.special === 'sacks') for (const o of [-1, 1]) g.conjure('stamp', b.x + f.z * o * 3, b.y, b.z - f.x * o * 3);
    if (m.special === 'letters') g.mail.letters(this, m.dmg, this.phase >= 2 ? 5 : 3);
    if (m.special === 'shake') g.globe.shake(this, m.dmg, this.phase >= 2 ? 3 : 1);
    if (m.special === 'bubbles') g.tank.blow(this, m, m.dmg * this.bite); if (m.special === 'shoal') g.tank.shoal(this);
    if (m.special === 'pie') { const at = () => this.fig!.h.at('handL'), go = (sp: number[]) => { const q = g.player.b, h = at(), a = Math.atan2(q.x - h.x, q.z - h.z); for (const o of sp) g.shot(h.clone(), a + o, (q.y + 1.2 - h.y) / Math.max(1, Math.hypot(q.x - h.x, q.z - h.z)), 14, m.dmg, m.post, this); g.audio.swish(1.2); }; go([0]); g.after(0.34, () => this.alive && this.state === 'attack' && go([-0.16, 0.16])); if (this.phase >= 2) g.after(0.7, () => this.alive && this.state === 'attack' && go([-0.3, 0, 0.3])); }
    if (m.special === 'noises') { const n = this.phase >= 2 ? 6 : 4; for (let i = 0; i < n; i++) g.after(i * 0.62, () => this.alive && this.state !== 'broken' && g.funnies.drop(this, m.dmg)); }
    if (m.special === 'skins') g.funnies.peel(this, this.phase >= 2 ? 7 : 5); if (m.special === 'laugh') g.funnies.laugh(this, m.dmg);
    if (m.special === 'lava') g.fridge.floorIs(this, m.dmg); if (m.special === 'eyes') g.fridge.eyes(this, m.dmg);
    if (m.special === 'dogs') for (const o of [-1, 1]) g.conjure('pup', b.x + f.z * o * 3, b.y, b.z - f.x * o * 3);
    if (m.special === 'turn') g.holdStill(m.dmg, this); if (m.special === 'sums') g.chalk.ask(this, m.dmg); if (m.special === 'duster') g.chalk.hurl(this, m.dmg);
    if (m.special === 'clouds') g.telly.overcast(this, m.dmg); if (m.special === 'front') g.telly.front(this, m.dmg); if (m.special === 'gale') g.telly.gale(this); if (m.special === 'slaps') g.lights.slaps(this, m.dmg);
    if (m.special === 'gum') g.gum.fling(this, m.dmg); if (m.special === 'mend') g.gum.mend(this); if (m.special === 'vote') g.committee.vote(this, m.dmg); if (m.special === 'pass') g.committee.pass(this); if (m.special === 'coopt') g.committee.coopt(this, 4);
    if (m.special === 'hairball') { const n = this.phase >= 2 ? 7 : 5; g.audio.play('splash', 0.7, 0.4); for (let i = 0; i < n; i++) g.after(i * 0.24, () => { if (!this.alive || this.state === 'broken') return; const q = g.player.b, a = Math.random() * 6.28, r = i % 2 ? 1.6 + Math.random() * 2.4 : 0; g.lobAt(this.tip(), q.x + Math.sin(a) * r, this.s.y, q.z + Math.cos(a) * r, m.dmg, this); }); }
    if (m.special === 'dunces' || m.special === 'bunnies') for (const o of [-1, 1]) g.conjure(m.special === 'dunces' ? 'dunce' : 'bunny', b.x + f.z * o * 3.4, b.y, b.z - f.x * o * 3.4);
    if (m.special === 'dice') g.house.roll(this); if (m.special === 'squares') g.house.squares(this, m.dmg); if (m.special === 'horses') g.onair.horses(this, m.dmg);
    if (m.special === 'nodid') { const n = Math.round(this.maxHp * 0.12); this.hp = Math.min(this.maxHp, this.hp + n); g.audio.play('powerUp', 0.6, 0.8); g.fx.burst(this.head(V), INK.mint, 40, { speed: 2.4, grav: -1, life: 1, size: 0.07 }); }
    if (m.special === 'sing') { g.pulse(b.x, b.y, b.z, 7, 9, m.dmg * this.bite, this); for (const [i, n] of [0, 4, 7].entries()) g.audio.tone(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), 0.9, 0.07, 'triangle', i * 0.04); }
    if (m.special === 'boom') { this.temp = true; this.pop(); }
    if (m.special === 'rings') { const n = (this.phase >= 2 && this.s.k !== 'maestro') || this.s.k === 'phone' ? 4 : 3; g.audio.thud(1); g.audio.play('splash', 0.9, 0.6); g.fx.shake = Math.max(g.fx.shake, 0.5); for (let i = 0; i < n; i++) g.after(this.s.k === 'phone' ? Math.floor(i / 2) * 1.5 + (i % 2) * 0.42 : this.s.k === 'maestro' ? (i * BEAT * 2) / fastOf(this) : i * 0.62, () => { if (!this.alive) return; g.pulse(b.x, b.y, b.z, 8.5, 20, m.dmg, this); if (this.s.k === 'maestro') g.audio.pluck(0.5, -12 + i * 5); if (this.s.k === 'dragon') { g.audio.play('titanCrush', 0.5, 0.8); g.audio.thud(1); } if (this.s.k === 'phone') { g.audio.ring(0.9); this.fig?.h.kick(2); } }); }
    if (m.special === 'pools') { const n = this.phase >= 2 ? 11 : 7; for (let i = 0; i < n; i++) g.after(i * 0.2, () => { if (!this.alive) return; const q = g.player.b, a = Math.random() * 6.28, r = i % 3 === 0 ? 0 : 1.5 + Math.random() * 3.6; g.pool2(q.x + Math.sin(a) * r, b.y, q.z + Math.cos(a) * r, 1.55, 0.85, m.dmg, this); }); }
    if (m.special === 'copies') for (const sd of [-1, 1]) { const x = b.x + f.z * sd * 3.4, z = b.z - f.x * sd * 3.4; if (g.world.floor(x, z, b.y) > b.y - 1) g.conjure('runner', x, b.y, z); }
    if (m.special === 'wipe') { g.wipe(p.x, p.z, 'row'); if (this.phase >= 2) g.after(1.1, () => this.alive && g.wipe(g.player.b.x, g.player.b.z, 'col')); }
    if (m.special === 'blank') g.wipe(p.x, p.z, 'half');
    if (m.special === 'litter') for (let i = 0; i < 3; i++) { const a = this.yaw + (i - 1) * 0.8; const x = b.x + Math.sin(a) * 2.6, z = b.z + Math.cos(a) * 2.6; if (g.world.floor(x, z, b.y) > b.y - 1) g.conjure(this.s.k === 'phone' ? 'ringer' : 'crumb', x, b.y, z); }
    if (m.special === 'strike') g.redLine(b.x + f.x, b.z + f.z, b.x + f.x * 11, b.z + f.z * 11, b.y, 0.35, m.dmg, this);
    if (m.special === 'volley') { const n = 12, ring = (o: number, v: number): void => { if (this.alive && this.state === 'attack') this.shoot(m, Array.from({ length: n }, (_, i) => ((i + o) * Math.PI * 2) / n), v); }; ring(0, 11); g.after(0.6, () => ring(0.5, 11)); if (this.phase >= 3) g.after(1.2, () => ring(0, 14)); }
    if (m.special === 'rays') { const n = 5, fan = (a: number, w: number): void => g.after(w, () => { if (!this.alive || this.state === 'broken') return; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * 0.42; g.redLine(b.x + Math.sin(q), b.z + Math.cos(q), b.x + Math.sin(q) * 15, b.z + Math.cos(q) * 15, b.y, 0.6, m.dmg, this); } }); fan(this.yaw, 0); fan(this.yaw + 0.21, 0.5); }
    if (m.special === 'bolts') { const n = this.phase >= 3 ? 8 : 6; for (let i = 0; i < n; i++) g.after(i * 0.42, () => { if (!this.alive || this.state === 'broken') return; const q = g.player.b, lead = i % 3 === 2 ? 2.4 : 0, x = q.x + Math.sin(g.moveYaw) * lead * g.moveLen, z = q.z + Math.cos(g.moveYaw) * lead * g.moveLen; g.pool2(x, b.y, z, 1.7, 0.8, m.dmg, this); g.after(0.78, () => { if (!this.alive) return; let ax = x + (Math.random() - 0.5) * 3, az = z + (Math.random() - 0.5) * 3, ay = b.y + 9; for (let k = 5; k >= 0; k--) { const f = k / 6, nx = x + (Math.random() - 0.5) * 2 * f, nz = z + (Math.random() - 0.5) * 2 * f, ny = b.y + 9 * f; for (let s = 0; s < 7; s++) g.fx.mote(V.set(ax + ((nx - ax) * s) / 7, ay + ((ny - ay) * s) / 7, az + ((nz - az) * s) / 7).clone(), INK.red, 0.01, 0.11, 0.28); ax = nx; ay = ny; az = nz; } }); }); }
    if (m.special === 'cross') { const c = (dl: number) => g.after(dl, () => { if (!this.alive) return; const { x, z } = g.player.b, a = Math.random() * 1.2; for (const o of [0, Math.PI / 2]) g.redLine(x - Math.sin(a + o) * 9, z - Math.cos(a + o) * 9, x + Math.sin(a + o) * 9, z + Math.cos(a + o) * 9, b.y, 0.95, m.dmg, this); }); c(0); c(0.75); c(1.5); }
  }
  private shoot(m: Move, spread: number[], v: number): void { const p = this.g.player.b, at = this.fig ? this.fig.h.at(this.fig.side === 'R' ? 'handL' : 'handR') : this.head(new THREE.Vector3()).setY(this.b.y + 1.4); const a = Math.atan2(p.x - at.x, p.z - at.z), d = Math.hypot(p.x - at.x, p.z - at.z); this.g.audio.play('chargeShot', 0.3, 1.4); for (const s of spread) this.g.shot(at, a + s, (p.y + 1 - at.y) / Math.max(1, d), v, m.dmg * this.bite, m.post, this); }
  private reach(m: Move): void { const p = this.g.player, dx = p.b.x - this.b.x, dz = p.b.z - this.b.z; if (Math.hypot(dx, dz) - p.b.r > m.reach * (this.s.k === 'dad' && this.phase >= 2 ? 1.18 : 1) || p.b.y - this.b.y > (m.arc >= 80 && !p.b.grounded ? 0.8 * Math.sqrt(this.d.scale) : 1.9) || this.b.y - p.b.y > 1.9) return; if (Math.abs(wrap(Math.atan2(dx, dz) - this.yaw)) > (m.arc * Math.PI) / 180 && Math.hypot(dx, dz) > this.b.r + 0.5) return; this.deal(m, 1); }
  /** Once a swing: if you were out of the way when it got to you, the tail end of it doesn't get another go. */
  private deal(m: Move, k: number): void { if (this.connected) return; this.connected = true; const r = this.g.player.take(m.dmg * k * this.bite * this.g.hardDmg, m.post, this.b, { red: m.red, by: this, big: m.dmg >= 34 }); if (r === 'hit' && m.special === 'gulp') this.g.tank.gulped(); if ((r === 'hit' || r === 'blocked') && m.special === 'it' && !this.g.player.dead) this.g.fridge.tag(); }
  /** They don't stand in each other, or in you. */
  private apart(_dt: number): void { for (const o of this.g.enemies) if (o !== this && o.alive && Math.abs(o.b.y - this.b.y) < 1.5) { const dx = this.b.x - o.b.x, dz = this.b.z - o.b.z, l = Math.hypot(dx, dz), r = this.b.r + o.b.r + 0.15; if (l < r && l > 0.001) this.g.world.slide(this.b, (dx / l) * (r - l) * 0.3, (dz / l) * (r - l) * 0.3); } }
  /** Making an entrance: nothing to do yet but be looked at. */
  stage(dt: number): void { this.t += this.state === 'roar' ? 0 : dt; this.speed = 0; this.draw(dt); }
  entrance(): void { if (this.fig) { this.fig.h.play(ROAR[this.fig.side], 0.3, 0.62); } this.g.audio.play('quake', 0.8, 0.8); }
  private draw(dt: number): void {
    const near = this.dist() < 75; if (this.cut && this.state !== 'attack') this.cut = false; this.root.visible = near && this.gone < 1 && !this.cut; if (!near) return; const f = this.flash * this.flash;
    if (this.blot && 'lid' in this.blot) { const { body, lid, mat, bait } = this.blot, m = this.move, tm = performance.now() / 1000; let o = 0; if (this.state === 'attack' && m) o = this.t < m.wind ? 0.25 + 0.9 * Math.min(1, this.t / m.wind) : this.t < m.hit ? 1.25 : this.t < m.hit + 0.1 ? 0 : 0.2; else if (this.state === 'chase') o = 0.35 + 0.25 * Math.sin(tm * 11); else if (this.state === 'broken' || this.state === 'dead') o = 2.2; else if (this.state === 'hurt') o = 0.9; lid.rotation.x += (-o - lid.rotation.x) * Math.min(1, dt * 22); body.position.y = this.state === 'chase' ? Math.abs(Math.sin(tm * 9)) * 0.16 : 0; bait.visible = this.state === 'idle'; bait.rotation.y = tm * 1.6; bait.position.y = 0.98 + Math.sin(tm * 2) * 0.07; mat.u.uFlash.value.setScalar(f * 0.8); return; }
    if (this.blot && 'pose' in this.blot) { const m = this.move; this.hum += dt; this.blot.pose({ state: this.state, t: this.t, wind: m?.wind ?? 1, hit: m?.hit ?? 1, tm: this.hum + this.s.x, dt, move: m?.name, speed: this.speed, rel: wrap(Math.atan2(this.g.player.b.x - this.b.x, this.g.player.b.z - this.b.z) - this.yaw) } as Pose); for (const q of 'mats' in this.blot ? (this.blot as Beast).mats : [this.blot.mat]) q.u.uFlash.value.setScalar(f * 0.8); return; }
    if (this.fig?.tick && this.s.k === 'editor') { const v = !this.alive ? 0 : this.state === 'attack' && this.move && this.t < this.move.hit ? -7 : 2.2; for (const c of this.fig.tick.children) c.rotation.z += dt * v; } else if (this.fig?.tick) this.fig.tick.rotation.z = Math.sin(this.g.tune.beat * Math.PI) * (this.alive ? 0.62 : 0.1);
    if (this.blot) { const { body, mat } = this.blot; const t = performance.now() / 1000 + this.s.x; let sy = 1 + Math.sin(t * 3) * 0.07; if (this.state === 'attack') { const m = this.move!; sy = this.t < m.wind ? 1 - 0.5 * Math.min(1, this.t / m.wind) : this.t < m.hit ? 1.35 : 0.8 + 0.2 * Math.min(1, (this.t - m.hit) * 3); } if (this.state === 'dead') sy = Math.max(0.05, 1 - this.t * 4); if (this.state === 'broken') sy = 0.45; if (this.state === 'idle') sy = 0.35 + Math.sin(t * 1.5) * 0.03; const c = body.scale.y + (sy - body.scale.y) * Math.min(1, dt * 14); body.scale.set(1 / Math.sqrt(Math.max(0.1, c)), c, 1 / Math.sqrt(Math.max(0.1, c))); mat.u.uFlash.value.setScalar(f * 0.8); return; }
    if (this.s.k === 'king') { const m = this.move, t = this.t, q = this.state === 'attack' && m?.special === 'fold' ? (t < 0.55 ? Math.max(0, t - 0.15) / 0.4 : t > m.hit - 0.4 ? Math.max(0, 1 - (t - m.hit + 0.4) / 0.3) : 1) : 0, S = this.d.scale; this.root.scale.set(S * (1 + q * 0.7), S * (1 - q * 0.86), S * (1 - q * 0.6)); this.root.rotation.y += q * q * 2.4; }
    if (this.s.k === 'doll' && this.state === 'attack' && this.move?.special === 'slip') this.root.rotation.y += Math.sin(Math.min(1, this.t / 0.34) * Math.PI) ** 0.5 * 1.5;
    const h = this.fig!.h; { const p = this.g.player.b, dx = p.x - this.b.x, dz = p.z - this.b.z, d = Math.hypot(dx, dz), on = this.aware && this.alive && this.state !== 'broken' && !this.g.player.dead; h.look(wrap(Math.atan2(dx, dz) - this.yaw), Math.atan2(p.y + 1.5 - this.b.y - this.d.h * 0.92, Math.max(0.8, d)), on ? (this.state === 'attack' ? 0.35 : 0.9) : 0); } if (this.frozen && this.state === 'chase') dt = 0; if (this.s.k === 'p2') { /* as many drawings as they could fit on the chip */ this.hum += dt; if (this.hum < 0.075) dt = 0; else { dt = this.hum; this.hum = 0; } } h.update(dt, { speed: this.speed / this.d.scale, rel: this.rel, run: 4.6, legs: this.legs }); const mats: InkMat[] = h.mats; for (const m of mats) m.u.uFlash.value.set(f * 0.9, f * 0.82, f * 0.7);
    const m = this.move, red = this.state === 'attack' && m?.red && this.t < m.hit + 0.15; const e = this.fig!.weapon.edge; e.userData.e0 ??= e.emissive.clone(); e.userData.i0 ??= e.emissiveIntensity; if (red) { e.emissive.copy(INK.red); e.emissiveIntensity += (3.2 - e.emissiveIntensity) * Math.min(1, dt * 8); } else { e.emissive.copy(this.phase >= 2 ? INK.red : (e.userData.e0 as THREE.Color)); e.emissiveIntensity = this.phase >= 2 ? 1.3 : (e.userData.i0 as number); }
    if (this.fig) sway(this.fig.weapon, dt); if (this.trail) { const live = this.state === 'attack' && m && this.t > m.hit - 0.13 && this.t < m.hit + 0.12 && m.reach > 0; if (live) { const w = this.fig!.weapon; this.trail.mat.uniforms.c.value.set(m.red || (this.phase >= 2 && this.s.k !== 'tween' && this.s.k !== 'king') ? '#ff3a28' : this.trailC); this.trail.add(edgeAt(w, w.base, V), edgeAt(w, w.tip, W)); } this.trail.update(dt); }
    void this.vis;
  }
}
