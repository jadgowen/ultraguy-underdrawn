// What goes on in Dead Letters: parcels, tubes, and a man who sends things back.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { inPost, SLOT, slotAt, slots, type Tube, tubes } from '../world/level';
import { pipe } from '../world/mail';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
/** How long you're in the post. */
export const RIDE = 1.7;
/** Paid: for this long, and this much worse for them. */
export const PAID = { t: 8, k: 1.25 };
export class Mail {
  private hurt = 0; private ride: { q: Tube; c: THREE.CatmullRomCurve3; t: number } | null = null; private cool = 0;
  constructor(private readonly g: Game) {}
  clear(): void { this.ride = null; this.cool = 0.5; }
  get riding(): boolean { return !!this.ride; }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b; this.hurt -= dt; this.cool -= dt; if (!inPost(b)) { this.ride = null; return; } g.city.mail.update(clock);
    if (this.ride) { const r = this.ride; r.t += dt; const k = Math.min(1, r.t / RIDE), e = k * k * (3 - 2 * k), at = r.c.getPointAt(e); Object.assign(b, { x: at.x, y: at.y, z: at.z, vy: 0, grounded: false }); g.fx.mote(p.chest(V).clone(), INK.mint, 0.5, 0.05, 0.5); if (k >= 1 || p.dead) { this.ride = null; this.cool = 0.6; p.put(...r.q.to, r.q.yaw); g.audio.play('whoosh', 0.8, 1.5); g.audio.thud(0.6); g.fx.shock(...r.q.to, 2.4, INK.paper, 0.4); g.fx.burst(p.chest(V), INK.paper, 26, { speed: 4, size: 0.08, up: 2 }); } return; }
    if (this.cool <= 0 && b.grounded && !p.dead && p.state !== 'busy' && p.state !== 'crit' && p.state !== 'rest') for (const q of tubes) if (Math.hypot(b.x - q.at[0], b.z - q.at[2]) < 0.9 && Math.abs(b.y - q.at[1]) < 0.7) { this.ride = { q, c: pipe(q), t: 0 }; g.lock = null; p.act('rise', RIDE + 0.05); g.audio.gust(1.1, 0.7); g.audio.play('whoosh', 0.9, 0.7); g.hint('tube', 'KEEP YOUR ARMS IN'); return; }
    if (this.hurt <= 0 && !p.dead && Math.abs(b.x) < SLOT.w && b.y < 4.8) for (const q of slots) { if (Math.abs(b.z - q.z) > SLOT.half + b.r * 0.4) continue; const x = slotAt(q, clock).x; if (x === null || Math.abs(x - b.x) > 1) continue; this.hurt = 0.7; if (p.take(27 * g.hardDmg, 30, { x: b.x + q.side, z: b.z }, { big: true, shot: true }) !== 'safe') g.hint('slot', 'WAIT FOR IT TO GO PAST'); g.audio.thud(0.8); }
    for (const q of slots) { const k = slotAt(q, clock), j = slotAt(q, clock - dt), d = Math.hypot(b.x, b.z - q.z); if (d > 22) continue; if (k.x !== null && j.x === null) { g.audio.play('whoosh', 0.4 * (1 - d / 22), 0.9); g.audio.thud(0.4 * (1 - d / 22)); } else if (k.warn > 0 && j.warn === 0) g.audio.clang(0.12 * (1 - d / 22), 1.7); }
  }
  // --- him
  /** The second post, the third post, and the one after that: every other gap. */
  letters(by: Enemy, dmg: number, n: number): void { for (let i = 0; i < n; i++) this.g.after(i * 0.62, () => { if (!by.alive || by.state === 'broken') return; const p = this.g.player.b, at = by.head(new THREE.Vector3()).setY(by.b.y + 1.5), a = Math.atan2(p.x - at.x, p.z - at.z), d = Math.hypot(p.x - at.x, p.z - at.z); for (let k = -3; k <= 3; k++) this.g.shot(at, a + (k + (i % 2 ? 0.5 : 0)) * 0.27, (p.y + 1 - at.y) / Math.max(1, d), 12, dmg, 14, by); this.g.audio.play('whoosh', 0.5, 1.4); }); }
  /** That's yours, I believe. */
  back(e: Enemy, dmg: number): void { const g = this.g, p = g.player, a = Math.atan2(p.b.x - e.b.x, p.b.z - e.b.z), at = e.head(new THREE.Vector3()).setY(e.b.y + 1.4); g.audio.clang(1, 0.5); g.audio.thud(0.9); g.stop(0.09); g.fx.shake = Math.max(g.fx.shake, 0.4); g.fx.glint(at, '#ff3020', 2.6); g.fx.shock(e.b.x, e.b.y, e.b.z, 3.4, INK.red, 0.35); g.hud.quip('RETURN TO SENDER'); p.push(a, 9); for (const o of [-0.22, 0, 0.22]) g.shot(at, a + o, 0, 15, dmg, 16, e, false, 'parcel'); }
  /** What the big one does, when you've got it. */
  stamped(e: Enemy): void { const g = this.g; if (!e.alive) return; if (e.paid <= 0) g.hud.quip('PAID'); e.paid = PAID.t; const at = e.head(V).clone(); g.fx.shock(e.b.x, e.b.y, e.b.z, 2.2, INK.red, 0.4); g.fx.splat(e.b.x, e.b.y, e.b.z, 1.1, INK.red); g.fx.burst(at, INK.red, 26, { speed: 3, size: 0.08, floor: e.b.y }); g.audio.thud(1); }
}
