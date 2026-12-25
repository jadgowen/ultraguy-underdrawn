// The Margin, being fought in: one lot after another, and something to pick up in between. Nothing's lost by losing.
import * as THREE from 'three';
import { INK, inkMat } from '../render/ink';
import { type Kind, MARGIN } from '../world/level';
import { drawn, icon } from '../ui/icons';
import type { Enemy } from './enemy';
import type { Game } from './game';

/** Something that only counts in here, and counts again every time you take it. */
export const BOONS: Record<string, { name: string; text: string; icon: string }> = {
  line: { name: 'A Longer Line', text: '20 more life', icon: 'line' }, edge: { name: 'A Harder Pencil', text: 'cuts go 14% deeper', icon: 'edge' }, press: { name: 'Leaning On It', text: 'wears them down 25% faster', icon: 'press' }, stock: { name: 'Heavier Paper', text: 'hurt 10% less', icon: 'stock' },
  coffee: { name: 'Cold Coffee', text: 'everything takes 12% less breath', icon: 'coffee' }, cells: { name: 'Loose Cells', text: 'five cells, and shots do 30% more', icon: 'cells' }, well: { name: 'A Full Well', text: 'three more to drink, now', icon: 'flask' }, blue: { name: 'Blue Streak', text: 'the Ultra meter fills 35% faster', icon: 'blue' },
  thread: { name: 'Red Thread', text: 'everybody you put down gives you back a little', icon: 'thread' }, spring: { name: 'Close Things', text: 'turning a swing, or only just dodging one, mends you', icon: 'spring' }, fuse: { name: 'A Short Fuse', text: 'whoever you put down goes off', icon: 'bomb' },
};
/** Who might turn up: what they count for, and how far down you have to be to meet them. */
export const CROWD: [Kind, number, number][] = [['sketch', 1, 1], ['blot', 1, 1], ['quill', 2, 2], ['crumb', 1, 3], ['hatcher', 2, 3], ['dart', 1, 4], ['crane', 1, 5], ['crotchet', 1, 4], ['rose', 2, 6], ['fiddle', 2, 7], ['tin', 2, 6], ['clapper', 1, 6], ['byte', 1, 6], ['invader', 1, 5], ['stamp', 1, 6], ['penguin', 1, 6], ['tetra', 1, 6], ['balloon', 1, 7], ['pup', 1, 7], ['diver', 3, 8], ['extra', 2, 8], ['stick', 3, 8], ['odd', 1, 7], ['bunny', 1, 7], ['coal', 1, 7], ['ransom', 3, 9], ['dropcap', 3, 9], ['bopeep', 3, 9], ['pawn', 1, 8], ['valve', 2, 9], ['twirl', 2, 9], ['knave', 3, 10], ['foley', 3, 10], ['bands', 3, 10], ['clerk', 3, 9], ['typer', 2, 8], ['dunce', 3, 8], ['fuzz', 3, 8], ['dolly', 2, 7], ['coat', 3, 9], ['postie', 2, 7], ['carol', 3, 8], ['outtake', 3, 8], ['doll', 2, 5], ['eraser', 3, 6], ['runner', 3, 6], ['wick', 3, 7], ['oper', 3, 8]];
/** Who can manage without their own room. */
export const GUESTS: Kind[] = ['proof', 'rule', 'eight', 'sitter'];
export const budget = (wave: number): number => Math.round(2 + wave * 1.25);
/** What's in a wave, given somewhere to get numbers from. */
export function crowd(wave: number, rnd: () => number = Math.random): Kind[] { const out: Kind[] = []; let left = budget(wave); while (left > 0 && out.length < 14) { const c = CROWD.filter((q) => q[1] <= left && q[2] <= wave); const q = c[Math.min(c.length - 1, Math.floor(rnd() ** 0.8 * c.length))]; out.push(q[0]); left -= q[1]; } return out; }

