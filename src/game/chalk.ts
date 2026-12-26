// What goes on on the Blackboard: three dusters, mental arithmetic, and a good deal of dust.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { CHALK, chalk, grain, round, words } from '../world/board';
import { DIVIDE, dusterAt, DUSTERS, FRONT, inChalk, SWIPE } from '../world/level';
import { tex } from '../world/paint';
import { LOST } from '../world/lost';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3(), DUST = new THREE.Color('#dfe6dc');
/** What he asks. The first one's right; so was she, usually. */
export const SUMS: [string, string, string, string][] = [['7 × 8', '56', '54', '63'], ['12 × 7', '84', '72', '96'], ['9 × 6', '54', '56', '45'], ['100 − 63', '37', '47', '33'], ['144 ÷ 12', '12', '14', '11'], ['8 × 8', '64', '68', '56'], ['HALF OF 90', '45', '40', '55'], ['17 + 25', '42', '32', '43'], ['3 × 13', '39', '36', '33']];
export const NAMES: [string, string, string, string][] = [['WHAT IS YOUR NAME', LOST, 'ULTRAGUY', 'SIR'], ['AND WHAT IS IT NOW', LOST, `NOT ${LOST}`, 'A HORSE']];
/** Seconds to work it out in; and when he's stopped being nice about it. */
export const ASK = { t: 3.6, two: 3.1, r: 1.75, off: 5.6, gap: 4.7 };
/** Turned round, writing on the board: how much worse everything is for him. */
export const BACK = { until: 2.35, k: 1.3 };
/** Him, when it only just missed. */
export const PUFF = { r: 5.2, t: 2.6 };
interface Spot { x: number; z: number; right: boolean; m: THREE.Group }
interface Cloud { x: number; y: number; z: number; t: number; m: THREE.Group }
export class Lesson {
  private spots: Spot[] = []; private left = 0; private by: Enemy | null = null; private dmg = 0; private q: THREE.Mesh | null = null; private readonly clouds: Cloud[] = []; private bumped = 0; private readonly foes = new Map<Enemy, number>(); private n = 0; private named = 0; private readonly thrown: THREE.Object3D[] = []; private tick = 0; private went = [0, 0, 0];
  constructor(private readonly g: Game) {}
  clear(): void { this.rub(); for (const c of this.clouds) this.g.scene.remove(c.m); this.clouds.length = 0; for (const m of this.thrown) this.g.scene.remove(m); this.thrown.length = 0; this.foes.clear(); this.n = this.named = 0; }
  private rub(): void { for (const s of this.spots) this.g.scene.remove(s.m); this.spots = []; if (this.q) this.g.scene.remove(this.q); this.q = null; this.by = null; this.left = 0; }
  /** Has he got his back to you? */
  away(e: Enemy): boolean { return e.state === 'attack' && e.move?.special === 'turn' && e.t > 0.3 && e.t < BACK.until; }
  /** For the bot: where the right one is, once it's had time to do it on its fingers. */
  get refuge(): { x: number; z: number; left: number } | null { const s = this.spots.find((q) => q.right); return s ? { x: s.x, z: s.z, left: Math.min(1.8, this.left) } : null; }
  private card(t: string, h: number, col: string): THREE.Mesh { const n = t.length + (t.includes(LOST) ? 4 : 0), w = Math.max(200, n * (t.length > 6 ? 126 : 108)), k = tex(w, 220, (c) => { c.clearRect(0, 0, w, 220); words(c, t, w / 2, 116, 168, col, 1.6, true); grain(c, w, 220); }), m = new THREE.Mesh(new THREE.PlaneGeometry((w / 220) * h, h), new THREE.MeshBasicMaterial({ map: k, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.92, 0.92) })); m.renderOrder = 3; return m; }
  ask(by: Enemy, dmg: number): void {
    const g = this.g, b = g.player.b, two = by.phase >= 2; this.rub(); const s = two && this.n % 2 === 1 ? NAMES[this.named++ % NAMES.length] : SUMS[Math.floor(Math.random() * SUMS.length)]; this.n++; this.by = by; this.dmg = dmg; this.left = two ? ASK.two : ASK.t; const f = g.camYaw, sx = Math.sin(f), sz = Math.cos(f), lim = (v: number, m: number, k: number) => Math.max(m - k, Math.min(m + k, v)), cx = lim(b.x + sx * ASK.off, FRONT.x, 11.4 - Math.abs(sz) * ASK.gap), cz = lim(b.z + sz * ASK.off, FRONT.z, 15.6 - Math.abs(sx) * ASK.gap), slot = [-1, 0, 1].sort(() => Math.random() - 0.5); g.hud.quip(s[0] + '?'); g.audio.squawk(0.6); g.hint('sums', 'STAND ON THE ANSWER');
    [1, 2, 3].forEach((i) => { const o = slot[i - 1] * ASK.gap, x = cx - sz * o, z = cz + sx * o, m = new THREE.Group(), ring = new THREE.Mesh(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); chalk(c, round(128, 128, 110), 12, CHALK.yellow, 1); chalk(c, round(128, 128, 96), 5, CHALK.white, 0.8); }), transparent: true, depthWrite: false, color: new THREE.Color(0.92, 0.92, 0.92) })), num = this.card(s[i], s[i].length > 4 || s[i].includes(LOST) ? 1 : 1.7, CHALK.white); ring.position.y = 0.05; num.position.y = 1.9; num.name = 'num'; m.add(ring, num); m.position.set(x, g.world.floor(x, z, FRONT.y + 1), z); g.scene.add(m); this.spots.push({ x, z, right: i === 1, m }); }); this.q = this.card(s[0] + ' =', 1.5, CHALK.yellow); this.q.position.set(cx, FRONT.y + 4.4, cz); g.scene.add(this.q);
  }
  private mark(): void {
    const g = this.g, p = g.player, by = this.by!, on = this.spots.find((s) => Math.hypot(s.x - p.b.x, s.z - p.b.z) < ASK.r), right = this.spots.find((s) => s.right)!; if (on?.right) { g.hud.say('CORRECT'); g.audio.play('pip_trill', 0.7, 0.9); g.fx.shock(right.x, FRONT.y, right.z, 3.4, INK.mint, 0.5); by.addPosture(by.d.post * 0.34); p.charge(0.12); } else { g.hud.say(on ? 'WRONG' : 'SEE ME'); g.audio.play('weakHit', 0.8, 0.6); g.fx.shake = Math.max(g.fx.shake, 0.4); g.fx.shock(p.b.x, p.b.y, p.b.z, 2.4, INK.red, 0.4); p.take(this.dmg * g.hardDmg, 20, { x: by.b.x, z: by.b.z }, { red: true, by }); } this.rub();
  }
  /** It goes past your ear. It's meant to. Then there's the dust. */
  hurl(by: Enemy, dmg: number): void { const g = this.g, n = by.phase >= 2 ? 3 : 1; for (let i = 0; i < n; i++) g.after(i * 0.42, () => { if (!by.alive || by.state === 'broken') return; const at = by.fig!.h.at('handL').clone(), b = g.player.b, x = b.x + (i ? (Math.random() - 0.5) * 5 : 0), z = b.z + (i ? (Math.random() - 0.5) * 5 : 0), y = by.b.y, m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: '#a8743c' })), new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.22).translate(0, -0.15, 0), new THREE.MeshStandardMaterial({ color: '#d8dcd2' }))); g.scene.add(m); this.thrown.push(m); g.audio.swish(0.9); g.pool2(x, y, z, 1.7, 0.95, dmg, by); const t0 = g.time, go = () => { const k = (g.time - t0) / 0.95; if (k >= 1) { g.scene.remove(m); this.puff(x, y, z); return; } m.position.set(at.x + (x - at.x) * k, at.y + (y - at.y) * k + Math.sin(k * Math.PI) * 2.6, at.z + (z - at.z) * k); m.rotation.set(k * 14, k * 5, 0); g.after(1 / 60, go); }; go(); }); }
  private puff(x: number, y: number, z: number): void { const g = this.g, m = new THREE.Group(); for (let i = 0; i < 7; i++) { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + (i % 3) * 0.25, 1), new THREE.MeshBasicMaterial({ color: '#c8d2c8', transparent: true, opacity: 0.15, depthWrite: false })); q.position.set(Math.cos(i * 0.9) * (i ? 1.4 : 0), 0.7 + (i % 3) * 0.35, Math.sin(i * 0.9) * (i ? 1.4 : 0)); m.add(q); } m.position.set(x, y, z); g.scene.add(m); this.clouds.push({ x, y, z, t: 6, m }); g.fx.burst(V.set(x, y + 0.5, z), DUST, 46, { speed: 4, size: 0.1, life: 1, grav: 1 }); g.audio.thud(0.8); g.audio.play('crush', 0.5, 0.8); }
  /** The Board Duster: only just. */
  dust(): void { const g = this.g, b = g.player.b; g.fx.burst(V.set(b.x, b.y + 0.7, b.z), DUST, 70, { speed: 5, size: 0.11, life: 1.1, grav: 1 }); g.fx.shock(b.x, b.y, b.z, PUFF.r, DUST, 0.5); g.audio.play('crush', 0.4, 0.9); for (const e of g.enemies) if (e.alive && Math.abs(e.b.y - b.y) < 2.2 && Math.hypot(e.b.x - b.x, e.b.z - b.z) < PUFF.r + e.b.r) e.stuck = Math.max(e.stuck, PUFF.t); }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b; if (!inChalk(b)) return; g.city.board.update(clock); this.bumped -= dt; for (const [e, t] of this.foes) if (t > 0) this.foes.set(e, t - dt);
    if (b.z > DIVIDE.z0 - 12 && b.z < DIVIDE.z1 + 4) DUSTERS.forEach((d, i) => {
      const q = dusterAt(i, clock); if (q.v) { if (this.went[i] !== q.v) { this.went[i] = q.v; g.audio.gust(0.5, 0.6); g.audio.scratch(); if (Math.abs(b.z - d.z) < 9) g.fx.shake = Math.max(g.fx.shake, 0.14); } if (Math.random() < dt * 60) g.fx.burst(V.set(q.x - q.v * SWIPE.w, DIVIDE.y + 0.3, d.z + (Math.random() - 0.5) * SWIPE.d * 2), DUST, 2, { speed: 1.6, size: 0.1, life: 0.9, grav: 1 }); const hit = (x: number, z: number, r: number) => Math.abs(z - d.z) < SWIPE.d + r * 0.6 && Math.abs(x - q.x) < SWIPE.w + r;
        if (this.bumped <= 0 && !p.dead && hit(b.x, b.z, b.r) && b.y < DIVIDE.y + 1.2) { this.bumped = 0.7; if (p.take(24 * g.hardDmg, 0, { x: q.x - q.v * 4, z: b.z }, { soft: true }) !== 'safe') { p.push(q.v > 0 ? Math.PI / 2 : -Math.PI / 2, 13); g.audio.thud(1); g.hint('duster', 'YOU HAVE BEEN WIPED'); } }
        for (const e of [...g.enemies]) if (e.alive && !(this.foes.get(e)! > 0) && hit(e.b.x, e.b.z, e.b.r)) { this.foes.set(e, 0.8); e.shove(q.v > 0 ? Math.PI / 2 : -Math.PI / 2, 14); e.hurt(46, 26, { x: q.x - q.v * 4, z: e.b.z }, { shot: true }); } } else this.went[i] = 0; });
    if (this.by) { if (!this.by.alive || p.dead) this.rub(); else { this.left -= dt; const f = Math.max(0, this.left); for (const s of this.spots) { const n = s.m.getObjectByName('num')!; n.lookAt(g.cam.position); n.position.y = 1.9 + Math.sin(g.time * 3 + s.x) * 0.06; s.m.children[0].scale.setScalar(1 + (f < 1 ? Math.sin(f * 26) * 0.05 : 0)); } this.q?.lookAt(g.cam.position); if ((this.tick -= dt) < 0) { this.tick = f < 1.2 ? 0.2 : 0.5; g.audio.pluck(0.22, f < 1.2 ? 17 : 10); } if (this.left <= 0) this.mark(); } }
    if (g.boss && this.away(g.boss)) { if (Math.random() < dt * 9) g.audio.scratch(); if (Math.random() < dt * 24) g.fx.burst(g.boss.fig!.h.at('handR'), DUST, 1, { speed: 0.6, size: 0.05, life: 0.8 }); g.hint('turn', 'HE IS WRITING SOMETHING'); }
    for (const c of [...this.clouds]) { c.t -= dt; c.m.rotation.y += dt * 0.3; c.m.scale.setScalar(Math.min(1, (6 - c.t) * 4) * (c.t < 1 ? c.t : 1) + 0.01); if (c.t <= 0) { g.scene.remove(c.m); this.clouds.splice(this.clouds.indexOf(c), 1); continue; } if (Math.hypot(b.x - c.x, b.z - c.z) < 2.3 && Math.abs(b.y - c.y) < 2) { p.stam = Math.max(0, p.stam - 46 * dt); g.hint('dust', 'YOU CANNOT BREATHE IN THAT'); } }
  }
}
