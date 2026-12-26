// The Margin, being fought in: four pages of whoever turns up, then somebody you know, in their own room; then which way next.
// Nothing's lost by losing, and nothing's lost by leaving: it keeps your place.
import * as THREE from 'three';
import { INK, inkMat } from '../render/ink';
import type { Box } from '../world/collide';
import { type Kind, MARGIN, spawns } from '../world/level';
import { drawn, icon } from '../ui/icons';
import { chapterOf } from './chapters';
import type { Enemy } from './enemy';
import type { Game } from './game';
import { type Beat, reward } from './far';
import { DEFS } from './moves';
import { PRIZES } from './prizes';
import { zoneAt } from './rooms';
import type { Run } from './save';
import { type Boon, pairOf, Tricks, TRICKS, twist, TWISTS } from './tricks';

/** Something that only counts in here, and counts again every time you take it. */
export const BOONS: Record<string, Boon> = {
  line: { name: 'A Longer Line', text: '20 more life', icon: 'line' }, edge: { name: 'A Harder Pencil', text: 'cuts go 14% deeper', icon: 'edge' }, press: { name: 'Leaning On It', text: 'wears them down 25% faster', icon: 'press' }, stock: { name: 'Heavier Paper', text: 'hurt 10% less', icon: 'stock' },
  coffee: { name: 'Cold Coffee', text: 'everything takes 12% less breath', icon: 'coffee' }, cells: { name: 'Loose Cells', text: 'five cells, and shots do 30% more', icon: 'cells' }, well: { name: 'A Full Well', text: 'three more to drink, now', icon: 'flask' }, blue: { name: 'Blue Streak', text: 'the Ultra meter fills 35% faster', icon: 'blue' },
  thread: { name: 'Red Thread', text: 'everybody you put down gives you back a little', icon: 'thread' }, spring: { name: 'Close Things', text: 'turning a swing, or only just dodging one, mends you', icon: 'spring' }, fuse: { name: 'A Short Fuse', text: 'whoever you put down goes off', icon: 'bomb' },
  ...TRICKS,
};
/** What to lay out: always something that does something, if there's any of that left; and nothing but, if it's been earned. */
export function choices(had: Record<string, number>, many: number, rich: boolean, rnd: () => number = Math.random): string[] {
  const left = Object.keys(BOONS).filter((id) => (had[id] ?? 0) < (BOONS[id].most ?? Infinity)), out: string[] = [], from = (l: string[]): void => { const q = l.filter((id) => !out.includes(id)); if (q.length) out.push(q[Math.floor(rnd() * q.length)]); }, does = left.filter((id) => id in TRICKS);
  for (let i = 0; i < many; i++) from((i === 0 || rich) && does.some((id) => !out.includes(id)) ? does : left); const k = Math.floor(rnd() * out.length); [out[0], out[k]] = [out[k], out[0]]; return out;
}
/** Who might turn up: what they count for, and how far down you have to be to meet them. */
export const CROWD: [Kind, number, number][] = [['sketch', 1, 1], ['blot', 1, 1], ['quill', 2, 2], ['crumb', 1, 3], ['hatcher', 2, 3], ['dart', 1, 4], ['crane', 1, 5], ['crotchet', 1, 4], ['rose', 2, 6], ['fiddle', 2, 7], ['tin', 2, 6], ['clapper', 1, 6], ['byte', 1, 6], ['invader', 1, 5], ['stamp', 1, 6], ['penguin', 1, 6], ['tetra', 1, 6], ['balloon', 1, 7], ['pup', 1, 7], ['diver', 3, 8], ['extra', 2, 8], ['stick', 3, 8], ['odd', 1, 7], ['bunny', 1, 7], ['coal', 1, 7], ['ransom', 3, 9], ['dropcap', 3, 9], ['bopeep', 3, 9], ['pawn', 1, 8], ['valve', 2, 9], ['twirl', 2, 9], ['knave', 3, 10], ['foley', 3, 10], ['bands', 3, 10], ['clerk', 3, 9], ['typer', 2, 8], ['dunce', 3, 8], ['fuzz', 3, 8], ['dolly', 2, 7], ['coat', 3, 9], ['postie', 2, 7], ['carol', 3, 8], ['outtake', 3, 8], ['doll', 2, 5], ['eraser', 3, 6], ['runner', 3, 6], ['wick', 3, 7], ['oper', 3, 8]];
/** How many pages there are to a chapter. The last of them's somebody's. */
export const LONG = 5;
export const lastOf = (wave: number): boolean => wave > 0 && wave % LONG === 0;
/** Which pages you can start from, if you've been as far as that. */
export const starts = (best: number): number[] => Array.from({ length: Math.floor(best / LONG) + 1 }, (_, i) => i * LONG + 1);
/** What you're let have, for starting further down. It isn't as much as you'd have picked up on the way. */
export const owed = (from: number): number => ((from - 1) / LONG) * 2;
/** Who'll have you back. The first of them and the last of them have got their own ways of finishing. */
export const hosts = (downed: readonly string[]): Kind[] => (Object.keys(PRIZES) as Kind[]).filter((k) => k !== 'first' && k !== 'doubt' && k !== 'word' && downed.includes(k));
/** Somebody, but not anybody you've only just seen. */
export function host(downed: readonly string[], recent: readonly string[], not = '', rnd: () => number = Math.random): Kind { const all = hosts(downed); for (let n = Math.min(recent.length, 8); n >= 0; n--) { const l = all.filter((k) => k !== not && !recent.slice(recent.length - n).includes(k)); if (l.length) return l[Math.floor(rnd() * l.length)]; } return all[0] ?? 'proof'; }
/** What sort of a chapter it's going to be: what's the matter with it, and what you get for that. */
export const WAYS: Record<string, { bad: string; good: string }> = {
  plain: { bad: 'nobody worse than usual', good: '' }, crowd: { bad: 'more of them, and more at once', good: 'three things to pick up at the end' }, sharp: { bad: 'they last longer and hit harder', good: 'half as much ink again, and two filings' }, dry: { bad: 'nothing mends you between pages', good: 'five things to choose from, every page' }, rush: { bad: 'they do not wait their turn', good: 'filled right up before the last page' },
};
export const budget = (wave: number): number => Math.round(2 + wave * 1.25);
/** What's in a wave, given somewhere to get numbers from. */
export function crowd(wave: number, rnd: () => number = Math.random, more = 1): Kind[] { const out: Kind[] = []; let left = Math.round(budget(wave) * more); while (left > 0 && out.length < Math.round(14 * more)) { const c = CROWD.filter((q) => q[1] <= left && q[2] <= wave); const q = c[Math.min(c.length - 1, Math.floor(rnd() ** 0.8 * c.length))]; out.push(q[0]); left -= q[1]; } return out; }

