// What goes on in the Pop-Up: scenery getting up, pages shutting, and everything the King of One Sheet can fold himself into.
// And the fan he leaves behind, which does some of the same.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, inkMat } from '../render/ink';
import { makeDragon } from '../rig/beast';
import { makeCrane } from '../rig/paper';
import { claps, inPop, LAIR, SPREAD } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3(), HOLE = 1.95, wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
interface Flat { side: 1 | -1; hx: number; hz: number; t: number; wait: number; dmg: number; by: Enemy; m: THREE.Group; mark: THREE.Group; down: boolean }
interface Spike { m: THREE.Mesh; t: number }
interface Dive { ax: number; az: number; bx: number; bz: number; y: number; t: number; wait: number; dmg: number; by: Enemy; c: Flyer; hit: boolean; cry: boolean }
interface Flyer { root: THREE.Group; pose: ReturnType<typeof makeCrane>['pose']; big?: boolean }
interface Bird { x: number; y: number; z: number; vx: number; vy: number; vz: number; e: Enemy | null; t: number; dmg: number; post: number; m: THREE.Mesh }

export class PopUp {
  private flats: Flat[] = []; private spikes: Spike[] = []; private dives: Dive[] = []; private birds: Bird[] = []; private idle: Flyer[] = [];
  private readonly cone = new THREE.ConeGeometry(0.52, 2.1, 4).toNonIndexed().rotateY(Math.PI / 4).translate(0, 1.05, 0); private readonly paper = inkMat({ color: '#e6dabb', pattern: 'page', emissive: '#c99a2e', glow: 0.12 });
  private readonly cream = inkMat({ color: '#e9dfc4' });
  private readonly bird = (() => { const g = new THREE.BufferGeometry(), v = [0, 0, 0.32, 0.4, 0.12, -0.05, 0, 0, -0.12, 0, 0, 0.32, 0, 0, -0.12, -0.4, 0.12, -0.05, 0, 0, -0.1, 0.03, 0, 0.1, 0, 0.22, -0.4, 0, 0, 0.2, 0.03, 0, 0.1, 0, 0.24, 0.42]; g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })(); private readonly birdMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 2.1, 1.7), side: THREE.DoubleSide });
  constructor(private readonly g: Game) { this.cone.computeVertexNormals(); }
  clear(): void { const s = this.g.scene; for (const q of this.flats) this.fold(q); for (const q of this.spikes) s.remove(q.m); for (const q of this.dives) { s.remove(q.c.root); this.idle.push(q.c); } for (const q of this.birds) s.remove(q.m); this.flats = []; this.spikes = []; this.dives = []; this.birds = []; this.g.city.fold.flat(); }

  private fold(q: Flat): void { this.g.scene.remove(q.m, q.mark); for (const o of [q.m, q.mark]) o.traverse((c) => { if (c instanceof THREE.Mesh) c.geometry.dispose(); }); }
  update(dt: number, clock: number): void {
    const g = this.g, b = g.player.b; if (inPop(b)) this.book(dt, clock); this.falling(dt); this.diving(dt); this.flying(dt);
    for (let i = this.spikes.length - 1; i >= 0; i--) { const q = this.spikes[i]; q.t += dt; q.m.scale.y = q.t < 0.1 ? Math.max(0.01, q.t / 0.1) * 1.12 : q.t < 0.42 ? 1 : Math.max(0.01, 1 - (q.t - 0.42) / 0.25); if (q.t > 0.67) { g.scene.remove(q.m); this.spikes.splice(i, 1); } }
  }
  /** Scenery up, pages shut. */
  private book(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b, r = g.city.fold.update(dt, b, clock); if (r.rose > 0) { g.audio.play('whoosh', 0.3 * r.rose, 1.2); g.audio.scratch(); }
    for (const i of r.shut) {
      const c = claps[i], far = Math.max(0, Math.abs(b.z - c.z) - c.r) + Math.abs(b.y - c.y); if (far < 26) { g.audio.play('crush', 0.8 * (1 - far / 26), 1.5); g.audio.thud(0.9 * (1 - far / 26)); g.fx.shake = Math.max(g.fx.shake, 0.4 * (1 - far / 26)); for (let k = 0; k < 9; k++) g.fx.burst(V.set(c.x0 + Math.random() * (c.x1 - c.x0), c.y + 1.9, c.z), INK.paper, 3, { speed: 2.4, size: 0.05, up: 1 }); }
      const inIt = (o: { x: number; y: number; z: number }) => Math.abs(o.z - c.z) < c.r - 0.15 && o.x > c.x0 && o.x < c.x1 && o.y < c.y + 1.7 && o.y > c.y - 1;
      if (inIt(b) && !p.dead) { const s = b.z < c.z ? -1 : 1; if (p.take(36 * g.hardDmg, 0, { x: b.x, z: b.z - s }, { red: true, big: true }) !== 'safe') g.hint('clap', 'MIND THE FOLD'); } for (const e of [...g.enemies]) if (e.alive && !e.d.boss && inIt(e.b)) e.hurt(84, 60, { x: e.b.x, z: c.z + (e.b.z < c.z ? 0.2 : -0.2) });
    }
  }

  // --- a wall comes down. There's a window in it
  /** Which half it's coming down on, and where the window'll be. */
  drop(by: Enemy, dmg: number, side: 1 | -1, near: boolean, wait = 2.3): void {
    const g = this.g, b = g.player.b, S = SPREAD, cl = (v: number, l: number, h: number) => Math.max(l, Math.min(h, v)); let hx = side * (4 + Math.random() * 9), hz = S.z + (Math.random() - 0.5) * 22;
    if (near) { const a = Math.random() * 6.28, r = 3.2 + Math.random() * 2.6; hx = b.x + Math.sin(a) * r; hz = b.z + Math.cos(a) * r; } hx = side * cl(hx * side, 2.7, S.w - 3); hz = cl(hz, S.z - S.d + 3, S.z + S.d - 3);
    const v = S.w - hx * side, u = hz - S.z, sq = (r: number, x: number, y: number): THREE.Path => new THREE.Path([[x - r, y - r], [x - r, y + r], [x + r, y + r], [x + r, y - r]].map(([p, q]) => new THREE.Vector2(p, q)));
    const m = new THREE.Group(), out = (o: number, bat: boolean): THREE.Shape => { const D = S.d + o, H = S.w - 0.1 + o, l: [number, number][] = [[-D, 0], [-D, H]]; if (bat) for (let i = 0; i < 6; i++) { const x = -D + 3 + i * 5.4; l.push([x, H], [x, H - 1.1], [x + 2.4, H - 1.1], [x + 2.4, H]); } l.push([D, H], [D, 0]); const s = new THREE.Shape(l.map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(sq(HOLE, u, v)); return s; };
    const face = new THREE.Mesh(new THREE.ExtrudeGeometry(out(0, true), { depth: 0.14, bevelEnabled: false }).rotateY(-Math.PI / 2), inkMat({ color: '#b98f86', pattern: 'page', side: THREE.DoubleSide })); face.castShadow = true; m.add(face); const mint = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.6, 2) }), bar = (w: number, h: number, x: number, y: number) => { const q = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, w).translate(-0.07, y, x), mint); m.add(q); }; for (const k of [-1, 1]) { bar(HOLE * 2 + 0.3, 0.16, u, v + k * (HOLE + 0.05)); bar(0.16, HOLE * 2, u + k * (HOLE + 0.05), v); }
    const lines: THREE.BufferGeometry[] = []; for (let y = 1.5; y < 16; y += 1.6) for (let x = -15.5; x < 16; x += 3.1) if (Math.abs(x - u) > 3.8 || Math.abs(y - v) > 2.8) lines.push(new THREE.BoxGeometry(0.2, 0.09, 1.5).translate(-0.07, y, x + (Math.round(y / 1.6) % 2) * 1.5)); m.add(new THREE.Mesh(mergeGeometries(lines), this.cream));
    m.position.set(S.x + side * (S.w - 0.05), S.y + 0.04, S.z); m.rotation.z = -side * 1.5; g.scene.add(m);
    // on the floor: where it'll land, and where it won't
    const mark = new THREE.Group(), fs = new THREE.Shape([[0, -S.d], [S.w, -S.d], [S.w, S.d], [0, S.d]].map(([x, z]) => new THREE.Vector2(x * side, z))); fs.holes.push(sq(HOLE, hx - S.x, hz - S.z)); mark.add(new THREE.Mesh(new THREE.ShapeGeometry(fs).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.16, 0.1), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }))); for (const k of [-1, 1]) mark.add(new THREE.Mesh(new THREE.BoxGeometry(HOLE * 2 + 0.16, 0.05, 0.16).translate(hx - S.x, 0, hz - S.z + k * HOLE), mint), new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, HOLE * 2).translate(hx - S.x + k * HOLE, 0, hz - S.z), mint)); mark.position.set(S.x, S.y + 0.03, S.z); g.scene.add(mark);
    this.flats.push({ side, hx, hz, t: 0, wait, dmg, by, m, mark, down: false }); g.audio.play('whoosh', 0.7, 0.5); g.audio.scratch(); g.hint('window', 'STAND WHERE THE WINDOW WILL BE');
  }
  private falling(dt: number): void {
    const g = this.g, p = g.player; for (let i = this.flats.length - 1; i >= 0; i--) {
      const q = this.flats[i], F = 0.5, t = (q.t += dt), red = (q.mark.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial; if (!q.down && !q.by.alive) { this.fold(q); this.flats.splice(i, 1); continue; }
      if (t < q.wait) { const up = Math.min(1, t / 0.45), f = Math.max(0, (t - q.wait + F) / F); q.m.rotation.z = q.side * (f > 0 ? 0.05 + (Math.PI / 2 - 0.05) * f ** 2.2 : -1.5 * (1 - up) ** 2 + (t > 0.7 ? Math.sin(t * 31) * 0.008 + 0.05 * Math.min(1, (t - 0.7) / 0.8) : 0)); red.opacity = 0.16 + 0.12 * Math.sin(t * (8 + t * 5)); if (Math.random() < 0.8) g.fx.mote(V.set(q.hx + (Math.random() - 0.5) * 3.4, SPREAD.y, q.hz + (Math.random() - 0.5) * 3.4).clone(), INK.mint, 1.9, 0.055, 0.9); continue; }
      if (!q.down) {
        q.down = true; q.m.rotation.z = (q.side * Math.PI) / 2; q.mark.visible = false; g.audio.play('titanCrush', 1, 0.7); g.audio.play('crush', 0.8, 0.8); g.audio.thud(1); g.fx.shake = Math.max(g.fx.shake, 0.9); for (let k = 0; k < 26; k++) g.fx.burst(V.set(SPREAD.x + q.side * Math.random() * SPREAD.w, SPREAD.y + 0.2, SPREAD.z + (Math.random() - 0.5) * SPREAD.d * 2), INK.paper, 4, { speed: 3, up: 3, size: 0.06 });
        const b = p.b, win = Math.abs(b.x - q.hx) < HOLE + 0.05 && Math.abs(b.z - q.hz) < HOLE + 0.05; if ((b.x - SPREAD.x) * q.side > -0.2 && Math.abs(b.x - SPREAD.x) < SPREAD.w && Math.abs(b.z - SPREAD.z) < SPREAD.d + 0.5 && b.y > SPREAD.y - 1) { if (win) { g.hud.say('THROUGH THE WINDOW'); g.fx.shock(q.hx, SPREAD.y, q.hz, 3, INK.mint, 0.5); p.charge(0.12); q.by.addPosture(q.by.d.post * 0.12); } else p.take(q.dmg * g.hardDmg, 40, { x: b.x + q.side, z: b.z + 0.1 }, { red: true, by: q.by, big: true }); }
      }
      const s = Math.max(0, (t - q.wait - 0.7) / 0.6); q.m.position.y = SPREAD.y + 0.04 - s * 0.4; if (s >= 1) { this.fold(q); this.flats.splice(i, 1); }
    }
  }
  /** For the bot, and anybody else who'd like to know: where to stand, and how long there is. */
  get refuge(): { x: number; z: number; left: number } | null { const b = this.g.player.b, q = this.flats.find((f) => !f.down && ((b.x - SPREAD.x) * f.side > -0.6)); return q ? { x: q.hx, z: q.hz, left: q.wait - q.t } : null; }

  // --- a row of paper teeth, and another behind it
  teeth(by: Enemy, dmg: number, yaw: number, n = 7): void {
    const g = this.g, { x, y, z } = by.b, r0 = by.d.r + 1.2; let hit = false; for (let i = 0; i < n; i++) g.after(i * 0.115, () => {
      if (!by.alive) return; const r = r0 + i * 1.75, k = 2 + i, w = 0.95 / r, p = g.player; let on = false; for (let j = 0; j < k; j++) { const a = yaw + (j - (k - 1) / 2) * w, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (Math.abs(g.world.floor(px, pz, y + 0.4) - y) > 0.5) continue; const m = new THREE.Mesh(this.cone, this.paper); m.castShadow = true; m.position.set(px, y, pz); m.rotation.y = a; m.scale.setScalar(0.8 + Math.random() * 0.4); g.scene.add(m); this.spikes.push({ m, t: 0 }); if (Math.hypot(p.b.x - px, p.b.z - pz) < 0.95 && p.b.y < y + 1.15) on = true; }
      g.audio.play('punchBlock', 0.3, 1.2 + i * 0.09); if (i % 2 === 0) g.audio.scratch(); if (on && !hit && p.take(dmg * g.hardDmg, 26, { x, z }, { by, shot: true }) !== 'safe') hit = true;
    });
  }

  // --- and up he goes
  dive(by: Enemy, yaw: number, dmg: number, wait: number): { x: number; z: number } {
    const g = this.g, big = by.s.k === 'dragon', S = big ? LAIR : SPREAD, b = g.player.b, fx = Math.sin(yaw), fz = Math.cos(yaw), far = (s: number): number => { let l = 0; while (l < 24 && Math.abs(b.x + fx * s * (l + 1) - S.x) < S.w - 1.5 && Math.abs(b.z + fz * s * (l + 1) - S.z) < S.d - 1.5) l++; return Math.max(3, Math.min(13, l)) * s; }, l0 = far(-1), l1 = far(1); const ax = b.x + fx * l0, az = b.z + fz * l0, bx = b.x + fx * l1, bz = b.z + fz * l1, y = by.b.y;
    for (const o of big ? [-2.1, 0, 2.1] : [-1.45, 0, 1.45]) g.fx.line(ax + fz * o, az - fx * o, bx + fz * o, bz - fx * o, y, o ? 0.07 : 0.16, INK.red, wait + 0.3); g.audio.scratch();
    const at = this.idle.findIndex((q) => !!q.big === big), c: Flyer = at >= 0 ? this.idle.splice(at, 1)[0] : big ? { ...makeDragon(), big } : makeCrane(true); c.root.scale.setScalar(big ? 1 : 2.5); g.scene.add(c.root); this.dives.push({ ax, az, bx, bz, y, t: 0, wait, dmg, by, c, hit: false, cry: false }); return { x: bx, z: bz };
  }
  private diving(dt: number): void {
    const g = this.g, p = g.player, D = 0.36; for (let i = this.dives.length - 1; i >= 0; i--) {
      const q = this.dives[i], t = (q.t += dt), yaw = Math.atan2(q.bx - q.ax, q.bz - q.az), k = (t - q.wait) / D, r = q.c.root; r.rotation.set(0, yaw, 0); const s = Math.max(0, 1 - t / q.wait), up = Math.max(0, k - 1); const f = Math.max(0, k), x = q.ax + (q.bx - q.ax) * f, z = q.az + (q.bz - q.az) * f;
      r.position.set(x - Math.sin(yaw) * s * 9, q.y + s ** 1.4 * 11 + up ** 1.5 * 7 - (q.c.big ? 0.75 : 2.3), z - Math.cos(yaw) * s * 9); q.c.pose({ state: k > 0 && k < 1 ? 'dive' : 'chase', t, wind: 1, hit: 1, tm: t * 1.2, dt }); r.rotation.x = s > 0 ? 0.55 : k > 1 ? -0.5 : 0;
      if (!q.cry && t > q.wait - 0.34) { q.cry = true; if (q.c.big) g.audio.play('quake', 0.6, 1.4); else g.audio.play('pip_trill', 0.5, 0.45); g.audio.play('whoosh', 0.8, 0.6); g.fx.glint(V.copy(r.position).setY(r.position.y + 2).clone(), '#ff3020', 2.6); }
      if (k > 0 && k < 1.05) { for (let j = 0; j < 2; j++) g.fx.burst(V.set(x + (Math.random() - 0.5) * 2, q.y + 0.4, z + (Math.random() - 0.5) * 2), j ? INK.paper : INK.red, 2, { speed: 2, up: 1.6, size: 0.06, life: 0.4 }); if (!q.hit && p.b.y < q.y + 2.1) { const L = Math.hypot(q.bx - q.ax, q.bz - q.az), u = (p.b.x - q.ax) * Math.sin(yaw) + (p.b.z - q.az) * Math.cos(yaw), w = Math.abs((p.b.x - q.ax) * Math.cos(yaw) - (p.b.z - q.az) * Math.sin(yaw)); if (w < (q.c.big ? 2.2 : 1.6) && Math.abs(u - f * L) < 1.5 && p.take(q.dmg * g.hardDmg, 30, { x: p.b.x - Math.sin(yaw), z: p.b.z - Math.cos(yaw) }, { red: true, by: q.by, big: true }) !== 'safe') q.hit = true; } }
      if (k > 2.6 || (!q.by.alive && t < q.wait)) { g.scene.remove(r); this.idle.push(q.c); this.dives.splice(i, 1); }
    }
  }
  get stooping(): boolean { const b = this.g.player.b; return this.dives.some((q) => { const l = q.wait + ((Math.hypot(b.x - q.ax, b.z - q.az) / Math.max(1, Math.hypot(q.bx - q.ax, q.bz - q.az))) * 0.36) - q.t; return l > 0 && l < 0.2; }); }

  // --- his, now
  /** A thousand of them. (Fourteen.) */
  flock(n: number, dmg: number, post: number): void {
    const g = this.g, p = g.player, to = g.enemies.filter((e) => e.alive && e.aware && e.dist() < 17).sort((a, b) => a.dist() - b.dist()).slice(0, 4); for (let i = 0; i < n; i++) g.after(i * 0.035, () => { const a = p.yaw + (i / n - 0.5) * 4.6, m = new THREE.Mesh(this.bird, this.birdMat); m.scale.setScalar(1.15); g.scene.add(m); this.birds.push({ x: p.b.x + Math.sin(a) * 0.7, y: p.b.y + 1.2, z: p.b.z + Math.cos(a) * 0.7, vx: Math.sin(a) * 9, vy: 3 + Math.random() * 3.5, vz: Math.cos(a) * 9, e: to[i % Math.max(1, to.length)] ?? null, t: 0, dmg, post, m }); if (i % 4 === 0) g.audio.play('pip_chirp', 0.25, 1.1 + Math.random() * 0.5); });
  }
  private flying(dt: number): void {
    const g = this.g; for (let i = this.birds.length - 1; i >= 0; i--) {
      const q = this.birds[i]; q.t += dt; let end = q.t > 2.8; if (q.e && !q.e.alive) q.e = g.enemies.filter((e) => e.alive && e.aware && Math.hypot(e.b.x - q.x, e.b.z - q.z) < 12)[0] ?? null;
      if (q.e && q.t > 0.22) { const e = q.e, h = e.b.y + e.d.h * 0.55, dx = e.b.x - q.x, dy = h - q.y, dz = e.b.z - q.z, l = Math.hypot(dx, dy, dz) || 1, a = Math.min(1, dt * (5 + q.t * 8)); q.vx += ((dx / l) * 17 - q.vx) * a; q.vy += ((dy / l) * 17 - q.vy) * a; q.vz += ((dz / l) * 17 - q.vz) * a; if (Math.hypot(dx, dz) < e.b.r + 0.45 && Math.abs(dy) < e.d.h * 0.6) { e.hurt(q.dmg, q.post, { x: q.x - q.vx, z: q.z - q.vz }, { shot: true }); g.audio.play('hit', 0.3, 1.5); g.fx.burst(V.set(q.x, q.y, q.z), INK.mint, 8, { speed: 3, size: 0.04 }); end = true; } } else { q.vy += (0.6 - q.vy) * dt * 3; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.m.position.set(q.x, q.y, q.z); q.m.rotation.y = Math.atan2(q.vx, q.vz); q.m.scale.x = 1.15 * (0.45 + 0.75 * Math.abs(Math.sin(q.t * 21 + i))); if (Math.random() < 0.35) g.fx.mote(V.set(q.x, q.y, q.z).clone(), INK.mint, 0, 0.025, 0.4); if (end) { g.scene.remove(q.m); this.birds.splice(i, 1); }
    }
  }
  /** Everything that was coming, going; and everybody small, with it. */
  gust(x: number, y: number, z: number, yaw: number, k: number, dmg: number): void {
    const g = this.g, R = 5 + k * 3, on = (px: number, pz: number, r: number): boolean => { const dx = px - x, dz = pz - z; return Math.hypot(dx, dz) < r && Math.abs(wrap(Math.atan2(dx, dz) - yaw)) < 1; }; g.audio.play('whoosh', 0.8, 0.7); g.audio.swish(0.5);
    for (let i = 0; i < 26; i++) { const a = yaw + (Math.random() - 0.5) * 1.6, r = 0.8 + Math.random() * 1.6; g.fx.burst(V.set(x + Math.sin(a) * r, y + 0.3 + Math.random() * 1.4, z + Math.cos(a) * r), i % 3 ? INK.paper : INK.mint, 1, { speed: 1, size: 0.05, life: 0.55, grav: 1, dir: new THREE.Vector3(Math.sin(a) * R * 2.2, 0.8, Math.cos(a) * R * 2.2) }); }
    if (g.sendBack((sx, sz) => on(sx, sz, R + 2)) > 0) { g.audio.clang(0.6, 1.5); g.hint('gust', 'RETURN TO SENDER'); }
    for (const e of [...g.enemies]) if (e.alive && Math.abs(e.b.y - y) < 2 && on(e.b.x, e.b.z, R + e.b.r)) { if (e.d.boss) e.addPosture(8 + k * 10); else e.hurt(dmg, 14, { x, z }, { lift: e.d.scale < 1.4 ? 3 + k * 3 : undefined }); if (!e.d.boss) e.shove(yaw, 7 + k * 6); }
  }
}