interface Sheet { id: string; root: THREE.Group; x: number; z: number }
export class Margin {
  wave = 0; readonly boons: Record<string, number> = {}; ink = 0; private queue: Kind[] = []; private wait = 2.6; private due: { k: Kind; x: number; z: number; t: number }[] = []; private sheets: Sheet[] = []; private going = false; private guest = ''; private t = 0;
  constructor(private readonly g: Game) {}
  n(id: string): number { return this.boons[id] ?? 0; }
  get tally(): string { return `<b>${this.wave || ''}</b>${Object.entries(this.boons).map(([id, n]) => `<span>${icon(BOONS[id].icon)}${n > 1 ? `<i>${n}</i>` : ''}</span>`).join('')}`; }
  private next(): void {
    const g = this.g; this.wave++; this.going = true; const guests = GUESTS.filter((k) => g.save.downed.includes(k)); this.guest = this.wave % 5 === 0 && guests.length ? guests[(this.wave / 5 - 1) % guests.length] : ''; this.queue = this.guest ? [this.guest as Kind] : crowd(this.wave); g.hud.banner(this.guest ? 'SOMEBODY YOU KNOW' : `PAGE ${this.wave}`, 'small'); g.audio.toll(this.guest ? 0.8 : 1.6); g.audio.scratch(); if (!this.guest) g.audio.music('boss3', 1.5);
  }
  /** Scribbled first, so you can see where. */
  private scribble(k: Kind): void { const p = this.g.player.b; let x = 0, z = 0; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, r = this.guest ? 6 : 6 + Math.random() * 7; x = MARGIN.x + Math.sin(a) * r; z = MARGIN.z + Math.cos(a) * r; if (Math.hypot(x - p.x, z - p.z) > 6.5) break; } this.due.push({ k, x, z, t: 0.9 }); const y = MARGIN.y; for (let i = 0; i < 5; i++) { const a = Math.random() * 3.14, l = 0.8 + Math.random() * 0.5; this.g.fx.line(x - Math.sin(a) * l, z - Math.cos(a) * l, x + Math.sin(a) * l, z + Math.cos(a) * l, y, 0.05, INK.ink, 1.1); } this.g.fx.shock(x, y, z, 1.6, INK.ink, 0.9); this.g.audio.scratch(); }
  private lay(): void {
    const all = Object.keys(BOONS), pick: string[] = []; while (pick.length < 3) { const id = all[Math.floor(Math.random() * all.length)]; if (!pick.includes(id)) pick.push(id); }
    pick.forEach((id, i) => { const root = new THREE.Group(), x = MARGIN.x + (i - 1) * 3.4, z = MARGIN.z + 2 - Math.abs(i - 1) * 0.7; const m = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.6, 0.04), inkMat({ color: '#efe2bf', emissive: '#d8a850', glow: 0.25 })); m.castShadow = true; root.add(m); for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.2 })); f.position.z = s * 0.03; f.rotation.y = s > 0 ? 0 : Math.PI; root.add(f); const c = drawn(BOONS[id].icon); if (c) { const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; (f.material as THREE.MeshBasicMaterial).map = tx; } } root.position.set(x, MARGIN.y + 1.5, z); this.g.scene.add(root); this.sheets.push({ id, root, x, z }); this.g.fx.burst(root.position, INK.paper, 24, { speed: 3, size: 0.06 }); });
  }
  private lift(): void { for (const s of this.sheets) { this.g.scene.remove(s.root); s.root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); const q = m.material as THREE.MeshBasicMaterial; q.map?.dispose(); q.dispose(); }); } this.sheets = []; }
  private take(id: string): void { const g = this.g, p = g.player; this.boons[id] = this.n(id) + 1; const s = this.sheets.find((q) => q.id === id)!; g.fx.burst(s.root.position, INK.orange, 60, { speed: 5, size: 0.06 }); this.lift(); g.audio.play('powerUp', 0.6, 1.1); g.hud.say(BOONS[id].name.toUpperCase()); if (id === 'line') p.hp = Math.min(p.maxHp, p.hp + 20); if (id === 'well') p.flasks += 3; if (id === 'cells') p.cells += 5; this.wait = 1.6; }
  /** What there is to do between one lot and the next. */
  uses(): { x: number; y: number; z: number; r: number; label: string; go: () => void }[] { return this.sheets.map((s) => ({ x: s.x, y: MARGIN.y, z: s.z, r: 1.6, label: `<span><em>${BOONS[s.id].name}</em> ${BOONS[s.id].text}</span>`, go: () => this.take(s.id) })); }
  /** One of them's been put down. */
  fell(e: Enemy): void { const g = this.g, p = g.player, n = Math.round(e.d.ink * (e.d.boss ? 0.35 : 0.8) * e.tier); this.ink += n; g.gain(n); if (this.n('thread') && !p.dead) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.045 * this.n('thread')); if (this.n('fuse')) { const { x, y, z } = e.b; g.after(0.25, () => { g.fx.shock(x, y, z, 3, INK.orange, 0.35); g.fx.burst(new THREE.Vector3(x, y + 0.6, z), INK.orange, 40, { speed: 8, size: 0.09 }); g.audio.play('explode', 0.5, 1.3); g.blast(x, y, z, 3, 38 * this.n('fuse') * Math.sqrt(p.dmgMul), 30, new Set([e])); }); } if (e.d.boss) { g.boss = null; g.after(1.2, () => g.hud.boss(null)); } }
  /** Turned one, or only just got out of the way of one. */
  close(): void { const p = this.g.player, n = this.n('spring'); if (n && !p.dead) p.hp = Math.min(p.maxHp, p.hp + 5 * n); }
  private done(): void {
    const g = this.g, s = g.save, best = this.wave > s.margin; this.going = false; this.wait = 0; this.wait = 0; if (best) s.margin = this.wave; g.audio.music('memories', 2); g.audio.toll(1.4); g.hud.banner(best ? 'FURTHER THAN BEFORE' : 'TURNED', 'small'); const p = g.player; p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.3); if (p.flasks < p.maxFlasks) p.flasks++; if (p.cells < p.maxCells) p.cells = Math.min(p.maxCells, p.cells + 2); if (best && this.wave % 5 === 0) g.after(1.2, () => g.give('filing', 2)); if (this.wave >= 10 && !s.coats.includes('margin')) { s.coats.push('margin'); g.after(3, () => g.hud.item('BIRO', 'You went ten pages down the side. There is a coat in it.', 'coat:biro')); } g.persist(); g.after(1.4, () => { if (!p.dead) this.lay(); });
  }
  update(dt: number): void {
    const g = this.g; this.t += dt; this.sheets.forEach((s, i) => { s.root.position.y = MARGIN.y + 1.5 + Math.sin(this.t * 1.6 + i) * 0.07; const a = Math.atan2(g.player.b.x - s.x, g.player.b.z - s.z); s.root.rotation.y = a; if (g.use && Math.hypot(g.use.x - s.x, g.use.z - s.z) < 0.1) s.root.position.y += 0.16; });
    for (const d of [...this.due]) { if ((d.t -= dt) > 0) continue; this.due.splice(this.due.indexOf(d), 1); const e = g.enter(d.k, d.x, MARGIN.y, d.z, 1 + (this.wave - 1) * 0.11); g.fx.burst(e.head(), INK.ink, 34, { speed: 4, size: 0.09 }); }
    if (!this.going) { if (!this.sheets.length && this.wait > 0 && (this.wait -= dt) <= 0) this.next(); return; } if (g.player.dead) return;
    const up = g.enemies.filter((e) => e.temp && e.alive).length + this.due.length; if (this.queue.length && up < Math.min(5, 2 + Math.floor(this.wave / 3)) && (this.wait -= dt) <= 0) { this.scribble(this.queue.shift()!); this.wait = 0.55; } else if (!this.queue.length && !up) this.done();
  }
  end(): void { this.lift(); }
}
