// Which way round. The floor's walked outwards from wherever he is, a bit at a time, and everybody who can't see their way
// to him follows it back in. One search does for all of them, because they're all after the same person.
import { type Body, STEP, World } from '../world/collide';

export interface Pt { x: number; y: number; z: number }
const G = 0.5, SQ = Math.SQRT2, /** How far they'll drop: it's what their feet will do. */ DROP = 1.6, /** What it costs to pretend there's a way up when there isn't. */ NO = 500;
interface Cell { i: number; j: number; y: number; c: number; by: Cell | null; done: boolean }
const key = (i: number, j: number, y: number): number => ((i + 4000) * 65536 + j + 4000) * 64 + ((Math.round(y / 0.9) % 64) + 64) % 64;

/** Every way in to somewhere, for somebody so wide. */
export class Field {
  private readonly at = new Map<number, Cell>(); private heap: Cell[] = []; done = false; n = 0;
  constructor(private readonly w: World, readonly to: Pt, readonly r: number, private readonly reach = 45) { const i = Math.round(to.x / G), j = Math.round(to.z / G); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const y = w.floor((i + a) * G, (j + b) * G, to.y); if (y > to.y - 1.2) this.push(i + a, j + b, y, Math.hypot(a, b) * G, null); } }
  private push(i: number, j: number, y: number, c: number, by: Cell | null): void {
    const k = key(i, j, y), o = this.at.get(k); if (o && (o.done || o.c <= c)) return; const n: Cell = { i, j, y, c, by, done: false }; this.at.set(k, n); const h = this.heap; h.push(n); let a = h.length - 1; while (a > 0) { const p = (a - 1) >> 1; if (h[p].c <= n.c) break; h[a] = h[p]; a = p; } h[a] = n;
  }
  private pop(): Cell { const h = this.heap, top = h[0], n = h.pop()!; if (h.length) { let a = 0; for (;;) { let b = a * 2 + 1; if (b >= h.length) break; if (b + 1 < h.length && h[b + 1].c < h[b].c) b++; if (h[b].c >= n.c) break; h[a] = h[b]; a = b; } h[a] = n; } return top; }
  /** Goes on with it, until there's an answer for everybody who wants one. */
  work(ms: number, want: readonly Pt[]): boolean {
    const t = performance.now(); let k = 0; while (!this.done) {
      if (!this.heap.length || this.n > 16000) { this.done = true; break; } if (k++ % 32 === 0 && k > 1) { if (this.n % 256 < 32 && want.length && want.every((p) => this.cell(p))) { this.done = true; break; } if (performance.now() - t > ms) break; }
      const c = this.pop(); if (c.done || this.at.get(key(c.i, c.j, c.y)) !== c) continue; c.done = true; this.n++;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        if (!a && !b) continue; const i = c.i + a, j = c.j + b, x = i * G, z = j * G; if (Math.abs(x - this.to.x) > this.reach || Math.abs(z - this.to.z) > this.reach) continue;
        for (const top of [c.y + DROP - STEP, c.y - 0.02]) { const y = this.w.floor(x, z, top); if (!Number.isFinite(y)) break; if (!this.w.room(x, z, y, this.r)) { if (top > c.y) continue; break; }
          if (y < c.y - STEP) { if (c.y - y < 7 && !(a && b)) this.push(i, j, y, c.c + NO, c); break; }
          if (a && b && !(this.w.room(x, c.j * G, y, this.r * 0.8) && this.w.room(c.i * G, z, y, this.r * 0.8))) break;
          this.push(i, j, y, c.c + G * (a && b ? SQ : 1) * (this.w.room(x, z, y, this.r + 0.35) ? 1 : 1.7) * (this.edge(x, z, y) ? 2.6 : 1), c); break; }
      }
    } return this.done;
  }
  /** Too near the side of something for comfort. */
  private edge(x: number, z: number, y: number): boolean { const e = this.r; return this.w.floor(x + e, z, y) < y - DROP || this.w.floor(x - e, z, y) < y - DROP || this.w.floor(x, z + e, y) < y - DROP || this.w.floor(x, z - e, y) < y - DROP; }
  cell(p: Pt): Cell | null { const i = Math.round(p.x / G), j = Math.round(p.z / G); let best: Cell | null = null; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const dy of [0, 0.9, -0.9]) { const c = this.at.get(key(i + a, j + b, p.y + dy)); if (c?.done && c.y - p.y < STEP && p.y - c.y < 0.75 && (!best || c.c + Math.hypot(c.i * G - p.x, c.j * G - p.z) * 1.5 < best.c + Math.hypot(best.i * G - p.x, best.j * G - p.z) * 1.5)) best = c; } return best; }
  /** Everywhere it's got to, and how far off that is. */
  ways(): (Pt & { c: number })[] { return [...this.at.values()].filter((c) => c.done).map((c) => ({ x: c.i * G, y: c.y, z: c.j * G, c: c.c })); }
  /** How far round it is from there. */
  far(p: Pt): number { return this.cell(p)?.c ?? Infinity; }
  /** Where to head for, from there: as far along it as you could walk to in a straight line. */
  next(b: Body, slow = false): Pt | null {
    const c = this.cell(b); if (!c) return null; let q: Cell = c, out: Pt = { x: c.i * G, y: c.y, z: c.j * G }; if (slow) return Math.hypot(out.x - b.x, out.z - b.z) < 0.18 && c.by ? { x: c.by.i * G, y: c.by.y, z: c.by.j * G } : out; if (Math.hypot(out.x - b.x, out.z - b.z) < 0.35 && c.by) out = { x: c.by.i * G, y: c.by.y, z: c.by.j * G };
    for (let n = 1; q.by && n <= 12; n++) { if (q.c - q.by.c > NO / 2) break; q = q.by; const p = { x: q.i * G, y: q.y, z: q.j * G }; if ((n < 4 || n % 3 === 0) && clear(this.w, b, p, this.r)) out = p; } return out;
  }
}
/** Could you walk it, straight there, and not have to think about it? */
export function clear(w: World, a: Pt, b: Pt, r: number): boolean {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(d / 0.4)); const px = d > 0.01 ? (dz / d) * r * 0.7 : 0, pz = d > 0.01 ? (-dx / d) * r * 0.7 : 0; let y = a.y; for (let i = 1; i <= n; i++) { const x = a.x + (dx * i) / n, z = a.z + (dz * i) / n, f = w.floor(x, z, y); if (f < y - DROP || !w.room(x, z, f, r * 0.85)) return false; if (i < n && (w.floor(x + px, z + pz, f) < f - DROP || w.floor(x - px, z - pz, f) < f - DROP)) return false; y = f; } return Math.abs(y - b.y) < 1;
}
/** Somewhere to put your foot, all the way to there: a step at a time, so a staircase is a staircase and not a wall, or a hole. */
export function ahead(w: World, b: Body, a: number, d: number, drop = 1): boolean { const n = Math.ceil(d / 0.25); let y = b.y; for (let i = 1; i <= n; i++) { const x = b.x + (Math.sin(a) * d * i) / n, z = b.z + (Math.cos(a) * d * i) / n, f = w.floor(x, z, y); if (f < y - drop || !w.room(x, z, f, b.r * 0.7)) return false; y = f; } return true; }
/** How far down's not worth thinking about, if it's on the way. */ export const HOP = DROP + 0.4;
/** Which way to put it, if that's the way he'd like to go: sideways round what's in the way, and not off anything. */
export function footing(w: World, b: Body, dir: number, side: number, drop = 1): number | null {
  /* hanging on by his heels: he may as well get down */ const u = b.y - w.floor(b.x, b.z, b.y); if (u > drop && u < 4) drop = u + 0.1;
  for (const o of [0, 0.6, -0.6, 1.2, -1.2]) if (ahead(w, b, dir + o * side, b.r + 0.4, drop)) return dir + o * side;
  for (const o of [0, 0.9, -0.9]) { const a = dir + o * side; if (w.floor(b.x + Math.sin(a) * 0.3, b.z + Math.cos(a) * 0.3, b.y) > b.y - drop && w.floor(b.x + Math.sin(a) * (b.r + 0.5), b.z + Math.cos(a) * (b.r + 0.5), b.y) > b.y - drop) return a; } return null;
}
/** What each of them remembers about getting there. */
interface Mind { t: number; ok: boolean; to: Pt | null; ax: number; az: number; jam: number; force: number; home: Field | null }
const SIZES = [0.42, 0.85];

