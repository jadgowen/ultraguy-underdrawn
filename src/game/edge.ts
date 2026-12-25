// What goes on at the Edge of the Map: the wind over the Folds, and things that stay on fire. The paper's old, and it goes up.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { GALE, galeAt, inEdge, sheltered } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
interface Fire { x: number; y: number; z: number; r: number; t: number; life: number; wait: number; dmg: number; by: Enemy | null; tick: number; m: THREE.Mesh | null }
export class Edge {
  private fires: Fire[] = []; private blew = false; private readonly geo = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
  constructor(private readonly g: Game) {}
  clear(): void { for (const f of this.fires) this.out(f); this.fires = []; }
  private out(f: Fire): void { if (f.m) { this.g.scene.remove(f.m); (f.m.material as THREE.Material).dispose(); f.m = null; } }
  update(dt: number, clock: number): void { if (inEdge(this.g.player.b)) { this.g.city.chart.update(dt, clock); this.gale(dt, clock); } this.burning(dt); }

  private gale(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b, w = galeAt(clock), on = w.blow > 0; if (b.z < GALE.z0 - 14 || b.z > GALE.z1 + 8) return;
    if (on !== this.blew) { this.blew = on; if (on) { g.audio.play('whoosh', 0.9, 0.45); g.audio.gust(1.7, 0.5); } } if (w.warn > 0 && w.warn - dt / 1.4 <= 0) g.audio.gust(1.3, 0.16, true);
    if (on) for (let i = 0; i < 5; i++) g.fx.burst(V.set(-8 + Math.random() * 13, 3 + Math.random() * 5.5, b.z - 9 + Math.random() * 20), i % 2 ? INK.paper : INK.blue, 1, { speed: 0.4, size: 0.045, life: 0.7, grav: 0, dir: new THREE.Vector3(17, 0, 0) });
    if (!on || b.z < GALE.z0 || b.z > GALE.z1 || p.dead || sheltered(b) || Math.abs(b.x) > 9) return; if (g.wears('cork')) return; g.world.slide(b, GALE.push * w.blow * dt, 0); g.hint('gale', 'WHEN IT BREATHES IN, GET BEHIND A MOUNTAIN');
  }

  // --- things on fire
  /** Lights the paper there, in a bit. By nobody means by you. */
  light(x: number, y: number, z: number, r: number, wait: number, life: number, dmg: number, by: Enemy | null): void { if (Math.abs(this.g.world.floor(x, z, y + 0.4) - y) > 0.5) return; if (this.fires.length > 46) { this.out(this.fires[0]); this.fires.shift(); } this.fires.push({ x, y, z, r, t: 0, life, wait, dmg, by, tick: 0, m: null }); if (by) this.g.fx.disc(x, y, z, r, INK.orange, wait); }
  /** A line of it, going away from here. */
  trail(x: number, y: number, z: number, yaw: number, from: number, n: number, gap: number, r: number, life: number, dmg: number, by: Enemy | null, wait = 0, each = 0.05): void { for (let i = 0; i < n; i++) { const d = from + i * gap; /* it doesn't burn through walls */ if (by && this.g.blocked(x, y + 0.9, z, x + Math.sin(yaw) * d, y + 0.9, z + Math.cos(yaw) * d)) break; this.light(x + Math.sin(yaw) * d, y, z + Math.cos(yaw) * d, r, wait + i * each, life, dmg, by); } }
  private burning(dt: number): void {
    const g = this.g, p = g.player; let hot = false; for (let i = this.fires.length - 1; i >= 0; i--) {
      const f = this.fires[i]; f.t += dt; if (f.t < f.wait) { if (f.by && !f.by.alive) this.fires.splice(i, 1); continue; } const t = f.t - f.wait, k = Math.min(1, t / 0.15, (f.life - t) / 0.7);
      if (!f.m) { f.m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color: f.by ? new THREE.Color(2.4, 0.55, 0.12) : new THREE.Color(0.5, 2.1, 1.5), transparent: true, depthWrite: false, opacity: 0 })); f.m.position.set(f.x, f.y + 0.025 + (i % 7) * 0.003, f.z); g.scene.add(f.m); g.audio.gust(0.35, 0.1); }
      (f.m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, k) * (0.42 + Math.random() * 0.14); f.m.scale.setScalar(Math.max(0.01, f.r * (0.6 + 0.4 * k)));
      if (Math.random() < dt * 26) { const a = Math.random() * 6.28, r = Math.random() * f.r; g.fx.mote(V.set(f.x + Math.sin(a) * r, f.y + 0.1, f.z + Math.cos(a) * r).clone(), Math.random() < 0.3 ? (f.by ? INK.red : INK.mint) : f.by ? INK.orange : INK.mint, 2.6 * Math.max(0.2, k), 0.1, 0.55); }
      if (k > 0.35) { if (f.by) { if (!hot && !p.dead && p.b.y < f.y + 0.7 && p.b.y > f.y - 0.5 && Math.hypot(p.b.x - f.x, p.b.z - f.z) < f.r) { hot = true; this.singe(f, dt); } } else if ((f.tick -= dt) < 0) { f.tick = 0.45; for (const e of [...g.enemies]) if (e.alive && e.aware && Math.abs(e.b.y - f.y) < 1.4 && Math.hypot(e.b.x - f.x, e.b.z - f.z) < f.r + e.b.r) e.hurt(f.dmg, 2, { x: f.x, z: f.z }, { shot: true }); } }
      if (t > f.life || (f.by && !f.by.alive && t < f.life - 0.7 && (f.t += 1))) { if (t > f.life) { this.out(f); this.fires.splice(i, 1); } }
    }
    if (!hot) this.heat = Math.max(0, this.heat - dt);
  }
  private heat = 0;
  /** A toe in it's nothing much. Standing in it is. */
  private singe(f: Fire, dt: number): void { const g = this.g; this.heat += dt; if (this.heat < 0.22) return; this.heat = -0.35; g.player.take(f.dmg * g.hardDmg, 0, { x: f.x + 0.01, z: f.z }, { red: true, soft: true, by: f.by ?? undefined }); g.hint('fire', 'THE PAPER IS ON FIRE. STAND ON SOME THAT IS NOT'); }
  /** For the bot. */
  hotAt(x: number, z: number): boolean { return this.fires.some((f) => f.by && f.t > f.wait - 0.7 && Math.hypot(f.x - x, f.z - z) < f.r + 0.2); }
}
