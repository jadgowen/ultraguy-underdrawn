// Boxes, and bodies moving among them. No Three.js: the tests walk the level with it.
export interface Box { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; id?: string; off?: boolean; cam?: boolean; /** Made to be jumped up on. */ hop?: boolean; /** Not flat, or not square: how high the top of it is just there, or nothing if there isn't any of it there. */ top?: (x: number, z: number) => number | null; /** ...and how thick it is under that, if it isn't solid all the way down to `y0`. */ th?: number }
export interface Body { x: number; y: number; z: number; vy: number; r: number; h: number; grounded: boolean; /** In the air: nothing with a top higher than this can be got on to, unless it's made for it. Otherwise he'd be over every wall. */ lim?: number }
export const CLIMB = 0.5;
export const STEP = 0.55;
/** How high the top of it is, there. */
const crown = (b: Box, x: number, z: number): number => (b.top ? b.top(x, z) ?? -Infinity : b.y1);
const sole = (b: Box, t: number): number => (b.th === undefined ? b.y0 : t - b.th);
const RIM = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.7854), Math.sin(i * 0.7854)])], TURNS = [0.5, -0.5, 1, -1, 1.4, -1.4];

export class World {
  private readonly grid = new Map<number, Box[]>();
  private static readonly C = 6;
  readonly boxes: Box[] = []; private shaped = false;
  /** `low`: in the way of your feet, but nobody's view. */
  add(b: Box, low = false): Box {
    if (!low) this.boxes.push(b); if (b.top) this.shaped = true; const c = World.C;
    for (let i = Math.floor(b.x0 / c); i <= Math.floor(b.x1 / c); i++) for (let j = Math.floor(b.z0 / c); j <= Math.floor(b.z1 / c); j++) { const k = i * 4096 + j; let l = this.grid.get(k); if (!l) this.grid.set(k, (l = [])); l.push(b); }
    return b;
  }
  private near(x: number, z: number): readonly Box[] { return this.grid.get(Math.floor(x / World.C) * 4096 + Math.floor(z / World.C)) ?? []; }
  /** The floor under a point: the highest top no more than a step above `y`. */
  floor(x: number, z: number, y: number, r = 0): number {
    let best = -Infinity;
    for (const [ox, oz] of r ? [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) for (const b of this.near(x + ox, z + oz)) if (!b.off && x + ox >= b.x0 && x + ox <= b.x1 && z + oz >= b.z0 && z + oz <= b.z1) { const t = crown(b, x + ox, z + oz); if (t <= y + STEP && t > best) best = t; }
    return best;
  }
  /** Is there room to stand there, that wide? */
  room(x: number, z: number, y: number, r: number, h = 1.6): boolean { const c = World.C, i0 = Math.floor((x - r) / c), i1 = Math.floor((x + r) / c), j0 = Math.floor((z - r) / c), j1 = Math.floor((z + r) / c); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const b of this.grid.get(i * 4096 + j) ?? []) { if (b.off || b.y1 <= y + STEP || b.y0 >= y + h) continue; if (b.top) { for (const [u, v] of RIM) { const px = x + u * r, pz = z + v * r; if (px < b.x0 || px > b.x1 || pz < b.z0 || pz > b.z1) continue; const t = crown(b, px, pz); if (t > y + STEP && sole(b, t) < y + h) return false; } continue; } const dx = x - Math.max(b.x0, Math.min(x, b.x1)), dz = z - Math.max(b.z0, Math.min(z, b.z1)); if (dx * dx + dz * dz < r * r) return false; } return true; }
  /** The first thing over your head, from `y` up. */
  ceil(x: number, z: number, y: number, r = 0): number { let best = Infinity; for (const [ox, oz] of r ? [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) for (const b of this.near(x + ox, z + oz)) if (!b.off && x + ox >= b.x0 && x + ox <= b.x1 && z + oz >= b.z0 && z + oz <= b.z1) { const t = b.top ? crown(b, x + ox, z + oz) : 0, u = b.top ? sole(b, t) : b.y0; if (t > -1e6 && u >= y - 0.05 && u < best) best = u; } return best; }
  /** Is he part of the way into something that isn't a box? */
  private snag(b: Body, x: number, z: number): boolean { for (const [u, v] of RIM) { const px = x + u * b.r, pz = z + v * b.r; for (const k of this.near(px, pz)) { if (!k.top || k.off || px < k.x0 || px > k.x1 || pz < k.z0 || pz > k.z1) continue; const t = crown(k, px, pz); if (t === -Infinity || (t <= b.y + STEP && (k.hop || b.lim === undefined || t <= b.lim)) || sole(k, t) >= b.y + b.h) continue; return true; } } return false; }
  /** Moves a body sideways, sliding along what it meets. */
  slide(b: Body, dx: number, dz: number): boolean {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (b.r * 0.6))); let hit = false;
    // over some steps: he could come down on that one and set off again, so he's as good as set off from there
    if (b.lim !== undefined) for (const k of this.near(b.x, b.z)) if (k.hop && !k.off && k.y1 + CLIMB > b.lim && k.y1 <= b.y + STEP && b.x >= k.x0 && b.x <= k.x1 && b.z >= k.z0 && b.z <= k.z1) b.lim = k.y1 + CLIMB;
    for (let i = 0; i < n; i++) {
      const wx = b.x, wz = b.z; b.x += dx / n; b.z += dz / n;
      for (let pass = 0; pass < 2; pass++) for (const [ox, oz] of [[0, 0], [b.r, 0], [-b.r, 0], [0, b.r], [0, -b.r]]) for (const k of this.near(b.x + ox, b.z + oz)) {
        if (k.off || k.top || (k.y1 <= b.y + STEP && (k.hop || b.lim === undefined || k.y1 <= b.lim)) || (k.y0 >= b.y + b.h)) continue;
        const cx = Math.max(k.x0, Math.min(b.x, k.x1)), cz = Math.max(k.z0, Math.min(b.z, k.z1)); const ex = b.x - cx, ez = b.z - cz, d2 = ex * ex + ez * ez;
        if (d2 >= b.r * b.r) continue; hit = true;
        if (d2 > 1e-8) { const d = Math.sqrt(d2), p = (b.r - d) / d; b.x += ex * p; b.z += ez * p; }
        else { const l = b.x - k.x0, r = k.x1 - b.x, u = b.z - k.z0, v = k.z1 - b.z, m = Math.min(l, r, u, v); if (m === l) b.x = k.x0 - b.r; else if (m === r) b.x = k.x1 + b.r; else if (m === u) b.z = k.z0 - b.r; else b.z = k.z1 + b.r; }
      }
      // round the side of something with no corners: whichever way's nearest to the way he was going
      if (this.shaped && this.snag(b, b.x, b.z)) { hit = true; if (!this.snag(b, wx, wz)) { const a = Math.atan2(b.z - wz, b.x - wx), l = Math.hypot(b.x - wx, b.z - wz); b.x = wx; b.z = wz; for (const o of TURNS) { const q = l * Math.cos(o), x = wx + Math.cos(a + o) * q, z = wz + Math.sin(a + o) * q; if (!this.snag(b, x, z)) { b.x = x; b.z = z; break; } } } }
    }
    return hit;
  }
  /** Gravity, and standing on things. Returns how fast it landed (0 if it didn't). */
  fall(b: Body, dt: number): number {
    const f = this.floor(b.x, b.z, b.y, b.r * 0.6);
    if (b.vy <= 0 && b.y <= f + (b.grounded ? 0.4 : 0.02)) { const v = -b.vy; b.y = f; b.vy = 0; const was = b.grounded; b.grounded = true; return was ? 0 : v; }
    b.grounded = false; b.vy -= 24 * dt; if (b.vy > 0 && b.y + b.h + b.vy * dt > this.ceil(b.x, b.z, b.y + b.h, b.r)) b.vy = 0; const ny = b.y + b.vy * dt; if (ny <= f && f > -1e6) { const v = -b.vy; b.y = f; b.vy = 0; b.grounded = true; return v; } b.y = ny; return 0;
  }
  /** How far along a ray (0..1) something's in the way; 1 if nothing is. */
  ray(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cam = false): number {
    let best = 1; const d = [bx - ax, by - ay, bz - az];
    const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), z0 = Math.min(az, bz), z1 = Math.max(az, bz);
    for (const b of this.boxes) {
      if (b.off || (cam && b.cam === false) || b.x0 > x1 || b.x1 < x0 || b.z0 > z1 || b.z1 < z0) continue; let t0 = 0, t1 = best;
      const o = [ax, ay, az], lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1]; let ok = true;
      for (let i = 0; i < 3 && ok; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < lo[i] || o[i] > hi[i]) ok = false; } else { let a = (lo[i] - o[i]) / d[i], c = (hi[i] - o[i]) / d[i]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) ok = false; } }
      if (ok && t0 < best) { if (!b.top) best = t0; else { const l = Math.hypot(d[0], d[1], d[2]), n = Math.max(1, Math.ceil(((t1 - t0) * l) / 0.2)); for (let i = 0; i <= n; i++) { const q = t0 + ((t1 - t0) * i) / n, y = ay + d[1] * q, t = crown(b, ax + d[0] * q, az + d[2] * q); if (y < t && y > sole(b, t)) { best = q; break; } } } }
    }
    return best;
  }
}