type Lump = [x: number, z: number, w: number, d: number, h: number];
const ring = (n: number, r: number, w: number, h: number): Lump[] => Array.from({ length: n }, (_, i): Lump => { const a = ((i + 0.5) / n) * 6.2832; return [Math.sin(a) * r, Math.cos(a) * r, w, w, h]; });
/** What's been drawn on the page this time. Where he comes in is always left clear, and so is a way round everything. */
export const LAYOUTS: Lump[][] = [
  [], ring(4, 8.4, 1.7, 4.2), [[0, 2, 11, 9, 0.45], [0, 2.6, 6, 5, 0.9]], [[-6.5, 3, 3, 2.2, 1.3], [6, 5.5, 2.4, 3, 2.1], [-3, 9.5, 3.2, 2, 0.9], [8, -3.5, 2.2, 2.2, 1.3], [-8.5, -4.5, 2, 3, 2.4]],
  [[-7, 3, 0.8, 9, 2.6], [7, 3, 0.8, 9, 2.6]], [[-7.5, 7.5, 5, 5, 0.45], [7.5, 7.5, 5, 5, 0.45], [-7.5, -6, 5, 5, 0.45], [7.5, -6, 5, 5, 0.45], [-7.5, 7.5, 1.5, 1.5, 3.4], [7.5, 7.5, 1.5, 1.5, 3.4]],
  [[0, 6, 30, 1.6, 0.45], [0, 11.5, 30, 9.4, 0.9], [-6, 10, 1.4, 1.4, 4], [6, 10, 1.4, 1.4, 4]], ring(8, 10.6, 1.1, 5), [[-6.5, -2.2, 5, 0.8, 2.2], [6, 4.5, 5, 0.8, 2.2], [-3.5, 9, 5, 0.8, 2.2], [9, -4.5, 0.8, 4, 2.2]],
];
const TONES = ['#8a7ba0', '#a8623f', '#5f8a86', '#b08a3e', '#7c8f5a', '#a4566a', '#5b6f9c', '#8d7a63'];
/** The lumps, once they've been made: they're only ever put away and got out again. */
export class Drawing {
  private readonly made: { root: THREE.Group; boxes: Box[] }[] = []; private readonly mat = inkMat({ color: TONES[0], pattern: 'page' });
  constructor(private readonly g: Game) { LAYOUTS.forEach((l) => { const root = new THREE.Group(), boxes: Box[] = []; for (const [x, z, w, d, h] of l) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.mat); m.position.set(MARGIN.x + x, MARGIN.y + h / 2, MARGIN.z + z); m.castShadow = m.receiveShadow = true; root.add(m); boxes.push(g.world.add({ x0: MARGIN.x + x - w / 2, x1: MARGIN.x + x + w / 2, z0: MARGIN.z + z - d / 2, z1: MARGIN.z + z + d / 2, y0: MARGIN.y, y1: MARGIN.y + h, off: true, cam: h > 1.6, hop: h < 1.5 })); } root.visible = false; g.scene.add(root); this.made.push({ root, boxes }); }); }
  show(n: number): void { this.made.forEach((q, i) => { q.root.visible = i === n; for (const b of q.boxes) b.off = i !== n; }); this.mat.color.set(TONES[n % TONES.length]); this.g.paths.clear(); }
}

