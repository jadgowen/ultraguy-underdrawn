// What he's picked up in the Margin that does something, instead of only being more of something; what two of them do between
// them; and the pages that have got a rule of their own.
import * as THREE from 'three';
import { INK, inkMat } from '../render/ink';
import { MARGIN } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

/** `most`: how many of it are any use. Only the ones that do something have got one. */
export interface Boon { name: string; text: string; icon: string; most?: number }
export const TRICKS: Record<string, Boon> = {
  answer: { name: 'An Answer', text: 'a perfect guard shoots back', icon: 'mirror', most: 3 }, wet: { name: 'Wet Ink', text: 'you leave a trail when you dodge, and it burns them', icon: 'ember', most: 3 }, twice: { name: 'Said Twice', text: 'every third cut that lands, lands again', icon: 'take2', most: 3 },
  comet: { name: 'A Long Tail', text: 'a heavy cut, held all the way, flies off the blade', icon: 'star', most: 3 }, hold: { name: 'Held Breath', text: 'dodge with nothing to spare, and everybody near you sticks', icon: 'memory', most: 2 }, spilt: { name: 'Spilt', text: 'drinking goes off all round you', icon: 'jar', most: 3 },
  daisy: { name: 'Daisy Chain', text: 'finish one of them, and the rest go weak at the knees', icon: 'staple', most: 2 }, stub: { name: 'Down To The Stub', text: 'cuts go 40% deeper when you are nearly out of life', icon: 'stub', most: 3 }, marked: { name: 'Marked Down', text: 'whoever you shoot takes 30% more from your blade', icon: 'badge', most: 2 }, points: { name: 'Compass Points', text: 'two nibs go round you, and round', icon: 'compass', most: 3 },
};
/** Two things that were waiting for each other. */
export const PAIRS: { a: string; b: string; name: string; text: string }[] = [
  { a: 'answer', b: 'hold', name: 'Word Perfect', text: 'A perfect guard sticks everybody near you, as well.' }, { a: 'wet', b: 'fuse', name: 'Blue Touchpaper', text: 'Whoever goes off leaves the floor burning, and goes off further.' }, { a: 'twice', b: 'comet', name: 'Carbon Copies', text: 'What flies off the blade goes three ways.' }, { a: 'points', b: 'thread', name: 'Darning', text: 'The nibs give you a little back whenever they catch somebody.' },
  { a: 'spilt', b: 'well', name: 'Bottomless', text: 'Every other drink is free.' }, { a: 'daisy', b: 'press', name: 'All Fall Down', text: 'Finish one of them and it hurts everybody near.' }, { a: 'marked', b: 'cells', name: 'Loose Change', text: 'Put down somebody you have marked, and you get two cells.' },
];
export const pairOf = (had: Record<string, number>, id: string): (typeof PAIRS)[number] | null => (had[id] ? null : PAIRS.find((p) => (p.a === id && had[p.b]) || (p.b === id && had[p.a])) ?? null);
/** Pages with a rule, and how it's put. */
export const TWISTS: Record<string, string> = { dark: 'SOMEBODY HAS TURNED THE LIGHT OFF', bangs: 'STAND BACK WHEN THEY GO DOWN', giant: 'JUST THE ONE', rain: 'IT IS COMING ON TO RAIN INK', twins: 'SEEING DOUBLE', thin: 'THIN PAPER. EVERYTHING GOES THROUGH' };
/** Whether the next one's got one: about one in three, once you've found your feet. */
export function twist(wave: number, was: string, rnd: () => number = Math.random): string { if (wave < 3 || wave % 5 === 0 || rnd() > 0.38) return ''; const l = Object.keys(TWISTS).filter((t) => t !== was); return l[Math.floor(rnd() * l.length)]; }

