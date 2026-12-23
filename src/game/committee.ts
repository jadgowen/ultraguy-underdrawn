// The Committee. There's five, and one of them's got the gavel. It isn't always the same one.
import * as THREE from 'three';
import { INK } from '../render/ink';
import { FLOOR14 } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const V = new THREE.Vector3(), GOLD = new THREE.Color('#ffc860');
/** How much of him goes before he'd rather that somebody else had it; how long it's in the air. */
export const CHAIR = { each: 0.105, fly: 0.75, seats: 4, resign: 0.05 };
export class Committee {
  private next = 0; private gavel: THREE.Group | null = null; private from = new THREE.Vector3(); private to: Enemy | null = null; private t = 0; private who: Enemy | null = null; private noted = 0;
  /** So that you can tell which. */ private ring: THREE.Mesh | null = null;
  constructor(private readonly g: Game) {}
  clear(): void { this.drop(); this.next = 0; }
  /** It's back in his hand, and we'll say no more about it. */
  private drop(): void { if (this.gavel) this.g.scene.remove(this.gavel); this.gavel = null; if (this.who?.fig) this.who.fig.weapon.group.visible = true; this.to = this.who = null; }
  members(): Enemy[] { return this.g.enemies.filter((e) => e.s.k === 'member' && e.alive); }
  /** Apologies for absence: none. */
  convene(e: Enemy): void { this.next = e.maxHp * (1 - CHAIR.each); this.coopt(e, CHAIR.seats); this.g.hud.say('THERE ARE FIVE. ONE HAS THE GAVEL'); }
  coopt(e: Enemy, upTo: number): void { const g = this.g, n = upTo - this.members().length; for (let i = 0; i < n; i++) { const a = [-1.2, 1.2, -2.2, 2.2][i % 4], x = Math.max(-FLOOR14.w + 2, Math.min(FLOOR14.w - 2, e.b.x + Math.sin(a) * 6.5)), z = Math.max(FLOOR14.z - FLOOR14.d + 3, Math.min(FLOOR14.z + FLOOR14.d - 2, e.b.z + Math.cos(a) * 4)); const q = g.enter('member', x, FLOOR14.y, z, 1); g.fx.burst(q.head(V), INK.paper, 26, { speed: 3, size: 0.07 }); } }
  /** He's had enough of holding it. */
  wants(e: Enemy): boolean { return !this.to && e.hp < this.next && this.members().length > 0; }
  /** Over to you. */
  pass(e: Enemy): void { const g = this.g, l = this.members().filter((m) => m.state !== 'broken' && m.state !== 'impaled'); this.next = Math.min(this.next, e.hp) - e.maxHp * CHAIR.each; if (!l.length || !e.fig) return; l.sort((a, b) => b.dist() - a.dist()); this.to = l[Math.floor(Math.random() * Math.min(2, l.length))]; this.who = e; this.t = 0; e.fig.h.at('handR', this.from); this.gavel = e.fig.weapon.group.clone(); this.gavel.scale.setScalar(e.d.scale); g.scene.add(this.gavel); e.fig.weapon.group.visible = false; g.audio.swish(0.8); g.hud.quip(['OVER TO YOU', 'THROUGH THE CHAIR', 'YOUR ITEM, I THINK', 'I WILL HAND OVER TO'][Math.floor(Math.random() * 4)]); g.hint('gavel', 'WATCH THE GAVEL'); }
  get flying(): boolean { return !!this.to; }
  /** Whoever catches it, that's him. He's always been him. */
  private swap(): void { const g = this.g, e = this.who!, m = this.to!, a = e.b, b = m.b, x = a.x, z = a.z, y = e.yaw; a.x = b.x; a.z = b.z; e.yaw = m.yaw; b.x = x; b.z = z; m.yaw = y; e.fig!.weapon.group.visible = true; e.take5(0.35); m.take5(0.9); g.fx.shock(a.x, a.y, a.z, 3, GOLD, 0.4); g.fx.burst(e.head(V), GOLD, 30, { speed: 4, size: 0.07 }); g.fx.glint(e.head(V), '#ffd890', 3); g.audio.clang(0.7, 0.7); g.audio.thud(0.6); if (this.gavel) g.scene.remove(this.gavel); this.gavel = null; this.to = this.who = null; }
  /** All those in favour. */
  vote(e: Enemy, dmg: number): void { const g = this.g, l = [...this.members(), e]; g.hint('vote', 'ALL THOSE IN FAVOUR'); l.forEach((m, i) => { if (m !== e) m.order('aye'); g.after(0.15 + i * 0.42, () => { if (!m.alive || !e.alive || e.state === 'broken') return; const p = g.player.b, a = Math.atan2(p.x - m.b.x, p.z - m.b.z), L = 30; g.fx.glint(m.head(V), '#ff3020', 2); g.redLine(m.b.x, m.b.z, m.b.x + Math.sin(a) * L, m.b.z + Math.cos(a) * L, FLOOR14.y, 0.85, dmg, e); }); }); }
  /** You've been heard. That's all that's happened. */
  minuted(e: Enemy): void { this.g.audio.thud(0.3); if (this.g.time - this.noted > 1.6) { this.noted = this.g.time; this.g.hud.quip(['NOTED', 'I HEAR YOU', 'WE WILL COME BACK TO THAT', 'NOT TODAY'][Math.floor(Math.random() * 4)]); } this.g.hint('minute', 'ONLY THE ONE WITH THE GAVEL'); void e; }
  resigned(): void { const g = this.g, c = g.enemies.find((q) => q.s.k === 'chair' && q.alive); g.hud.say('HE HAS RESIGNED'); if (c) c.hurt(c.maxHp * CHAIR.resign, 20, { x: c.b.x - 0.1, z: c.b.z }, { shot: true }); }
  private mark(dt: number): void { const g = this.g, e = g.enemies.find((q) => q.s.k === 'chair' && q.alive && q.aware); if (!e) { if (this.ring) this.ring.visible = false; return; } if (!this.ring) { this.ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.07, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.05, 0.3), transparent: true })); g.scene.add(this.ring); } this.ring.visible = !this.to; this.ring.position.set(e.b.x, e.b.y + 0.06, e.b.z); this.ring.rotation.y += dt; this.ring.scale.setScalar(1 + Math.sin(g.time * 4) * 0.05); }
  update(dt: number): void { this.mark(dt); if (!this.to || !this.gavel || !this.who) return; if (!this.who.alive || !this.to.alive) { this.drop(); return; } this.t += dt; const k = Math.min(1, this.t / CHAIR.fly), h = this.to.head(V); this.gavel.position.set(this.from.x + (h.x - this.from.x) * k, this.from.y + (h.y - this.from.y) * k + Math.sin(k * Math.PI) * 3.6, this.from.z + (h.z - this.from.z) * k); this.gavel.rotation.set(this.t * 15, this.t * 3, 0); if (Math.random() < 0.7) this.g.fx.mote(this.gavel.position.clone(), GOLD, 0.4, 0.06, 0.5); if (k >= 1) this.swap(); }
}
