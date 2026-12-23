// The run of it: the world, who's in it, the camera, lamps, ink, dying and coming back.
import * as THREE from 'three';
import type { Audio } from '../core/audio';
import type { Input } from '../core/input';
import { makeScratch } from '../rig/bodies';
import { Fx } from '../render/fx';
import { INK, inkMat, inkUniforms } from '../render/ink';
import type { Post } from '../render/post';
import { makeSky } from '../render/sky';
import type { Hud } from '../ui/hud';
import { buildCity } from '../world/city';
import { type Box, World } from '../world/collide';
import { areas, fogWall, gate, items, lamps, LEVER, notes, solids, spawns, START, VANISH } from '../world/layout';
import { Enemy } from './enemy';
import { Player } from './player';
import { type Save, writeSave } from './save';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)); const V = new THREE.Vector3(), W = new THREE.Vector3();
interface Shot { m: THREE.Mesh; x: number; y: number; z: number; vx: number; vy: number; vz: number; dmg: number; post: number; from: Enemy | null; t: number; back: boolean }
interface Use { x: number; y: number; z: number; r: number; label: string; go: () => void }
const RED = INK.red;

export class Game {
  readonly world = new World(); readonly fx: Fx; readonly player: Player; enemies: Enemy[] = []; readonly city = buildCity(); lock: Enemy | null = null; boss: Enemy | null = null; inBoss = false; playing = false;
  camYaw = 0; camPitch = 0.22; private camD = 4.6; private readonly camAt = new THREE.Vector3(); private readonly camPos = new THREE.Vector3(); moveYaw = 0; moveLen = 0;
  private readonly shots: Shot[] = []; private readonly waves: { x: number; y: number; z: number; yaw: number; t: number; dmg: number; by: Enemy; m: THREE.Mesh; hit: boolean }[] = []; private readonly lines: { a: [number, number]; b: [number, number]; y: number; t: number; dmg: number; by: Enemy; done: boolean }[] = []; private readonly timers: { t: number; f: () => void }[] = [];
  private hold = 0; private hurtV = 0; private critT = 0; time = 0; readonly stats = { perfect: 0 }; private readonly sky = makeSky(new THREE.Vector3(VANISH.x, VANISH.y, VANISH.z)); private readonly sun = new THREE.DirectionalLight('#ffe9c2', 3.3); private readonly pool: THREE.PointLight[] = []; private readonly heroLight = new THREE.PointLight('#ffb070', 5, 8, 1.7);
  private readonly fogBox: Box; private readonly gateBox: Box; private readonly loot = new Map<string, THREE.Group>(); private readonly noteMeshes: THREE.Group[] = []; private readonly stain = new THREE.Group(); readonly scratch = makeScratch(); private area = ''; private gateK = 0; use: Use | null = null; private stainT = 0; private endT = -1; private dieT = -1; ended = false; private fade = 0; onRest: () => void = () => {}; onEnding: () => void = () => {}; private lockLost = 0;
  constructor(readonly scene: THREE.Scene, readonly cam: THREE.PerspectiveCamera, readonly input: Input, readonly audio: Audio, readonly hud: Hud, readonly post: Post, public save: Save) {
    for (const s of solids) this.world.add(s); this.gateBox = this.world.add(gate); this.fogBox = this.world.add(fogWall); scene.add(this.city.group, this.sky.mesh); this.fx = new Fx(scene); this.player = new Player(this);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const c = this.sun.shadow.camera; c.left = c.bottom = -32; c.right = c.top = 32; c.near = 1; c.far = 130; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05; scene.add(this.sun, this.sun.target, new THREE.HemisphereLight('#b3bbdf', '#5d4c50', 2.5)); for (let i = 0; i < 5; i++) { const l = new THREE.PointLight('#ffc070', 0, 14, 1.6); this.pool.push(l); scene.add(l); } scene.add(this.heroLight);
    for (const it of items) { const g = new THREE.Group(); const col = it.kind === 'ink' ? '#ff9a30' : it.kind === 'shard' ? '#5ef0c8' : '#ffd890'; const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), inkMat({ color: col, emissive: col, glow: 2 })); m.position.y = 0.55; g.add(m); g.position.set(it.x, it.y, it.z); scene.add(g); this.loot.set(it.id, g); }
    for (const n of notes) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.84).rotateX(-Math.PI / 2), inkMat({ color: '#f0e2bd', emissive: '#d8a850', glow: 0.35, pattern: 'page' })); m.position.y = 0.05; m.rotation.y = n.x * 3; g.add(m); g.position.set(n.x, n.y, n.z); scene.add(g); this.noteMeshes.push(g); }
    const st = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 2), inkMat({ color: '#f28c28', emissive: '#ff7a10', glow: 1.6 })); st.position.y = 0.6; this.stain.add(st); scene.add(this.stain); scene.add(this.scratch); this.reset(true);
  }
  get hard(): number { return 1 + this.save.cycle * 0.35; }
  get hardDmg(): number { return 1 + this.save.cycle * 0.25; }
  get fighting(): boolean { return this.enemies.some((e) => e.alive && e.aware && e.state !== 'home' && e.dist() < 26); }
  after(t: number, f: () => void): void { this.timers.push({ t, f }); }
  stop(t: number): void { this.hold = Math.max(this.hold, t); }
  token(e: Enemy): boolean { if (e.d.boss) return true; let n = 0; for (const o of this.enemies) if (o !== e && o.state === 'attack') n++; return n < 2; }
  persist(): void { writeSave(this.save); }

  /** Everything drawn again as it was; him at the last lamp he sat by. */
  reset(place: boolean): void {
    for (const e of this.enemies) e.dispose(); this.enemies = spawns.filter((s) => !(s.id === 'proof' && this.save.proof) && !(s.id === 'first' && this.save.first)).map((s) => new Enemy(this, s));
    for (const s of this.shots) this.scene.remove(s.m); this.shots.length = 0; for (const w of this.waves) this.scene.remove(w.m); this.waves.length = 0; this.lines.length = 0; this.timers.length = 0; this.fx.clear(); this.lock = null; this.boss = null; this.inBoss = false; this.hud.boss(null); this.audio.music(''); this.dieT = -1; this.endT = -1;
    this.gateBox.off = this.save.gate; this.gateK = this.save.gate ? 1 : 0; this.fogBox.off = this.save.first; this.city.fog.visible = !this.save.first; (this.city.portrait.material as THREE.ShaderMaterial).uniforms.done.value = this.save.first ? 1 : 0; for (const [id, g] of this.loot) g.visible = !this.save.items.includes(id);
    if (place) { const l = lamps.find((q) => q.id === this.save.lamp); if (l) this.player.put(l.x, l.y, l.z - 2.1, 0); else this.player.put(START.x, START.y, START.z, START.yaw); this.player.refill(); this.player.free(); this.camYaw = this.player.yaw; this.camPitch = 0.24; this.snapCam(); }
    const s = this.save.stain; this.stain.visible = !!s; if (s) this.stain.position.set(s.x, s.y, s.z); this.fade = Math.min(0.8, this.save.fade * 0.16); this.player.rig.h.setFade(this.fade);
  }

  // --- what happens
  popup(at: THREE.Vector3, n: number, big = false): void { this.hud.popup(at, String(n), big); }
  hurtFx(k: number): void { this.hurtV = Math.min(1, 0.35 + k * 1.4); }
  gain(n: number): void { this.save.ink += n; this.hud.gain(n); }
  killed(e: Enemy): void {
    const n = Math.round(e.d.ink * (1 + this.save.cycle * 0.6)); this.after(0.7, () => { const p = this.player; for (let i = 0; i < 8; i++) this.fx.burst(e.head(), INK.orange, 1, { speed: 2, size: 0.07, grav: -1, life: 1, dir: V.set(p.b.x - e.b.x, 1, p.b.z - e.b.z).clone().multiplyScalar(0.7) }); this.gain(n); }); if (this.lock === e) { this.lock = null; const nx = this.near(); if (nx && this.fighting) this.lock = nx; }
    if (e.s.k === 'proof') { this.save.proof = true; this.audio.music(''); this.boss = null; this.after(1.4, () => { this.hud.boss(null); this.audio.toll(1.5); this.hud.banner('STRUCK OUT', 'gold'); this.save.cells += 2; this.player.cells = this.player.maxCells; this.hud.item('RED CARTRIDGE', 'Two more cells for the Ultra Gun.'); this.persist(); }); }
    if (e.s.k === 'first') { this.audio.music('', 3); this.lock = null; for (const s of this.shots) s.t = 99; this.lines.length = 0; this.stop(0.3); this.fx.shake = 1; }
  }
  bossUp(e: Enemy): void { if (this.boss === e) return; this.boss = e; this.hud.boss(e.d.name, e.d.title); this.audio.music('boss1'); }
  bossGone(e: Enemy): void { if (this.boss === e) { this.boss = null; this.hud.boss(null); this.audio.music(''); } }
  phaseTwo(e: Enemy): void { this.audio.music('boss2', 0.6); this.stop(0.2); this.hud.say('THE RED PEN COMES OUT'); for (const m of e.fig!.h.mats) if (m.name === 'visor' || m.name === 'glow') { m.emissive.set('#ff2010'); m.emissiveIntensity = 2.4; } for (let i = 0; i < 6; i++) this.after(0.6 + i * 0.12, () => { this.fx.splat(e.b.x + (Math.random() - 0.5) * 6, e.b.y, e.b.z + (Math.random() - 0.5) * 6, 0.8 + Math.random(), new THREE.Color('#7a0c06')); this.fx.burst(e.head(), RED, 24, { speed: 6, size: 0.08 }); }); }
  /** Beaten, he isn't destroyed. He's finished: the colour he never got. */
  finishing(e: Enemy, t: number): void {
    const k = Math.min(1, Math.max(0, (t - 1.8) / 3.6)); for (const m of e.fig!.h.mats) if (m.userData.own) { m.userData.pale ??= m.color.clone(); m.color.copy(m.userData.pale as THREE.Color).lerp(m.userData.own as THREE.Color, k); m.emissive.copy(m.userData.glow as THREE.Color).multiplyScalar(k); m.emissiveIntensity = 1; } (this.city.portrait.material as THREE.ShaderMaterial).uniforms.done.value = k;
    if (t > 1.8 && t < 5.6 && Math.random() < 0.6) { const a = Math.random() * 6.28; this.fx.mote(V.set(e.b.x + Math.cos(a) * 1.5, e.b.y + Math.random() * 3, e.b.z + Math.sin(a) * 1.5).clone(), Math.random() < 0.7 ? INK.orange : INK.mint, 0.9, 0.05); }
    if (this.endT < 0) { this.endT = 0; this.after(1.6, () => { this.audio.music('memories', 2); this.hud.boss(null); }); this.after(6, () => { this.audio.toll(1.9); this.hud.banner('DRAFT FINISHED', 'gold'); }); this.save.first = true; this.save.fade = 0; this.persist(); }
    if (t > 8.6 && e.root.visible) { e.root.visible = false; for (let i = 0; i < 160; i++) this.fx.mote(V.set(e.b.x + (Math.random() - 0.5) * 1.8, e.b.y + Math.random() * 3.2, e.b.z + (Math.random() - 0.5) * 1.8).clone(), Math.random() < 0.7 ? INK.orange : INK.paper, 1 + Math.random(), 0.06, 4); this.audio.play('pip_trill', 0.5, 0.6); this.boss = null; this.inBoss = false; this.fogBox.off = true; this.city.fog.visible = false; this.enemies = this.enemies.filter((q) => q !== e); e.dispose(); this.player.refill(); }
  }
  died(): void { this.dieT = 0; this.lock = null; this.save.deaths++; this.save.fade++; const s = this.player.safeAt; this.save.stain = this.save.ink > 0 ? { x: s.x, y: s.y, z: s.z, ink: this.save.ink } : null; if (this.boss?.s.k === 'first') this.save.stain = this.save.ink > 0 ? { x: 0, y: 9, z: 96.2, ink: this.save.ink } : null; this.save.ink = 0; this.persist(); this.audio.music('', 2.5); this.audio.play('die', 0.5, 0.6); this.stop(0.2); this.after(0.9, () => { this.audio.toll(0.9); this.hud.banner('RUBBED OUT', 'red'); }); }
  shot(at: THREE.Vector3, yaw: number, py: number, v: number, dmg: number, post: number, from: Enemy | null): void {
    const mine = !from; const g = mine ? new THREE.SphereGeometry(0.13, 10, 8).scale(0.8, 0.8, 2.6) : new THREE.ConeGeometry(0.075, 0.55, 4).rotateX(Math.PI / 2); const m = new THREE.Mesh(g, inkMat({ color: mine ? '#5ef0c8' : '#a01208', emissive: mine ? '#5ef0c8' : '#ff2a1c', glow: mine ? 3 : 1.6 })); m.position.copy(at); this.scene.add(m); this.shots.push({ m, x: at.x, y: at.y, z: at.z, vx: Math.sin(yaw) * v, vy: py * v, vz: Math.cos(yaw) * v, dmg: from ? dmg * this.hardDmg : dmg, post, from, t: 0, back: false });
  }
  wave(x: number, y: number, z: number, yaw: number, dmg: number, by: Enemy): void { const s = new THREE.Shape(); s.absarc(0, 0, 2.2, 0.35, Math.PI - 0.35, false); s.absarc(0, -0.5, 2.2, Math.PI - 0.5, 0.5, true); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 16).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.35, 0.2), side: THREE.DoubleSide })); m.rotation.y = yaw; m.position.set(x, y + 0.9, z); this.scene.add(m); this.waves.push({ x, y, z, yaw, t: 0, dmg, by, m, hit: false }); this.audio.play('zap', 0.5, 0.6); }
  redLine(ax: number, az: number, bx: number, bz: number, y: number, delay: number, dmg: number, by: Enemy): void { this.fx.line(ax, az, bx, bz, y, 0.14, RED, delay + 0.25); this.lines.push({ a: [ax, az], b: [bx, bz], y, t: delay, dmg, by, done: false }); this.audio.scratch(); }
  /** Who's open for a finishing blow: on their knees, or with their back to you and none the wiser. */
  critTarget(): Enemy | null { const p = this.player.b; let best: Enemy | null = null, bd = 9; for (const e of this.enemies) { if (!e.alive || e.state === 'impaled' || !e.fig) continue; const dx = e.b.x - p.x, dz = e.b.z - p.z, d = Math.hypot(dx, dz); if (d > e.b.r + 1.9 || Math.abs(e.b.y - p.y) > 1) continue; const a = Math.atan2(dx, dz); if (Math.abs(wrap(a - this.player.yaw)) > 1.2) continue; const behind = Math.abs(wrap(a - e.yaw)) < 0.85; if ((e.state === 'broken' && e.t > 0.25) || (behind && !e.aware && !e.d.boss)) if (d < bd) { bd = d; best = e; } } return best; }
  critCam(e: Enemy): void { this.critT = 1.1; this.camYaw = this.player.yaw + (Math.sin(wrap(this.camYaw - this.player.yaw)) >= 0 ? 0.75 : -0.75); void e; }

  // --- locking on
  private score(e: Enemy): number { const p = this.player.b, dx = e.b.x - p.x, dz = e.b.z - p.z, d = Math.hypot(dx, dz); if (!e.alive || d > 24 || Math.abs(e.b.y - p.y) > 7) return 1e9; const a = Math.abs(wrap(Math.atan2(dx, dz) - this.camYaw)); if (a > 1.1 || this.world.ray(this.camPos.x, this.camPos.y, this.camPos.z, e.b.x, e.b.y + e.d.h * 0.8, e.b.z, true) < 1) return 1e9; return d + a * 9; }
  near(): Enemy | null { let b: Enemy | null = null, s = 1e8; for (const e of this.enemies) { const k = this.score(e); if (k < s) { s = k; b = e; } } return b; }
  aimed(): Enemy | null { let b: Enemy | null = null, s = 1e8; const f = this.moveLen > 0.2 ? this.moveYaw : this.player.yaw; for (const e of this.enemies) { if (!e.aware || !e.alive) continue; const p = this.player.b, a = Math.abs(wrap(Math.atan2(e.b.x - p.x, e.b.z - p.z) - f)), d = e.dist(); if (a < 0.7 && d < 20 && d + a * 6 < s) { s = d + a * 6; b = e; } } return b; }
  private relock(dir: number): void { const l = this.lock; if (!l) return; const p = this.player.b, a0 = Math.atan2(l.b.x - p.x, l.b.z - p.z); let b: Enemy | null = null, s = 9; for (const e of this.enemies) { if (e === l || this.score(e) > 1e8) continue; const a = -wrap(Math.atan2(e.b.x - p.x, e.b.z - p.z) - a0) * dir; if (a > 0.03 && a < s) { s = a; b = e; } } if (b) { this.lock = b; this.audio.play('select', 0.25, 1.4); } }
  private camera(dt: number): void {
    const i = this.input, p = this.player; const b = p.b;
    if (this.playing) { if (i.pressed('lock')) { if (this.lock) this.lock = null; else { this.lock = this.near(); if (this.lock) this.audio.play('select', 0.3, 1.2); else { this.camYaw = p.yaw; this.camPitch = 0.2; } } } if (this.lock && i.flick) this.relock(i.flick); }
    if (this.lock) { const l = this.lock; if (!l.alive || l.dist() > 28) this.lock = null; else { this.lockLost = this.world.ray(b.x, b.y + 1.5, b.z, l.b.x, l.b.y + l.d.h * 0.8, l.b.z, true) < 1 ? this.lockLost + dt : 0; if (this.lockLost > 2) this.lock = null; } }
    const l = this.critT > 0 ? null : this.lock; if (l) { const a = Math.atan2(l.b.x - b.x, l.b.z - b.z); this.camYaw += wrap(a - this.camYaw) * Math.min(1, dt * 7); const tp = 0.2 + (l.d.scale > 1.5 ? -0.06 : 0) + Math.max(-0.25, Math.min(0.3, (b.y - l.b.y) * 0.06)); this.camPitch += (tp - this.camPitch) * Math.min(1, dt * 5); }
    else if (this.playing) { this.camYaw -= i.lookX; this.camPitch = Math.max(-0.75, Math.min(1.25, this.camPitch + i.lookY)); if (i.pad && Math.abs(i.lookX) < 0.001 && this.moveLen > 0.5) this.camYaw -= i.moveX * dt * 0.9; }
    this.critT -= dt; const want = this.critT > 0 ? 3 : l && l.d.scale > 1.5 ? 6.2 : l && l.d.scale > 1.25 ? 5.4 : 4.5; this.camD += (want - this.camD) * Math.min(1, dt * 4);
    V.copy(p.chest(V)).y += 0.42; const k = Math.min(1, dt * 14); this.camAt.x += (V.x - this.camAt.x) * k; this.camAt.z += (V.z - this.camAt.z) * k; this.camAt.y += (V.y - this.camAt.y) * Math.min(1, dt * 9); this.aimCam(dt);
  }
  private hitD = 5;
  private aimCam(dt: number): void {
    const cp = Math.cos(this.camPitch), a = this.camAt; const dx = -Math.sin(this.camYaw) * cp, dy = Math.sin(this.camPitch), dz = -Math.cos(this.camYaw) * cp; const D = this.camD + 0.3; let f = 1; for (const [ox, oy] of [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.2], [0, -0.2]]) { const rx = Math.cos(this.camYaw) * ox, rz = -Math.sin(this.camYaw) * ox; f = Math.min(f, this.world.ray(a.x, a.y, a.z, a.x + dx * D + rx, a.y + dy * D + oy, a.z + dz * D + rz, true)); }
    const d = Math.max(0.7, Math.min(this.camD, D * f - 0.3)); this.hitD = d < this.hitD ? d : this.hitD + (d - this.hitD) * Math.min(1, dt * 5); const h = this.hitD; this.camPos.set(a.x + dx * h, a.y + dy * h, a.z + dz * h); this.cam.position.copy(this.camPos); const s = this.fx.shake * this.fx.shake * 0.22 * this.hud.opts.shake; if (s > 0) this.cam.position.add(W.set((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s)); this.cam.lookAt(this.cam.position.x - dx, this.cam.position.y - dy, this.cam.position.z - dz); this.player.rig.h.root.visible = h > 0.95; }
  snapCam(): void { this.camAt.set(this.player.b.x, this.player.b.y + 1.57, this.player.b.z); this.hitD = this.camD = 4.5; this.aimCam(1); }

  /** One frame. */
  frame(dt: number): void {
    this.time += dt; inkUniforms.uTime.value = this.time; const i = this.input; if (this.hold > 0) { this.hold -= dt; dt *= 0.04; }
    this.moveLen = this.playing ? Math.hypot(i.moveX, i.moveY) : 0; if (this.moveLen > 0.05) this.moveYaw = this.camYaw - Math.atan2(i.moveX, i.moveY);
    const p = this.player; let left = dt; while (left > 1e-6) { const s = Math.min(1 / 60, left); left -= s; p.update(s); for (const e of [...this.enemies]) e.update(s); this.things(s); }
    this.camera(dt); this.fx.update(dt); this.dress(dt); if (this.playing) this.interact(); this.hud.update(this, dt);
    const u = this.post.u; this.hurtV = Math.max(0, this.hurtV - dt * 2.4); u.hurt.value = this.hurtV * this.hud.opts.flash; u.low.value = p.dead ? 0 : p.hp / p.maxHp < 0.28 ? 1 : 0; u.grey.value += ((p.dead ? 0.9 : 0) - u.grey.value) * Math.min(1, dt * 2);
    if (this.dieT >= 0) { this.dieT += dt; u.erase.value = Math.max(0, Math.min(1.15, (this.dieT - 2.7) / 1.5)); if (this.dieT > 4.6) { this.reset(true); this.wipeIn = 1; } } else if (this.wipeIn > 0) { this.wipeIn = Math.max(0, this.wipeIn - dt * 0.9); u.erase.value = this.wipeIn * 1.15; }
  }
  private wipeIn = 0;
  private things(dt: number): void {
    for (const t of [...this.timers]) if ((t.t -= dt) <= 0) { const i = this.timers.indexOf(t); if (i >= 0) { this.timers.splice(i, 1); t.f(); } }
    const p = this.player;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; s.t += dt; const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt, nz = s.z + s.vz * dt; let end = s.t > 3; if (this.world.ray(s.x, s.y, s.z, nx, ny, nz) < 1) { end = true; this.fx.burst(V.set(s.x, s.y, s.z), s.from ? RED : INK.mint, 10, { speed: 3, size: 0.03, life: 0.3 }); } s.x = nx; s.y = ny; s.z = nz;
      if (!end && s.from && !s.back) { if (Math.hypot(p.b.x - nx, p.b.z - nz) < 0.55 && ny > p.b.y && ny < p.b.y + 1.9) { const r = p.take(s.dmg, s.post, { x: nx - s.vx, z: nz - s.vz }, { by: s.from, shot: true }); if (r === 'perfect') { s.back = true; const h = s.from.head(V), l = Math.hypot(h.x - nx, h.y - ny, h.z - nz) / 26; s.vx = (h.x - nx) / l; s.vy = (h.y - ny) / l; s.vz = (h.z - nz) / l; s.t = 0; s.dmg = 40; } else if (r !== 'safe') end = true; } }
      else if (!end) for (const e of this.enemies) { if (!e.alive || Math.hypot(e.b.x - nx, e.b.z - nz) > e.b.r + 0.35 || ny < e.b.y || ny > e.b.y + e.d.h + 0.3) continue; end = true; const par = !s.back && e.parryable; this.fx.burst(V.set(nx, ny, nz), INK.mint, par ? 40 : 14, { speed: par ? 8 : 4, size: 0.045, life: 0.4 }); if (par) { this.hud.say('INTERRUPTED'); e.hurt(s.dmg, 0, { x: s.x - s.vx, z: s.z - s.vz }, { shot: true }); e.interrupt(); } else { this.audio.play('hit', 0.5, 1.3); e.hurt(s.dmg, s.back ? 40 : s.post, { x: s.x - s.vx, z: s.z - s.vz }, { shot: !s.back }); } break; }
      s.m.position.set(s.x, s.y, s.z); s.m.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz); if (end) { this.scene.remove(s.m); this.shots.splice(i, 1); }
    }
    for (let i = this.waves.length - 1; i >= 0; i--) { const w = this.waves[i]; w.t += dt; w.x += Math.sin(w.yaw) * 13 * dt; w.z += Math.cos(w.yaw) * 13 * dt; w.m.position.set(w.x, w.y + 0.9, w.z); if (Math.random() < 0.6) this.fx.burst(w.m.position, RED, 1, { speed: 1.5, size: 0.06, life: 0.4 }); const dx = p.b.x - w.x, dz = p.b.z - w.z, f = dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw), sd = Math.abs(dx * Math.cos(w.yaw) - dz * Math.sin(w.yaw)); if (!w.hit && f > 0.8 && f < 2.6 && sd < 1.9 && p.b.y < w.y + 1.6) { if (p.take(w.dmg * this.hardDmg, 24, { x: w.x - Math.sin(w.yaw) * 3, z: w.z - Math.cos(w.yaw) * 3 }, { by: w.by, shot: true }) !== 'safe') w.hit = true; } if (w.t > 1.7) { this.scene.remove(w.m); this.waves.splice(i, 1); } }
    for (let i = this.lines.length - 1; i >= 0; i--) { const l = this.lines[i]; l.t -= dt; if (l.t > 0) continue; this.lines.splice(i, 1); const [ax, az] = l.a, [bx, bz] = l.b, len = Math.hypot(bx - ax, bz - az); this.fx.line(ax, az, bx, bz, l.y, 1.1, RED, 0.4); for (let q = 0; q < len; q += 0.5) this.fx.burst(V.set(ax + ((bx - ax) * q) / len, l.y + 0.1, az + ((bz - az) * q) / len), RED, 3, { speed: 1.5, up: 6, size: 0.09, life: 0.5 }); this.audio.play('explode', 0.4, 1.3); this.fx.shake = Math.max(this.fx.shake, 0.4); const k = Math.max(0, Math.min(1, ((p.b.x - ax) * (bx - ax) + (p.b.z - az) * (bz - az)) / (len * len))); const cx = ax + (bx - ax) * k, cz = az + (bz - az) * k; if (Math.hypot(p.b.x - cx, p.b.z - cz) < 0.95 && p.b.y < l.y + 1.5) p.take(l.dmg * this.hardDmg, 30, { x: cx, z: cz }, { red: true, by: l.by }); }
    if (this.inBoss && !p.dead && this.enemies.every((e) => e.s.k !== 'first')) this.inBoss = false;
  }
  private dress(dt: number): void {
    const p = this.player, c = this.city, t = this.time; this.sky.update(this.cam.position, t); this.sun.target.position.set(p.b.x, p.b.y, p.b.z); this.sun.position.set(p.b.x - 0.62 * 60, p.b.y + 0.74 * 60, p.b.z - 0.22 * 60); this.heroLight.position.set(p.b.x, p.b.y + 2, p.b.z); (c.fog.material as THREE.ShaderMaterial).uniforms.t.value = t;
    if (this.save.gate && this.gateK < 1) { this.gateK = Math.min(1, this.gateK + dt / 2.4); this.fx.shake = Math.max(this.fx.shake, 0.12); } c.gate.position.y = gate.y0 - this.gateK * 5.05;
    const src: { x: number; y: number; z: number; c: string; i: number }[] = []; for (const l of c.lamps) { const on = this.save.lit.includes(l.id), sh = l.id !== 'nave' || (this.save.first && !this.enemies.some((e) => e.s.k === 'first')); l.root.visible = sh; const gl = on ? 2.6 + Math.sin(t * 7) * 0.12 : 0; l.glow.emissiveIntensity += (gl - l.glow.emissiveIntensity) * Math.min(1, dt * 3); if (sh) src.push({ x: l.x + 0.6, y: l.y + 1.8, z: l.z - 0.3, c: '#ffc070', i: on ? 42 : 3 }); if (on && Math.random() < dt * 5) this.fx.mote(V.set(l.x + (Math.random() - 0.5) * 2, l.y + 0.4, l.z + (Math.random() - 0.5) * 2).clone(), INK.orange, 0.5, 0.025); }
    for (const it of items) { const g = this.loot.get(it.id)!; if (!g.visible) continue; g.children[0].rotation.y = t * 1.6; g.children[0].position.y = 0.55 + Math.sin(t * 2 + it.x) * 0.07; src.push({ x: it.x, y: it.y + 0.8, z: it.z, c: it.kind === 'shard' ? '#5ef0c8' : '#ffc070', i: 5 }); }
    if (this.stain.visible) { this.stain.children[0].scale.setScalar(1 + Math.sin(t * 4) * 0.12); src.push({ x: this.stain.position.x, y: this.stain.position.y + 0.8, z: this.stain.position.z, c: '#ff8a20', i: 14 }); if ((this.stainT -= dt) < 0) { this.stainT = 0.1; this.fx.mote(V.copy(this.stain.position).setY(this.stain.position.y + 0.5).clone(), INK.orange, 0.9, 0.04, 1.4); } } src.push({ x: 0, y: 12, z: 97, c: '#ffe8c0', i: this.fogBox.off ? 0 : 24 }); if (this.boss?.phase === 2) src.push({ x: this.boss.b.x, y: this.boss.b.y + 2, z: this.boss.b.z, c: '#ff3018', i: 30 });
    for (const s of this.shots) src.push({ x: s.x, y: s.y, z: s.z, c: s.from ? '#ff3018' : '#5ef0c8', i: 9 }); const d2 = (s: { x: number; z: number }) => (s.x - p.b.x) ** 2 + (s.z - p.b.z) ** 2; src.sort((a, b) => d2(a) - d2(b)); this.pool.forEach((l, i) => { const s = src[i]; if (!s) { l.intensity = 0; return; } l.position.set(s.x, s.y, s.z); l.color.set(s.c); l.intensity = s.i; });
    const sx = 1.7 + Math.sin(t * 0.5) * 0.4, sz = 34.2 + Math.cos(t * 0.4) * 0.4; this.scratch.position.set(sx, 4.6 + Math.sin(t * 1.4) * 0.12, sz); this.scratch.lookAt(p.b.x, p.b.y + 1.4, p.b.z);
    for (const s of c.sheets) { const a = s.geometry.attributes.position, o = s.userData.p0 as Float32Array, h = s.userData.h as number; if (Math.abs(s.position.z - p.b.z) > 40) continue; for (let i = 0; i < a.count; i++) { const k = 0.5 - o[i * 3 + 1] / h; a.setX(i, o[i * 3] + Math.sin(t * 1.3 + o[i * 3 + 1] * 1.4 + s.position.x) * 0.28 * k); } a.needsUpdate = true; }
    if (Math.random() < dt * 9) { const a = Math.random() * 6.28, r = 3 + Math.random() * 12; this.fx.mote(V.set(p.b.x + Math.cos(a) * r, p.b.y + Math.random() * 5, p.b.z + Math.sin(a) * r).clone(), INK.paper, -0.25, 0.022, 5); }
    const ar = areas.find((q) => p.b.x > q.x0 && p.b.x < q.x1 && p.b.z > q.z0 && p.b.z < q.z1); if (this.playing && ar && ar.name !== this.area) { this.area = ar.name; this.hud.area(ar.name); }
  }

  // --- things to do with E
  private interact(): void {
    const p = this.player, s = this.save, u: Use[] = []; if (p.state !== 'free' || p.dead) { this.use = null; return; }
    lamps.forEach((l) => { if (l.id === 'nave' && (!s.first || this.enemies.some((e) => e.s.k === 'first'))) return; const on = s.lit.includes(l.id); u.push({ ...l, r: 2.2, label: on ? 'Rest' : 'Light the lamp', go: () => (on ? this.rest(l.id) : this.light(l.id)) }); });
    for (const it of items) if (!s.items.includes(it.id)) u.push({ ...it, r: 1.6, label: 'Take', go: () => p.act('touch', 0.7, () => this.take(it.id)) }); notes.forEach((n) => u.push({ ...n, r: 1.4, label: 'Read', go: () => this.hud.note(n.text) }));
    if (s.stain) u.push({ ...s.stain, r: 1.8, label: 'Take back your ink', go: () => p.act('touch', 0.6, () => { const st = s.stain; if (!st) return; this.gain(st.ink); s.stain = null; this.stain.visible = false; s.fade = Math.max(0, s.fade - 1); this.fade = Math.min(0.8, s.fade * 0.16); p.rig.h.setFade(this.fade); this.audio.play('powerUp', 0.6, 0.7); this.audio.toll(3); this.fx.burst(p.chest(V), INK.orange, 60, { speed: 3, grav: -1, life: 1.2, size: 0.06 }); this.hud.banner('INK RETRIEVED', 'small'); this.persist(); }) });
    u.push({ x: this.scratch.position.x, y: 3, z: this.scratch.position.z, r: 1.5, label: 'Talk to Scratch', go: () => { this.audio.play('pip_chirp', 0.6, 0.7); this.hud.talk('SCRATCH', this.lines2()); } });
    if (!s.gate) { u.push({ ...LEVER, r: 2, label: 'Raise the gate', go: () => p.act('touch', 1, () => { s.gate = true; this.gateBox.off = true; this.audio.play('door', 0.9, 0.6); this.audio.play('quake', 0.5); this.hud.say('THE WAY BACK IS OPEN'); this.persist(); }) }); u.push({ x: 0, y: 3, z: 45.6, r: 1.8, label: 'Try the gate', go: () => this.hud.note2('Does not open from this side.') }); }
    if (!s.first && !this.inBoss) u.push({ x: 0, y: 9, z: 97.2, r: 2, label: 'Go through the page', go: () => { p.yaw = 0; this.fogBox.off = true; p.act('touch', 1.5, () => { p.put(0, 9, 101, 0); this.fogBox.off = false; this.inBoss = true; }); const step = () => { if (p.state !== 'busy') return; p.b.z += 0.05; this.after(1 / 60, step); }; step(); this.audio.play('whoosh', 0.6, 0.5); } });
    if (s.first) u.push({ x: 0, y: 9, z: 138, r: 3, label: 'Sign the page', go: () => { this.playing = false; p.act('touch', 1.1, () => { this.ended = true; this.onEnding(); }); } });
    this.use = null; let bd = 1e9; for (const q of u) { const d = Math.hypot(q.x - p.b.x, q.z - p.b.z); if (d < q.r && Math.abs(q.y - p.b.y) < 1.6 && d < bd) { bd = d; this.use = q; } } if (this.use && this.input.pressed('use')) { const g = this.use.go; this.use = null; g(); }
  }
  private take(id: string): void { const it = items.find((q) => q.id === id)!; const s = this.save; if (s.items.includes(id)) return; s.items.push(id); this.loot.get(id)!.visible = false; this.audio.play('pickup', 0.6, 0.8); if (it.kind === 'ink') { this.gain(it.n!); this.hud.item('A BOTTLE, HALF FULL', `${it.n} ink.`); } if (it.kind === 'flask') { s.flasks++; this.player.flasks++; this.hud.item('INKWELL', 'One more to drink from. Orange: the good stuff.'); } if (it.kind === 'shard') { s.shards++; this.hud.item('WHETSTONE', 'The Edge Blade is sharper than it was. Every cut does more.'); } if (it.kind === 'cells') { s.cells += 2; this.player.cells += 2; this.hud.item('SPARE CELLS', 'Two more shots in the Ultra Gun.'); } this.persist(); }
  private light(id: string): void { const l = lamps.find((q) => q.id === id)!; this.player.yaw = Math.atan2(l.x - this.player.b.x, l.z - this.player.b.z); this.player.act('touch', 1.1, () => { this.save.lit.push(id); this.save.lamp = id; this.audio.play('checkpoint', 0.7, 0.7); this.audio.toll(2.4); this.hud.banner('LAMP LIT', 'gold'); this.fx.burst(V.set(l.x + 0.5, l.y + 2, l.z), INK.orange, 60, { speed: 3, grav: 1, life: 1.4 }); this.player.refill(); this.persist(); }); }
  private rest(id: string): void { const l = lamps.find((q) => q.id === id)!, p = this.player; this.save.lamp = id; p.yaw = Math.atan2(l.x - p.b.x, l.z - p.b.z); p.act('rest', 0, undefined, 'rest'); this.playing = false; this.audio.play('checkpoint', 0.4, 0.6); this.audio.music('memories', 2); this.after(1.1, () => { this.reset2(); this.onRest(); }); }
  private reset2(): void { const p = this.player, { x, y, z } = p.b, yaw = p.yaw; this.reset(false); this.audio.music('memories'); p.put(x, y, z, yaw); p.refill(); this.persist(); }
  /** Up from the lamp. */
  stand(): void { this.player.act('rise', 1, undefined, 'busy'); this.playing = true; this.audio.music(''); this.persist(); }
  private lines2(): string[] {
    const s = this.save; const first = !s.met; s.met = true; if (s.first) return ['He is finished. I watched the colour go in from here.', 'He was before me, you know. Before everybody. I was drawn in the corner of his page.', 'There is a line at the bottom, for a name. Nobody has ever signed one of us.'];
    if (first) return ['Oh. You have colour in you.', 'I am Scratch. I was going to be somebody called Pip. He got it right the ninth time. I was the first.', 'They will want your ink, all of them. Take theirs back. Bring it to the lamp, and I will draw you a little better.', 'And when they rub you out, and they will, go back for what you spilled. It only waits the once.'];
    if (!s.gate && s.deaths > 2) return ['That is ' + s.deaths + ' times now. You are getting pale.', 'They pull the pen back before they strike. Watch the hand, not the point.', 'If you turn it at the very last moment it costs you nothing. If you shoot them as they swing it costs them everything.']; if (s.proof) return ['The Proofreader is quiet. I keep waiting for somebody to tell me what is wrong with me.', 'Up the steps, through the page. All the lines go there. They always did.', 'He was the First Draft. Be kind. Afterwards, I mean. You will not get the chance during.'];
    if (s.gate) return ['You got the gate up! Now it is not so far to fall.', 'There is one in the square who marks things. Red is his. You cannot hold a sword up to red.']; return ['East, along the ruled street. Then up. Then across. It comes round again, everything here does.', 'Drink by the lamp and it fills. But they all get drawn again as well. That is the bargain.'];
  }
}
