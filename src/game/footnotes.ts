// The Dagger's: every cut leaves a mark hanging on them, and the heavy one looks them all up at once. And what ditto does.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, inkMat } from '../render/ink';
import type { Enemy } from './enemy';
import type { Game } from './game';

/** How many will hang on anybody; how long they hang there; and what each is worth when it's looked up. */
export const NOTES = { most: 6, life: 9, dmg: 12, post: 5 };
/** Ditto: how long after, and how much of it. */
export const DITTO = { t: 0.42, k: 0.5 };
const ni = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const x = g.toNonIndexed(); x.deleteAttribute('uv'); return x; };
const dagger = mergeGeometries([ni(new THREE.ConeGeometry(0.045, 0.44, 4).rotateX(Math.PI).scale(1, 1, 0.5).translate(0, -0.18, 0)), ni(new THREE.ConeGeometry(0.03, 0.13, 4).rotateZ(Math.PI / 2).translate(0.075, 0.06, 0)), ni(new THREE.ConeGeometry(0.03, 0.13, 4).rotateZ(-Math.PI / 2).translate(-0.075, 0.06, 0)), ni(new THREE.ConeGeometry(0.03, 0.12, 4).translate(0, 0.1, 0))]);
interface Hung { root: THREE.Group; n: number; t: number; a: number }
const V = new THREE.Vector3();
export class Footnotes {
  private readonly on = new Map<Enemy, Hung>(); private readonly mat = inkMat({ color: '#5ef0c8', emissive: '#5ef0c8', glow: 1.3 });
  constructor(private readonly g: Game) {}
  count(e: Enemy): number { return this.on.get(e)?.n ?? 0; }
  clear(): void { for (const h of this.on.values()) this.g.scene.remove(h.root); this.on.clear(); }
  private off(e: Enemy): void { const h = this.on.get(e); if (h) { this.g.scene.remove(h.root); this.on.delete(e); } }
  /** One more. */
  mark(e: Enemy): void {
    if (!e.alive) return; let h = this.on.get(e); if (!h) { h = { root: new THREE.Group(), n: 0, t: 0, a: 0 }; this.g.scene.add(h.root); this.on.set(e, h); } h.t = NOTES.life; if (h.n >= NOTES.most) return;
    h.n++; h.root.add(new THREE.Mesh(dagger, this.mat)); this.place(e, h); this.g.audio.pluck(0.3, h.n * 2); if (h.n === NOTES.most) { this.g.fx.shock(e.b.x, e.b.y, e.b.z, e.b.r + 1.2, INK.mint, 0.3); this.g.hint('notes', 'SIX FOOTNOTES. NOW THE HEAVY ONE'); }
  }
  /** Looks them all up. */
  read(e: Enemy): void {
    const g = this.g, h = this.on.get(e); if (!h) return; const n = h.n, { x, y, z } = e.b, mid = V.copy(h.root.position).clone(); this.off(e);
    for (let i = 0; i < n; i++) g.after(0.05 + i * 0.045, () => { const a = (i / n) * 6.283 + h.a; g.fx.line(x + Math.sin(a) * 2, z + Math.cos(a) * 2, x, z, y, 0.1, INK.mint, 0.25); g.audio.pluck(0.4, 12 - i * 2); });
    g.after(0.1 + n * 0.045, () => { if (!e.alive) return; g.fx.burst(mid, INK.mint, 12 + n * 9, { speed: 3 + n * 0.8, size: 0.07, floor: y }); g.fx.shock(x, y, z, 1 + n * 0.5, INK.mint, 0.35); g.audio.play('punchBlock', 0.8, 0.9); if (n >= NOTES.most) { g.hud.quip('SEE BELOW'); g.stop(0.09); g.fx.shake = Math.max(g.fx.shake, 0.5); } e.hurt(n * NOTES.dmg * g.player.dmgMul, n * NOTES.post * g.player.nerve, g.player.b, { shot: true }); });
  }
  /** The same again, from nobody. */
  ditto(e: Enemy, dmg: number, post: number): void { const g = this.g; g.after(DITTO.t, () => { if (!e.alive) return; const at = e.head(V).clone().setY(e.b.y + Math.min(2, e.d.h * 0.6)); g.fx.glint(at, '#fff4d8', 2.6); for (const s of [-0.35, 0.35]) g.fx.line(e.b.x - 1.4, e.b.z + s, e.b.x + 1.4, e.b.z + s, e.b.y, 0.16, INK.orange, 0.35); g.fx.burst(at, INK.orange, 18, { speed: 4, size: 0.06, floor: e.b.y }); g.audio.swish(0.8); g.audio.play('hit', 0.7, 0.75); g.audio.thud(0.6); e.hurt(dmg * DITTO.k, post * DITTO.k, g.player.b, { shot: true }); }); }
  private place(e: Enemy, h: Hung): void { h.root.position.set(e.b.x, e.b.y + Math.min(2.4, Math.max(0.8, e.d.h * 0.62)), e.b.z); const r = e.b.r + 0.5; h.root.children.forEach((c, i) => { const a = h.a + (i / NOTES.most) * 6.283; c.position.set(Math.sin(a) * r, Math.sin(h.a * 1.7 + i) * 0.08, Math.cos(a) * r); c.rotation.y = a; }); }
  update(dt: number): void { for (const [e, h] of this.on) { h.t -= dt; h.a += dt * 1.5; if (h.t <= 0 || !e.alive || e.cut) this.off(e); else { this.place(e, h); const k = h.t < 1.5 ? 0.6 + 0.4 * Math.abs(Math.sin(h.t * 9)) : 1; for (const c of h.root.children) c.scale.setScalar(k * 1.25); } } }
}