interface Fork { way: string; who: Kind; look: number }
interface Sheet { id: string; root: THREE.Group; x: number; y: number; z: number; label: string; go: () => void }
type Phase = 'wait' | 'fight' | 'away' | 'over' | 'turn' | 'lay' | 'fork';
export class Margin {
  wave = 0; boons: Record<string, number> = {}; ink = 0; way = 'plain'; who: Kind = 'proof'; look = 0; phase: Phase = 'wait'; private recent: Kind[] = []; private owe = 0; private offer: string[] = []; private forks: Fork[] = []; private queue: Kind[] = []; private wait = 2.6; private due: { k: Kind; x: number; y: number; z: number; t: number }[] = []; private sheets: Sheet[] = []; private t = 0; /** What's up with this page, and with the one after it. */ rule = ''; private coming: string | null = null; private was = ''; private rich = false; readonly tricks: Tricks;
  constructor(private readonly g: Game) { this.tricks = new Tricks(g); }
  n(id: string): number { return this.boons[id] ?? 0; }
  get tally(): string { return `<b>${this.wave || ''}</b>${Object.entries(this.boons).map(([id, n]) => `<span>${icon(BOONS[id].icon)}${n > 1 ? `<i>${n}</i>` : ''}</span>`).join('')}`; }
  /** Whose light it's in. */
  get zone(): string { const s = spawns.find((q) => q.k === this.who); return s ? zoneAt(s.x, s.z) : 'hub'; }
  private get place(): string { return chapterOf(this.who)?.name ?? DEFS[this.who].name; }
  /** From a page he's been to, with a few things to be going on with. */
  begin(from: number): void { this.wave = from - 1; this.who = host(this.g.save.downed, []); this.look = from > 1 ? 0 : 1 + Math.floor(Math.random() * (LAYOUTS.length - 1)); this.owe = owed(from); this.g.drawing.show(this.look); if (this.owe) { this.phase = 'turn'; this.wait = 0.8; } else this.keep(); }
  /** From wherever he left it. */
  resume(r: Run): void { const p = this.g.player; Object.assign(this, { wave: r.wave, boons: { ...r.boons }, ink: r.ink, way: r.way, who: r.who, look: r.look, recent: [...r.recent], owe: r.owe, coming: r.rule ?? null }); this.g.drawing.show(this.look); Object.assign(p, { hp: Math.min(r.hp, p.maxHp), ghost: Math.min(r.hp, p.maxHp), flasks: r.flasks, cells: r.cells, ultra: r.ultra }); if (r.phase === 'lay') this.lay(r.offer); else if (r.phase === 'fork') this.fork(r.forks as Fork[]); else this.phase = 'wait'; }
  /** Puts a finger in it. */
  private keep(): void { if (this.phase === 'wait') this.coming ??= twist(this.wave + 1, this.was); const p = this.g.player, { wave, boons, ink, way, who, look, recent, owe, offer, forks } = this; this.g.save.run = { wave, boons: { ...boons }, ink, way, who, look, recent: [...recent], owe, offer: [...offer], ...(this.coming === null ? {} : { rule: this.coming }), forks: forks.map((f) => ({ ...f })), phase: this.phase === 'lay' || this.phase === 'fork' ? this.phase : 'wait', hp: p.hp, flasks: p.flasks, cells: p.cells, ultra: p.ultra }; this.g.persist(); }
  private get harder(): number { return this.way === 'sharp' ? 1.25 : 1; }
  private next(): void {
    const g = this.g, p = g.player, boss = lastOf(this.wave + 1); if (boss && this.way === 'rush') { const u = p.ultra; p.refill(); p.ultra = u; } this.keep(); this.wave++; this.rule = this.coming ?? ''; this.coming = null; if (this.rule) this.was = this.rule; g.audio.scratch();
    if (boss) { this.phase = 'away'; this.recent.push(this.who); g.audio.toll(0.8); g.audio.play('whoosh', 0.8, 0.5); g.leap(this.who, (1 + (this.wave - LONG) * 0.03) * this.harder); g.hud.banner(`PAGE ${this.wave}`, 'small'); g.hud.say(this.place.toUpperCase()); return; }
    this.phase = 'fight'; this.queue = this.rule === 'giant' ? [this.big()] : crowd(this.wave, Math.random, this.way === 'crowd' ? 1.35 : 1); if (this.rule === 'twins') this.queue = this.queue.flatMap((k) => [k, k]); g.hud.banner(`PAGE ${this.wave}`, 'small'); g.audio.toll(1.6); g.audio.music('boss3', 1.5); if (this.rule) g.hud.say(TWISTS[this.rule]); else if (this.wave % LONG === 1) g.hud.say(this.place.toUpperCase());
  }
  /** Somebody worth drawing that size. */
  private big(): Kind { const l = CROWD.filter((q) => q[2] <= Math.max(6, this.wave) && q[1] >= 3 && !DEFS[q[0]].fixed); return l[Math.floor(Math.random() * l.length)][0]; }
  private get tier(): number { return (1 + (this.wave - 1) * 0.11) * this.harder; }
  /** Somewhere on it there's room for somebody, and how high it is there. */
  private spot(): { x: number; y: number; z: number } { const p = this.g.player.b, w = this.g.world; let out = { x: MARGIN.x, y: MARGIN.y, z: MARGIN.z - 9 }; for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, r = 5 + Math.random() * 8, x = MARGIN.x + Math.sin(a) * r, z = MARGIN.z + Math.cos(a) * r, y = w.floor(x, z, MARGIN.y + 0.6); if (y < MARGIN.y - 0.1 || !w.room(x, z, y, 1)) continue; out = { x, y, z }; if (Math.hypot(x - p.x, z - p.z) > 6.5) break; } return out; }
  /** Scribbled first, so you can see where. */
  private scribble(k: Kind): void { const { x, y, z } = this.spot(); this.due.push({ k, x, y, z, t: 0.9 }); for (let i = 0; i < 5; i++) { const a = Math.random() * 3.14, l = 0.8 + Math.random() * 0.5; this.g.fx.line(x - Math.sin(a) * l, z - Math.cos(a) * l, x + Math.sin(a) * l, z + Math.cos(a) * l, y, 0.05, INK.ink, 1.1); } this.g.fx.shock(x, y, z, 1.6, INK.ink, 0.9); this.g.audio.scratch(); }
  private sheet(id: string, pic: string, x: number, z: number, label: string, go: () => void, k = 1): void {
    const root = new THREE.Group(); x += MARGIN.x; z += MARGIN.z; const y = this.g.world.floor(x, z, MARGIN.y + 1); const m = new THREE.Mesh(new THREE.BoxGeometry(1.25 * k, 1.6 * k, 0.04), inkMat({ color: '#efe2bf', emissive: '#d8a850', glow: 0.25 })); m.castShadow = true; root.add(m); for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.05 * k, 1.05 * k), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.2 })); f.position.z = s * 0.03; f.rotation.y = s > 0 ? 0 : Math.PI; root.add(f); const c = drawn(pic); if (c) { const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; (f.material as THREE.MeshBasicMaterial).map = tx; } } root.position.set(x, y + 1.5 * k, z); this.g.scene.add(root); this.sheets.push({ id, root, x, y, z, label, go }); this.g.fx.burst(root.position, INK.paper, 24, { speed: 3, size: 0.06 });
  }
  private lay(was?: string[]): void {
    const pick = was?.length ? was : [], many = this.way === 'dry' ? 5 : 3; if (!was?.length) pick.push(...choices(this.boons, many, this.rich));
    this.lift(); this.offer = pick; this.owe = Math.max(1, this.owe); this.phase = 'lay'; pick.forEach((id, i) => { const o = i - (pick.length - 1) / 2; this.sheet(id, BOONS[id].icon, o * (many > 3 ? 2.6 : 3.4), 2 - Math.abs(o) * 0.7, `<span><em>${BOONS[id].name}</em> ${BOONS[id].text}${pairOf(this.boons, id) ? `. <em class="pair">Goes with ${this.other(id)}</em>` : ''}</span>`, () => this.take(id)); }); this.keep();
  }
  /** Two ways on, torn out and stood up. */
  private fork(was?: Fork[]): void {
    this.lift(); const ways = Object.keys(WAYS), d = this.g.save.downed; if (was?.length) this.forks = was; else { const a = ways[Math.floor(Math.random() * ways.length)], left = ways.filter((w) => w !== a), who = host(d, this.recent), looks = LAYOUTS.map((_, i) => i).filter((i) => i !== this.look), l = Math.floor(Math.random() * looks.length); this.forks = [{ way: a, who, look: looks[l] }, { way: left[Math.floor(Math.random() * left.length)], who: host(d, this.recent, who), look: looks[(l + 1 + Math.floor(Math.random() * (looks.length - 1))) % looks.length] }]; }
    this.phase = 'fork'; this.offer = []; this.forks.forEach((f, i) => { const w = WAYS[f.way]; this.sheet(`way${i}`, `who:${f.who}`, i ? 3 : -3, 2, `<span><em>${chapterOf(f.who)?.name ?? DEFS[f.who].name}</em>: ${w.bad}${w.good ? `; ${w.good}` : ''}</span>`, () => this.follow(f), 1.5); }); this.g.hud.say('WHICH WAY'); this.keep();
  }
  private follow(f: Fork): void { const g = this.g; this.lift(); this.forks = []; this.way = f.way; this.who = f.who; this.look = f.look; g.drawing.show(f.look); g.audio.play('whoosh', 0.8, 0.7); g.audio.scratch(); g.leap(''); this.phase = 'wait'; this.wait = 2.2; this.keep(); }
  private lift(): void { for (const s of this.sheets) { this.g.scene.remove(s.root); s.root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); const q = m.material as THREE.MeshBasicMaterial; q.map?.dispose(); q.dispose(); }); } this.sheets = []; }
  private other(id: string): string { const q = pairOf(this.boons, id)!; return BOONS[q.a === id ? q.b : q.a].name; }
  private take(id: string): void { const g = this.g, p = g.player, pair = pairOf(this.boons, id); if (pair) g.after(0.7, () => { g.hud.item(pair.name.toUpperCase(), pair.text, BOONS[id].icon); g.audio.play('checkpoint', 0.5, 1.2); g.fx.shock(p.b.x, p.b.y, p.b.z, 4, INK.mint, 0.6); }); this.boons[id] = this.n(id) + 1; const s = this.sheets.find((q) => q.id === id)!; g.fx.burst(s.root.position, INK.orange, 60, { speed: 5, size: 0.06 }); this.lift(); this.offer = []; g.audio.play('powerUp', 0.6, 1.1); g.hud.say(BOONS[id].name.toUpperCase()); if (id === 'line') p.hp = Math.min(p.maxHp, p.hp + 20); if (id === 'well') p.flasks += 3; if (id === 'cells') p.cells += 5; this.rich = false; if (--this.owe > 0) this.lay(); else if (lastOf(this.wave)) this.fork(); else { this.phase = 'wait'; this.wait = 1.6; this.keep(); } }
  /** What there is to do between one lot and the next. */
  uses(): { x: number; y: number; z: number; r: number; label: string; go: () => void }[] { return this.sheets.map((s) => ({ x: s.x, y: s.y, z: s.z, r: 1.6, label: s.label, go: s.go })); }
  /** One of them's been put down. */
  fell(e: Enemy): void { const g = this.g, p = g.player, n = Math.round(e.d.ink * (e.d.boss ? 0.35 : 0.8) * e.tier * Math.max(1, e.stout * 1.5) * (this.way === 'sharp' ? 1.5 : 1)); this.ink += n; g.gain(n); if (this.n('thread') && !p.dead) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.045 * this.n('thread')); if (this.n('fuse')) { const { x, y, z } = e.b, touch = this.tricks.both('Blue Touchpaper'), R = touch ? 4 : 3; g.after(0.25, () => { if (touch) this.tricks.spill(x, y, z); g.fx.shock(x, y, z, R, INK.orange, 0.35); g.fx.burst(new THREE.Vector3(x, y + 0.6, z), INK.orange, 40, { speed: 8, size: 0.09 }); g.audio.play('explode', 0.5, 1.3); g.blast(x, y, z, R, 38 * this.n('fuse') * Math.sqrt(p.dmgMul), 30, new Set([e])); }); } this.tricks.fell(e); if (this.rule === 'bangs' && !e.d.boss) { const { x, y, z } = e.b, k = 20 * (1 + (e.tier - 1) * 0.32); g.fx.disc(x, y, z, 2.5, INK.red, 0.95); g.audio.play('zap', 0.4, 0.6); g.after(0.95, () => g.boom(x, y, z, 2.5, k, e)); } if (e.d.boss) { g.boss = null; g.after(1.4, () => g.hud.boss(null)); if (this.phase === 'away') { this.phase = 'over'; this.wait = 5; } } }
  /** Turned one, or only just got out of the way of one. */
  close(): void { const p = this.g.player, n = this.n('spring'); if (n && !p.dead) p.hp = Math.min(p.maxHp, p.hp + 5 * n); }
  /** What he's been given, that he hasn't been told about yet. */ private readonly news: Beat[] = [];
  private done(): void {
    const g = this.g, s = g.save, best = this.wave > s.margin, last = lastOf(this.wave); if (best) s.margin = this.wave; g.audio.music('memories', 2); g.audio.toll(1.4); g.hud.banner(best ? 'FURTHER THAN BEFORE' : 'TURNED', 'small'); const p = g.player; if (this.way !== 'dry') { p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.3); if (p.flasks < p.maxFlasks) p.flasks++; if (p.cells < p.maxCells) p.cells = Math.min(p.maxCells, p.cells + 2); } const f = (best && last ? 2 : 0) + (last && this.way === 'sharp' ? 2 : 0); if (f) g.after(1.2, () => g.give('filing', f)); this.news.push(...reward(g)); this.owe = last && this.way === 'crowd' ? 3 : 1; this.phase = 'turn'; this.wait = 1.4; this.rich = !!this.rule; this.rule = ''; this.tricks.dry(); g.persist();
  }
  update(dt: number): void {
    const g = this.g, p = g.player; this.t += dt; if (this.news.length && !p.dead && (this.news[0].t -= dt) <= 0) this.news.shift()!.go(); this.sheets.forEach((s, i) => { const big = s.id.startsWith('way') ? 1.5 : 1; s.root.position.y = s.y + 1.5 * big + Math.sin(this.t * 1.6 + i) * 0.07; s.root.rotation.y = Math.atan2(p.b.x - s.x, p.b.z - s.z); if (g.use && Math.hypot(g.use.x - s.x, g.use.z - s.z) < 0.1) s.root.position.y += 0.16; });
    this.tricks.update(dt, this.phase === 'fight' ? this.rule : '', this.tier); if (p.dead) return; if (this.phase === 'away' || this.phase === 'lay' || this.phase === 'fork') return; this.wait -= dt;
    if (this.phase !== 'fight') { if (this.wait > 0) return; if (this.phase === 'wait') { if (!this.news.length) this.next(); } else if (this.phase === 'turn') this.lay(); else { g.leap(''); this.done(); } return; }
    for (const d of [...this.due]) { if ((d.t -= dt) > 0) continue; this.due.splice(this.due.indexOf(d), 1); const huge = this.rule === 'giant', e = g.enter(d.k, d.x, d.y, d.z, this.tier, huge ? { elite: true, stout: Math.max(1.6, budget(this.wave) * 0.11) } : { stout: this.rule === 'twins' ? 0.5 : 1 }); if (huge) { e.root.scale.multiplyScalar(1.45); e.b.r *= 1.35; } g.fx.burst(e.head(), INK.ink, 34, { speed: 4, size: 0.09 }); }
    const up = g.enemies.filter((e) => e.temp && e.alive).length + this.due.length, most = Math.min(5, 2 + Math.floor(this.wave / 3)) + (this.way === 'crowd' || this.way === 'rush' ? 1 : 0); if (this.queue.length && up < most && this.wait <= 0) { this.scribble(this.queue.shift()!); this.wait = this.way === 'rush' ? 0.15 : 0.55; } else if (!this.queue.length && !up) this.done();
  }
  end(): void { this.lift(); this.tricks.end(); }
}
