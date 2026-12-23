// What moves about by itself in the Paste-Up, on the Mantelpiece and at Head Office, and doesn't look where it's going.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { bladeAt, blades, DRAWER, drawerAt, drawers, inMantel, inOffice, inPaste, pendAt, pends } from '../world/level';
import type { Game } from './game';

const V = new THREE.Vector3(); export const WORKS = { blade: 34, drawer: 28, pend: 36 };
export class Works {
  private readonly was = new Map<string, boolean>(); private hit = 0;
  constructor(private readonly g: Game) {}
  clear(): void { this.was.clear(); this.hit = 0; }
  /** It's just become true. */
  private rose(k: string, on: boolean): boolean { const w = this.was.get(k); this.was.set(k, on); return on && w === false; }
  private bump(dmg: number, x: number, z: number, yaw: number, v: number): void { if (this.hit > 0) return; const g = this.g, p = g.player; if (p.take(dmg * g.hardDmg, 24, { x, z }, { red: true, big: true }) === 'hit') { this.hit = 0.8; p.push(yaw, v); g.fx.shake = Math.max(g.fx.shake, 0.5); } }
  update(dt: number, clock: number): void {
    const g = this.g, b = g.player.b; this.hit -= dt; const paste = inPaste(b), mantel = inMantel(b), office = inOffice(b); if (paste) g.city.page.update(clock); if (mantel) g.city.shelf.update(clock); if (office) g.city.office.update(clock);
    if (paste) blades.forEach((q, i) => { const s = bladeAt(clock, q.lag), near = Math.abs(b.z - q.z) < 16; if (this.rose('w' + i, s.warn) && near) g.audio.play('zap', 0.12, 0.6); if (this.rose('b' + i, s.live) && near) { g.audio.play('crush', 0.5, 1.6); g.audio.clang(0.4, 1.3); g.fx.shake = Math.max(g.fx.shake, 0.15); for (const e of g.enemies) if (e.alive && !e.d.boss && Math.abs(e.b.z - q.z) < 0.6 + e.b.r && e.b.x > q.x0 && e.b.x < q.x1) { e.hurt(130, 60, { x: e.b.x, z: q.z - 0.1 }, { shot: true }); g.hint('trimmed', 'TRIMMED'); } } if (s.live && Math.abs(b.z - q.z) < 0.5 && b.x > q.x0 - 0.2 && b.x < q.x1 + 0.2 && b.y < 4.3 && b.y > 2.4) this.bump(WORKS.blade, b.x, q.z + (b.z > q.z ? -0.4 : 0.4), b.z > q.z ? 0 : Math.PI, 6); });
    if (mantel) pends.forEach((q, i) => { const s = pendAt(clock, q); if (this.rose('p' + i, s.x > 0) && Math.abs(b.z - q.z) < 14) { g.audio.play('whoosh', 0.3, 0.5); g.audio.tone(i % 2 ? 196 : 165, i % 2 ? 196 : 165, 0.12, 0.05, 'square'); } if (Math.hypot(b.x - s.x, b.z - s.z) < 1.06 && b.y + 1.7 > s.y - 0.7) this.bump(WORKS.pend, s.x, s.z, Math.atan2(b.x - s.x, b.z < q.z ? -0.8 : 0.8), 9); for (const e of g.enemies) if (e.alive && !e.d.boss && Math.hypot(e.b.x - s.x, e.b.z - s.z) < 0.9 + e.b.r && this.rose('pe' + i + e.s.id, true)) e.hurt(110, 60, { x: s.x, z: s.z }, { shot: true }); });
    if (office) drawers.forEach((q, i) => { const s = drawerAt(clock, q.lag), near = Math.abs(b.z - q.z) < 14, tip = q.side * (DRAWER.wall - s.k * DRAWER.len), inX = q.side > 0 ? b.x > tip - 0.3 : b.x < tip + 0.3; if (this.rose('dw' + i, s.warn) && near) g.audio.clang(0.08, 1.9); if (this.rose('d' + i, s.live) && near) { g.audio.thud(0.7); g.audio.clang(0.3, 0.8); for (const e of g.enemies) if (e.alive && !e.d.boss && Math.abs(e.b.z - q.z) < 0.8 + e.b.r && (q.side > 0 ? e.b.x > -0.6 : e.b.x < 0.6)) { e.hurt(110, 60, { x: e.b.x + q.side, z: e.b.z }, { shot: true }); g.hint('filed', 'FILED'); } } if (s.k > 0.2 && Math.abs(b.z - q.z) < 1.05 && inX && b.y < 4.5) { if (s.live) this.bump(WORKS.drawer, b.x + q.side, q.z, -q.side * Math.PI / 2, 9); g.world.slide(b, -q.side * dt * 7, 0); } });
    void V; void INK;
  }
}