export class Paths {
  private readonly now: (Field | null)[] = [null, null]; private readonly next: (Field | null)[] = [null, null]; private readonly want: Pt[][] = [[], []]; private readonly age = [9, 9]; private readonly idle = [0, 0]; private minds = new WeakMap<object, Mind>(); private homes: { f: Field; p: Pt }[] = [];
  constructor(private readonly w: World) {}
  clear(): void { this.now.fill(null); this.next.fill(null); this.want.forEach((q) => (q.length = 0)); this.age.fill(9); this.minds = new WeakMap(); this.homes.length = 0; }
  private mind(o: object): Mind { let m = this.minds.get(o); if (!m) this.minds.set(o, (m = { t: Math.random() * 0.2, ok: true, to: null, ax: 0, az: 0, jam: 0, force: 0, home: null })); return m; }
  /** Once a frame: gets on with whatever's been asked for. `at`: him, and the floor he's on. */
  update(dt: number, at: Pt, ms = 1.2): void {
    for (let s = 0; s < 2; s++) { this.age[s] += dt; const l = this.want[s]; this.idle[s] = l.length ? 0 : this.idle[s] + dt; if (this.idle[s] > 3) { this.now[s] = this.next[s] = null; continue; }
      if (l.length && !this.next[s] && (!this.now[s] || this.age[s] > 1.5 || (this.age[s] > 0.3 && Math.hypot(this.now[s]!.to.x - at.x, this.now[s]!.to.z - at.z) + Math.abs(this.now[s]!.to.y - at.y) > 1.2))) this.next[s] = new Field(this.w, { x: at.x, y: at.y, z: at.z }, SIZES[s]);
      /* it's got to be got on with every frame, whether or not anybody's asked again since */ const f = this.next[s]; if (!f) l.length = 0; else if (f.work(ms, l)) { this.now[s] = f; this.next[s] = null; this.age[s] = 0; l.length = 0; } else if (l.length > 24) l.splice(0, l.length - 24); }
    const h = this.homes[0]; if (h?.f.work(ms, [h.p])) this.homes.shift();
  }
  /** Which way to walk to get to him; or nothing, if it's plain enough. `far`: how long it is, by the way you'd have to go. */
  way(o: object, b: Body, at: Pt, dt: number, moving: boolean): { a: number; far: number } | null {
    const m = this.mind(o), s = b.r > 0.66 ? 1 : 0; m.force -= dt; if ((m.t -= dt) < 0) { m.t = 0.22 + Math.random() * 0.1;
      // been trying to get somewhere, and hasn't
      if (moving && Math.hypot(b.x - m.ax, b.z - m.az) < 0.12) { if (++m.jam >= 3) { m.force = 2; m.jam = 0; } } else m.jam = 0; m.ax = b.x; m.az = b.z;
      m.ok = m.force <= 0 && clear(this.w, b, at, Math.min(b.r, SIZES[s])); if (!m.ok) { this.want[s].push({ x: b.x, y: b.y, z: b.z }); m.to = this.now[s]?.next(b, m.force > 0) ?? null; } }
    if (m.ok || !m.to) return null; if (Math.hypot(m.to.x - b.x, m.to.z - b.z) < (m.force > 0 ? 0.15 : 0.3)) m.t = 0; const far = this.now[s]?.far(b) ?? Infinity; return { a: Math.atan2(m.to.x - b.x, m.to.z - b.z), far };
  }
  /** And back to where he'd been standing. */
  back(o: object, b: Body, to: Pt, dt: number): number {
    const m = this.mind(o); if ((m.t -= dt) < 0) { m.t = 0.3; m.ok = clear(this.w, b, to, b.r); if (!m.ok && (!m.home || Math.hypot(m.home.to.x - to.x, m.home.to.z - to.z) > 0.1)) { m.home = new Field(this.w, { ...to }, SIZES[b.r > 0.66 ? 1 : 0], 70); this.homes.push({ f: m.home, p: { x: b.x, y: b.y, z: b.z } }); } m.to = m.ok ? null : m.home?.next(b) ?? null; if (m.ok) m.home = null; }
    const q = m.to ?? to; return Math.atan2(q.x - b.x, q.z - b.z);
  }
}