const ORBIT = 2.1, DROP = { r: 1.7, warn: 1.15, high: 11 };
export class Tricks {
  /** What he did last with it: for every third, and every other. */ private cuts = 0; private drinks = 0; private readonly wetted: { x: number; y: number; z: number; t: number }[] = []; private readonly nibs: THREE.Mesh[] = []; private readonly caught = new Map<Enemy, number>(); private readonly marks = new Map<Enemy, number>(); private readonly drops: { x: number; y: number; z: number; t: number; m: THREE.Mesh }[] = []; private t = 0; private next = 1.5; private pt = 0;
  private readonly nib = new THREE.ConeGeometry(0.09, 0.62, 4).rotateX(Math.PI / 2); private readonly ball = new THREE.SphereGeometry(0.32, 10, 8); private readonly steel = inkMat({ color: '#5ef0c8', emissive: '#5ef0c8', glow: 1.4 }); private readonly black = inkMat({ color: '#1c1726' });
  constructor(private readonly g: Game) {}
  private n(id: string): number { return this.g.boon(id); }
  both(name: string): boolean { const p = PAIRS.find((q) => q.name === name)!; return !!this.n(p.a) && !!this.n(p.b); }
  private near(r: number, not?: Enemy | null): Enemy[] { const p = this.g.player.b; return this.g.enemies.filter((e) => e.alive && e !== not && Math.abs(e.b.y - p.y) < 2.5 && e.dist() < r + e.b.r); }
  private stick(): void { const n = Math.max(1, this.n('hold')), b = this.g.player.b; for (const e of this.near(5.5)) e.stuck = Math.max(e.stuck, (e.d.boss ? 0.7 : 1.4) + 0.5 * (n - 1)); this.g.fx.shock(b.x, b.y, b.z, 5.5, INK.paper, 0.5); }
  /** Turned a swing. */
  turned(by: Enemy | null): void { const g = this.g, n = this.n('answer'), p = g.player; if (!n) return; if (by?.alive) { const at = p.chest(), h = by.head(), d = Math.max(1, Math.hypot(h.x - at.x, h.z - at.z)); g.answer(at, Math.atan2(h.x - at.x, h.z - at.z), (h.y - at.y) / d, (14 + 12 * n) * p.dmgMul); } if (this.both('Word Perfect')) this.stick(); }
  /** Only just got out of the way. */
  missed(): void { if (this.n('hold')) this.stick(); }
  dodged(): void { if (!this.n('wet')) return; const g = this.g; for (const t of [0, 0.13, 0.26]) g.after(t, () => { const b = g.player.b; if (b.grounded) this.spill(b.x, b.y, b.z); }); }
  spill(x: number, y: number, z: number): void { this.wetted.push({ x, y, z, t: 3 }); this.g.fx.disc(x, y, z, 1.05, INK.orange, 3); }
  /** How much deeper it goes, into them. */
  edge(e: Enemy): number { const p = this.g.player; return (this.n('stub') && p.hp < p.maxHp * 0.35 ? 1 + 0.4 * this.n('stub') : 1) * (this.marks.has(e) ? 1 + 0.3 * this.n('marked') : 1); }
  landed(e: Enemy, dmg: number): void { const n = this.n('twice'), g = this.g; if (!n || ++this.cuts % 3) return; g.after(0.32, () => { if (!e.alive) return; const h = e.head(), a = Math.random() * 6.28; g.fx.glint(h, '#5ef0c8', 1.8); g.fx.line(e.b.x - Math.sin(a) * 1.5, e.b.z - Math.cos(a) * 1.5, e.b.x + Math.sin(a) * 1.5, e.b.z + Math.cos(a) * 1.5, e.b.y, 0.12, INK.mint, 0.3); g.audio.swish(1.5); e.hurt(dmg * 0.45 * n, 5, g.player.b, { shot: true }); }); }
  /** Held it all the way back, and let go. */
  flung(dmg: number): void { const n = this.n('comet'), g = this.g, p = g.player; if (!n) return; for (const a of this.both('Carbon Copies') ? [-0.4, 0, 0.4] : [0]) { const y = p.yaw + a; g.myWave(p.b.x + Math.sin(y), p.b.y, p.b.z + Math.cos(y), y, dmg * (0.35 + 0.35 * n) * (a ? 0.6 : 1), 12); } }
  shot(e: Enemy): void { if (!this.n('marked')) return; this.marks.set(e, 6); e.dye(INK.red, 6); this.g.hud.quip('MARKED'); }
  /** Had a drink. Was it on the house? */
  drank(): boolean { const g = this.g, n = this.n('spilt'), p = g.player, b = p.b; if (n) { g.fx.shock(b.x, b.y, b.z, 4.6, INK.orange, 0.45); g.fx.burst(p.chest(), INK.orange, 50, { speed: 7, size: 0.08 }); g.audio.play('explode', 0.5, 1.2); g.blast(b.x, b.y, b.z, 4.6, 45 * n * Math.sqrt(p.dmgMul), 35, new Set()); } return this.both('Bottomless') && ++this.drinks % 2 === 0; }
  finished(e: Enemy): void { const n = this.n('daisy'), g = this.g; if (!n) return; g.fx.shock(e.b.x, e.b.y, e.b.z, 7, INK.mint, 0.5); for (const o of this.near(7, e)) { if (this.both('All Fall Down')) o.hurt(o.maxHp * (o.d.boss ? 0.02 : 0.12), 0, e.b, { shot: true }); o.addPosture(o.maxPost * (o.d.boss ? 0.12 : 0.5) * n); } }
  fell(e: Enemy): void { if (this.marks.delete(e) && this.both('Loose Change')) { const p = this.g.player; p.cells = Math.min(p.maxCells, p.cells + 2); } this.caught.delete(e); }
  /** `rule`: the page's own. */
  update(dt: number, rule: string, tier: number): void {
    const g = this.g, p = g.player, b = p.b; this.t += dt; for (const [e, t] of this.marks) if (t - dt <= 0 || !e.alive) this.marks.delete(e); else this.marks.set(e, t - dt); for (const [e, t] of this.caught) if (t - dt <= 0) this.caught.delete(e); else this.caught.set(e, t - dt);
    for (let i = this.wetted.length - 1; i >= 0; i--) if ((this.wetted[i].t -= dt) <= 0) this.wetted.splice(i, 1); if (this.wetted.length && (this.pt -= dt) < 0) { this.pt = 0.2; for (const e of g.enemies) if (e.alive && this.wetted.some((w) => Math.hypot(e.b.x - w.x, e.b.z - w.z) < 1.05 + e.b.r && Math.abs(e.b.y - w.y) < 1.2)) e.burn = Math.max(e.burn, 1 + (this.n('wet') || 1)); }
    const n = this.n('points') && !p.dead ? 1 + this.n('points') : 0; while (this.nibs.length < n) { const m = new THREE.Mesh(this.nib, this.steel); this.nibs.push(m); g.scene.add(m); } while (this.nibs.length > n) g.scene.remove(this.nibs.pop()!);
    this.nibs.forEach((m, i) => { const a = this.t * 3.1 + (i / n) * 6.2832, x = b.x + Math.sin(a) * ORBIT, z = b.z + Math.cos(a) * ORBIT; m.position.set(x, b.y + 1, z); m.rotation.y = a + Math.PI / 2; for (const e of g.enemies) if (e.alive && e.aware && !this.caught.has(e) && Math.abs(e.b.y - b.y) < 2 && Math.hypot(e.b.x - x, e.b.z - z) < e.b.r + 0.4) { this.caught.set(e, 0.55); g.fx.glint(m.position, '#5ef0c8', 1); e.hurt(6 * p.dmgMul, 3, b, { shot: true }); if (this.both('Darning') && !p.dead) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.01); } });
    if (rule === 'rain' && !p.dead && (this.next -= dt) < 0) { this.next = 0.75 + Math.random() * 0.5; const on = Math.random() < 0.34, a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (on ? 1.2 : 11), x = (on ? b.x : MARGIN.x) + Math.sin(a) * r, z = (on ? b.z : MARGIN.z) + Math.cos(a) * r, y = g.world.floor(x, z, MARGIN.y + 1); if (y >= MARGIN.y - 0.1) { const m = new THREE.Mesh(this.ball, this.black); m.position.set(x, y + DROP.high, z); g.scene.add(m); this.drops.push({ x, y, z, t: DROP.warn, m }); g.fx.disc(x, y, z, DROP.r, INK.red, DROP.warn); } }
    for (let i = this.drops.length - 1; i >= 0; i--) { const d = this.drops[i]; d.t -= dt; const k = Math.max(0, d.t / DROP.warn); d.m.position.y = d.y + 0.2 + DROP.high * k * (2 - k); d.m.scale.set(1, 1.5, 1); if (d.t > 0) continue; g.scene.remove(d.m); this.drops.splice(i, 1); g.fx.splat(d.x, d.y, d.z, 1.3); g.fx.burst(new THREE.Vector3(d.x, d.y + 0.2, d.z), INK.ink, 26, { speed: 5, size: 0.09, up: 3, floor: d.y }); g.audio.play('splash', 0.45, 0.8); if (!p.dead && Math.hypot(b.x - d.x, b.z - d.z) < DROP.r && Math.abs(b.y - d.y) < 1.5) p.take(16 * (1 + (tier - 1) * 0.32) * g.hardDmg, 10, d, { red: true, shot: true }); g.blast(d.x, d.y, d.z, DROP.r, 30 * Math.sqrt(p.dmgMul), 20, new Set()); }
  }
  /** The page is done: nothing else comes down on it. */
  dry(): void { for (const d of this.drops) this.g.scene.remove(d.m); this.drops.length = 0; }
  end(): void { this.dry(); for (const m of this.nibs) this.g.scene.remove(m); this.nibs.length = 0; this.wetted.length = 0; this.marks.clear(); this.caught.clear(); this.nib.dispose(); this.ball.dispose(); this.steel.dispose(); this.black.dispose(); }
}
