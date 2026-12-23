// What goes on in the Cutting Room: tape that goes on somewhere else, blades that come down, and a man who'd like that again.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { inCuts, joinAt, joiners, JOIN, splices } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3();
/** How far back TAKE TWO goes. */
export const AGAIN = 3;
/** The big cut: so long till you're put back, and so long after that till it lands. */
export const PUT = { back: 1.5, then: 0.72 };
export class Cuts {
  private been: { x: number; y: number; z: number; t: number }[] = []; private now = 0; private cool = 0; private hurt = 0; private white = 0; /** Cuts landed since you were last hurt. */ private run = 0; /** Had your second go, since you last sat down. */ used = false; private marks: { x: number; y: number; z: number; t: number; by: Enemy; dmg: number; r: number }[] = [];
  constructor(private readonly g: Game) {}
  clear(): void { this.marks = []; this.been = []; this.white = 0; this.run = 0; }
  /** You're somewhere else now. Where you were doesn't count. */
  forget(): void { this.been.length = 0; }
  update(dt: number, clock: number): void {
    const g = this.g, p = g.player, b = p.b; this.now += dt; this.cool -= dt; this.hurt -= dt; if (this.white > 0) { this.white = Math.max(0, this.white - dt * 5); g.post.u.white.value = this.white; }
    if (b.grounded && !p.dead && (!this.been.length || this.now - this.been[this.been.length - 1].t > 0.25)) { const f = [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].every(([x, z]) => g.world.floor(b.x + x, b.z + z, b.y) > b.y - 0.8); if (f) { this.been.push({ x: b.x, y: b.y, z: b.z, t: this.now }); if (this.been.length > 40) this.been.shift(); } }
    if (inCuts(b)) { for (const i of g.city.film.update(clock)) { const j = joiners[i], d = Math.abs(b.z - j.z); if (d < 26) { g.audio.play('crush', 0.5 * (1 - d / 26), 1.5); g.audio.clang(0.5 * (1 - d / 26), 0.8); if (d < 8) g.fx.shake = Math.max(g.fx.shake, 0.18); } } this.tape(); this.under(clock); }
    this.marking(dt);
  }
  /** There wasn't anything in between. */
  private jump(x: number, y: number, z: number, yaw: number): void { const g = this.g, p = g.player, from = p.chest(new THREE.Vector3()); p.put(x, y, z, yaw); g.fx.burst(from, INK.paper, 24, { speed: 3, size: 0.06 }); g.fx.shock(x, y, z, 1.8, INK.paper, 0.35); this.white = 0.75; g.audio.play('glitch', 0.6, 1.1); g.audio.play('crush', 0.4, 1.9); g.snapCam(); }
  private tape(): void { const g = this.g, p = g.player, b = p.b; if (this.cool > 0 || p.dead || p.state === 'crit' || p.state === 'busy') return; for (const s of splices) if (Math.hypot(b.x - s.at[0], b.z - s.at[2]) < 0.95 && Math.abs(b.y - s.at[1]) < 0.7) { this.cool = 0.5; g.camYaw = s.yaw; g.lock = null; this.jump(...s.to, s.yaw); if (s.bad) { g.hud.say('NO GOOD. FROM THE TOP'); g.audio.scratch(); } else g.hint('tape', 'IT GOES ON SOMEWHERE ELSE'); return; } }
  private under(t: number): void { const g = this.g, p = g.player, b = p.b; if (this.hurt > 0 || p.dead) return; for (const j of joiners) if (Math.abs(b.z - j.z) < 0.5 + b.r * 0.5 && Math.abs(b.x) < 3 && b.y < 5 && joinAt(j, t).down) { if (p.take(38 * g.hardDmg, 40, { x: b.x, z: j.z + (b.z > j.z ? -1 : 1) }, { red: true, big: true }) !== 'safe') { this.hurt = JOIN.up - JOIN.down + 0.3; g.hint('join', 'GO WHEN IT HAS COME DOWN'); } } }

  // --- him
  /** He'd like that bit again, please, from there. */
  mark(by: Enemy, dmg: number, r: number): void { const p = this.g.player.b, y = this.g.world.floor(p.x, p.z, p.y + 0.5); this.marks.push({ x: p.x, y, z: p.z, t: 0, by, dmg, r }); this.g.fx.disc(p.x, y, p.z, 0.9, INK.paper, PUT.back); this.g.fx.shock(p.x, y, p.z, 2, INK.paper, 0.5); this.g.pool2(p.x, y, p.z, r, PUT.back + PUT.then, dmg, by); for (const o of [0.785, -0.785]) this.g.fx.line(p.x - Math.sin(o) * 1.1, p.z - Math.cos(o) * 1.1, p.x + Math.sin(o) * 1.1, p.z + Math.cos(o) * 1.1, y, 0.12, INK.paper, PUT.back + PUT.then); this.g.audio.play('glitch', 0.4, 0.7); this.g.hint('put', 'YOU WILL BE BACK THERE IN A MOMENT'); }
  /** Seconds till you're put back, if you're going to be. */
  get due(): number { return this.marks.length ? PUT.back - this.marks[0].t : 9; }
  private marking(dt: number): void { for (let i = this.marks.length - 1; i >= 0; i--) { const m = this.marks[i], was = m.t; m.t += dt; if (!m.by.alive) { this.marks.splice(i, 1); continue; } for (const q of [0.5, 1]) if (was < q && m.t >= q) this.g.audio.count(0.2, false); if (m.t >= PUT.back) { this.marks.splice(i, 1); const p = this.g.player; if (p.dead || p.state === 'crit' || p.state === 'busy') continue; this.jump(m.x, m.y, m.z, p.yaw); this.g.hud.say('FROM THERE, PLEASE'); this.g.fx.shake = Math.max(this.g.fx.shake, 0.3); } } }

  // --- what you get for it
  /** It didn't happen. Once, until you next sit down. */
  again(): boolean {
    const g = this.g, p = g.player; if (this.used || !g.save.items.includes('take2')) return false; this.used = true; const to = this.been.find((q) => this.now - q.t < AGAIN) ?? { x: p.safeAt.x, y: p.safeAt.y, z: p.safeAt.z }; p.hp = p.ghost = Math.round(p.maxHp * 0.5); p.stam = p.maxStam; p.free(); this.jump(to.x, to.y, to.z, p.yaw); this.white = 1; this.marks = []; g.hud.say('TAKE TWO'); g.audio.count(0.6, true); V.copy(p.chest(V)); g.fx.shock(to.x, to.y, to.z, 4, INK.mint, 0.6); return true;
  }
  ouch(): void { this.run = 0; }
  /** What that one was worth: every fifth, if none of the ones before it were interrupted. */
  struck(): number { if (!this.g.wears('leader')) return 1; if (++this.run < 5) { if (this.run === 4) this.g.fx.glint(this.g.player.chest(V), '#ffe9b8', 1.2); return 1; } this.run = 0; this.g.audio.count(0.5, true); this.g.fx.shock(this.g.player.b.x, this.g.player.b.y, this.g.player.b.z, 2.6, INK.paper, 0.35); return 1.7; }
}
