// What he's drawn of the place so far. The floors come from walking the level, so the map can't say one thing while the
// ground does another; and only the parts he's stood in are on it. North's the way the lines in the sky run.
import { type Area, areas, fogs, items, gates, lamps, leaves, type Kind, notes, pictures, START, TURN, zones } from '../world/level';
import { type Chapter, CHAPTERS, doorOf, goalOf, type P3, plan, Way } from './chapters';
import type { Save } from './save';

export interface Sheet { id: string; name: string; x0: number; x1: number; z0: number; z1: number; areas: number[] }
const NAMES: Record<string, string> = { picture: 'A Day Out', flip: 'The Flipbook', wires: 'The Exchange', eight: 'The Eighth Sheet', popup: 'The Pop-Up', score: 'The Score', edge: 'The Edge of the Map', toys: 'The Toy Cupboard', cuts: 'The Cutting Room', arcade: 'The Cabinet', post: 'Dead Letters', globe: 'The Snow Globe', tank: 'The Fish Tank', funnies: 'The Funnies', fridge: 'The Fridge Door', chalk: 'The Blackboard', telly: 'The Television', lights: 'After Lights Out', paste: 'The Paste-Up', mantel: 'The Mantelpiece', office: 'Head Office', games: 'The Compendium', radio: 'The Wireless', parade: 'The Parade', verso: 'The Other Side' };
const inside = (b: { x: number; z: number }, q: { x0: number; x1: number; z0: number; z1: number }): boolean => b.x > q.x0 && b.x < q.x1 && b.z > q.z0 && b.z < q.z1;
/** Which page of it somewhere's on. Most of it's all one place; what's inside a picture has a page to itself. */
export const sheetAt = (x: number, z: number): string => z > -110 && z < 200 ? 'main' : zones.find((q) => q.id !== 'margin' && inside({ x, z }, q))?.id ?? '';
const mid = (a: Area): [number, number] => [(a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2];
export const areaId = (a: Area): string => `${sheetAt(...mid(a))}:${a.name}`;
export const areaAt = (x: number, z: number): number => areas.findIndex((q) => inside({ x, z }, q));
export const sheets: Sheet[] = ['main', ...Object.keys(NAMES)].map((id) => { const l = areas.map((_, i) => i).filter((i) => sheetAt(...mid(areas[i])) === id), a = l.map((i) => areas[i]); return { id, name: NAMES[id] ?? 'The Underdrawing', areas: l, x0: Math.min(...a.map((q) => q.x0)) - 8, x1: Math.max(...a.map((q) => q.x1)) + 8, z0: Math.min(...a.map((q) => q.z0)) - 8, z1: Math.max(...a.map((q) => q.z1)) + 8 }; });
/** How many places there are to find. The Margin isn't one: it's what's left round the edge. */
export const PLACES = sheets.reduce((n, q) => n + q.areas.length, 0);
export const CELL = 0.5;

export class Atlas {
  private way: Way | null; /** Every bit of floor, by the place it's part of: across, along, up. */ readonly cells: P3[][] = areas.map(() => []); ready = false;
  constructor() {
    const all = CHAPTERS.map((c) => c.k as string); this.way = new Way(plan(gates.map((g) => g.id), all), [START.x, START.y, START.z], null, all);
    // some of it's only got to by jumping
    for (const p of [...lamps, ...items]) this.way.also([p.x, p.y, p.z]); for (const f of fogs) { this.way.also(f.at); this.way.also(f.to); } for (const p of pictures) { this.way.also(p.at); this.way.also(p.to); } this.way.also(TURN.to); for (const l of leaves) this.way.also([(l.x0 + l.x1) / 2, l.y, (l.z0 + l.z1) / 2]);
  }
  /** Gets on with it, for so many milliseconds. */
  work(ms: number): boolean {
    if (!this.way) return true; if (!this.way.work(ms)) return false; const all = [...this.way.cells()].filter((b) => sheetAt(b.x, b.z)).map((b) => ({ i: Math.round(b.x / CELL), j: Math.round(b.z / CELL), x: b.x, y: b.y, z: b.z, a: areaAt(b.x, b.z) })), by = new Map<number, typeof all>(), K = (i: number, j: number): number => (i + 2000) * 65536 + j + 2000;
    for (const c of all) { const k = K(c.i, c.j); if (!by.has(k)) by.set(k, []); by.get(k)!.push(c); }
    // what's in between two places belongs to whichever you'd be coming from; and a door's the end of it, so nothing behind one's given away
    const door = (c: { x: number; y: number; z: number }): boolean => [...gates, ...fogs].some(({ box: q }) => c.x > q.x0 - 0.3 && c.x < q.x1 + 0.3 && c.z > q.z0 - 0.3 && c.z < q.z1 + 0.3 && c.y > q.y0 - 1 && c.y < q.y1), q = all.filter((c) => c.a >= 0 && sheetAt(...mid(areas[c.a]))); for (let n = 0; n < q.length; n++) { const c = q[n]; if (door(c)) continue; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const o of by.get(K(c.i + di, c.j + dj)) ?? []) if (o.a < 0 && Math.abs(o.y - c.y) < 1.2) { o.a = c.a; q.push(o); } }
    for (const c of all) if (c.a >= 0) this.cells[c.a].push([c.i, c.j, c.y]);
    this.way = null; return (this.ready = true);
  }
}
/** Somewhere to put your finger: a lamp that's lit, or a door that's got some on the far side of it. */
export interface Stop { k: 'lamp' | 'door'; id: string; name: string; /** Whose floor it's on; or, for a door, the page it turns to. */ to: string; n: number; x: number; z: number }
/** Everything on that page you could go to from it. */
export function stops(lit: readonly string[], page: string): Stop[] {
  const on = (id: string): number => lamps.filter((l) => lit.includes(l.id) && sheetAt(l.x, l.z) === id).length, out: Stop[] = lamps.filter((l) => lit.includes(l.id) && sheetAt(l.x, l.z) === page).map((l) => ({ k: 'lamp', id: l.id, name: l.name, to: areas[areaAt(l.x, l.z)]?.name ?? '', n: 0, x: l.x, z: l.z }));
  for (const p of pictures) { const to = sheetAt(p.to[0], p.to[2]), n = to && to !== page && sheetAt(p.at[0], p.at[2]) === page ? on(to) : 0; if (n) out.push({ k: 'door', id: p.id, name: sheets.find((q) => q.id === to)!.name, to, n, x: p.at[0], z: p.at[2] }); } return out;
}
/** The one you'd mean, if you pushed that way from here: near, and more or less in line. Right on the page is west. */
export function steer(l: readonly Stop[], x: number, z: number, right: number, up: number): Stop | null {
  let best: Stop | null = null, bd = Infinity; for (const q of l) { const a = x - q.x, b = q.z - z, d = Math.hypot(a, b); if (d < 0.5) continue; const on = (a * right + b * up) / d; if (on < 0.38) continue; const w = d * (1 + (1 - on) * 2.4); if (w < bd) { bd = w; best = q; } } return best;
}
/** Puts somewhere on the map. True if it wasn't already. */
export function find(s: Save, i: number): boolean { const a = areas[i]; if (!a || !sheetAt(...mid(a))) return false; const id = areaId(a); if (s.found.includes(id)) return false; s.found.push(id); return true; }
/** Somebody who was here before there was a map: works out where he must have been. */
export function remember(s: Save): void {
  if (s.found.length || !s.lit.length && !s.downed.length) return; const at = (x: number, z: number): void => void find(s, areaAt(x, z)); at(START.x, START.z);
  for (const l of lamps) if (s.lit.includes(l.id)) at(l.x, l.z); for (const i of items) if (s.items.includes(i.id)) at(i.x, i.z); for (const n of notes) if (s.read.includes(`${n.x},${n.z}`)) at(n.x, n.z); for (const g of gates) if (s.open.includes(g.id) && g.shut) at(g.shut.x, g.shut.z);
  for (const c of CHAPTERS) if (s.downed.includes(c.k)) { const g = goalOf(c), d = doorOf(c), f = fogs.find((q) => q.k === (c.k as Kind)); at(g[0], g[2]); at(d[0], d[2]); if (f) at(f.to[0], f.to[2]); } s.drawn = [...s.found];
}
/** The first of them's just the other side of a gate that won't open from here. So: the next corner of the long way round. */
function round(x: number, z: number): P3 { return z > 48 && x < 13 ? goalOf(CHAPTERS[0]) : z > 58 && x < 30.5 && x > 12 ? [13, 3, 66] : z > 57 && x > 30 ? [30, 9, 68.5] : x > 54 ? [61, 9, 59] : x > 15 ? [61, 3, 45] : [17, 3, 39]; }
/** Which way the needle points: the door of wherever he's off to, until he's through it; then whoever's at the end of it. If he's in some other picture altogether, the way out. */
export function bearing(c: Chapter, x: number, z: number, open: readonly string[] = []): P3 | null {
  const goal = c.k === 'proof' && !open.includes('gate') ? round(x, z) : goalOf(c), home = zones.find((q) => q.id !== 'hub' && inside({ x: goal[0], z: goal[2] }, q)), want = home && (c.gate || c.picture) && !inside({ x, z }, home) ? doorOf(c) : goal, me = sheetAt(x, z); if (!me) return null; if (sheetAt(want[0], want[2]) === me) return want;
  const l = pictures.filter((p) => sheetAt(p.at[0], p.at[2]) === me && sheetAt(p.to[0], p.to[2]) === 'main').sort((a, b) => Math.hypot(a.at[0] - x, a.at[2] - z) - Math.hypot(b.at[0] - x, b.at[2] - z)); return l[0]?.at ?? null;
}
