// Where each of them is waiting, and no two of them the same shape. Every one of these used to be a square with a floor in it.
// They're measured from the middle of the floor, facing the way you come in: u's across, v's on (you're at the bottom of it), h's up from the floor.
// Whoever draws things on the floor asks how high it is there: see `drape` in fx.ts. None of them has a step you couldn't walk up.
import { fogs, type Kind, type Mat, solids, spawns } from '../kit';
import { flat, hill, type P2 } from '../shapes';

export interface Arena { k: Kind; name: string; zone: string; x: number; y: number; z: number; /** Half as wide, and half as long, the way you're facing. */ w: number; d: number; x0: number; x1: number; z0: number; z1: number }
export const arenas: Arena[] = [];
interface Pen {
  W: number; D: number; /** How far across the door is. */ door: number;
  /** A wall round the outside, with this much of a gap in the middle of it: the shapes are put on top of one another, and each has to be all in view from the middle. */ round(h: number, m: Mat, ...shapes: P2[][]): void;
  /** Something you can walk up on. */ step(p: P2[], h: number, m: Mat): void; /** Something you can't, and can get behind. */ block(p: P2[], h: number, m: Mat, from?: number): void; /** Ground. Nought by the door. */ ground(m: Mat, h: (u: number, v: number) => number): void;
}
const TAU = Math.PI * 2, PI = Math.PI;
const rect = (u: number, v: number, w: number, d: number, deg = 0): P2[] => { const c = Math.cos((deg * PI) / 180), s = Math.sin((deg * PI) / 180); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]): P2 => [u + a * c - b * s, v + a * s + b * c]); };
const disc = (u: number, v: number, r: number, n = Math.max(12, Math.ceil(r * 5)), a0 = 0): P2[] => Array.from({ length: n }, (_, i): P2 => [u + Math.cos(a0 + (i / n) * TAU) * r, v + Math.sin(a0 + (i / n) * TAU) * r]);
const blob = (u: number, v: number, r: number, seed: number, by = 0.16): P2[] => Array.from({ length: 30 }, (_, i): P2 => { const a = (i / 30) * TAU, q = r * (1 + by * (0.6 * Math.sin(a * 2 + seed) + 0.4 * Math.sin(a * 5 + seed * 2.3))); return [u + Math.cos(a) * q, v + Math.sin(a) * q]; });
const bend = (r0: number, r1: number, a0: number, a1: number, n = 26): P2[] => { const on = (r: number, i: number): P2 => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * r, Math.sin(a) * r]; }; return [...Array.from({ length: n + 1 }, (_, i) => on(r1, i)), ...Array.from({ length: n + 1 }, (_, i) => on(r0, n - i))]; };
const ease = (k: number): number => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
/** How far out it goes from the middle, that way. */
const reach = (p: readonly P2[], a: number): number => { const c = Math.cos(a), s = Math.sin(a); let best = 0; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length], ex = bx - ax, ey = by - ay, q = c * ey - s * ex; if (Math.abs(q) < 1e-9) continue; const t = (ax * ey - ay * ex) / q, k = (ax * s - ay * c) / q; if (t > best && k >= -1e-6 && k <= 1 + 1e-6) best = t; } return best; };

const PLANS: Partial<Record<Kind, [string, (p: Pen) => void]>> = {
  // Down the edge of a ruler, in and out of the marks.
  rule: ['The Graduations', (p) => { for (const k of [-1, 1]) for (const [i, v] of [-9, -4.5, 0, 4.5, 9].entries()) { const l = i % 2 ? 6.6 : 4.2; p.block(rect(k * (p.W - l / 2), v, l, 1), 2.4, 'pale'); } }],
  // The well in a paintbox: it all runs down into the middle.
  bleed: ['The Mixing Well', (p) => { p.ground('sand', (u, v) => 2.3 * ease((Math.hypot(u, v) - 9.5) / 6)); p.step(blob(-1, 1, 3.4, 2), 0.3, 'wash1'); }],
  // He's been reading. He never puts anything back.
  lamp: ['The Unmade Desk', (p) => { p.step(rect(0, 10.6, p.W * 2 - 0.4, 6.4), 0.45, 'wood'); for (const [i, [u, v, a, n]] of [[-7.4, -5, 14, 4], [7.8, -4, -20, 5], [-8, 4.6, -9, 5], [7.2, 4.4, 24, 3]].entries()) for (let j = 0; j < n; j++) p.block(rect(u + Math.sin(i * 3 + j * 2.1) * 0.12, v + Math.cos(i + j * 1.7) * 0.12, 2.9 - (j % 2) * 0.3, 2.2 - (j % 3) * 0.15, a + Math.sin(i * 2 + j * 2.6) * 9), (j + 1) * 0.66, (['red', 'cobalt', 'green', 'yell'] as const)[(i + j * 3) % 4], j * 0.66); }],
  // Where the model stands, and what everybody's been drawing instead.
  sitter: ['The Life Class', (p) => { p.round(2.6, 'dark', disc(0, 0, 14.6, 8, PI / 8)); p.step(disc(0, 3, 5, 30), 0.25, 'wood'); p.step(disc(0, 3, 3.9, 26), 0.5, 'rug'); for (const [u, v] of [[-8.6, -3.4], [8.6, -3.4], [-8.8, 7], [8.8, 7]]) p.block(rect(u, v, 1.6, 1.6, u * 4), 1.5, 'pale'); }],
  // Every page he'd done, one on top of the other, and none of them straight.
  tween: ['The Stack', (p) => { p.step(rect(0, 2.4, 24, 22, 11), 0.2, 'page'); p.step(rect(0.6, 2.6, 18, 17, -14), 0.4, 'pale'); p.step(rect(-0.4, 2.8, 12, 11.4, 27), 0.6, 'page'); }],
  // The dial, and what's under your finger.
  phone: ['The Dial', (p) => { p.step(disc(0, 0, 4.4), 0.4, 'dark'); /* in the holes: and one of them's been left out, or you'd walk straight into it */ for (let i = 0; i < 10; i++) { const a = 0.9 + i * 0.52; if (i !== 4) p.block(disc(Math.sin(a) * 9.2, Math.cos(a) * 9.2, 1.05, 18), i % 3 === 0 ? 1.9 : 1.2, 'dark'); } }],
  // One sheet, with the corners folded in.
  king: ['The Folded Court', (p) => { const c = 10; p.round(1.2, 'page', [[-p.W, -p.D + c], [-p.W + c, -p.D], [p.W - c, -p.D], [p.W, -p.D + c], [p.W, p.D - c], [p.W - c, p.D], [-p.W + c, p.D], [-p.W, p.D - c]]); }],
  // The strings at the front, the brass behind them, and the drums where they can't do any harm.
  maestro: ['The Pit', (p) => { p.step(disc(0, -1, 2.2, 24), 0.35, 'damask'); p.step(bend(9.6, 13, -0.12, PI + 0.12), 0.45, 'wood'); p.step(bend(13, 25, -0.12, PI + 0.12), 0.9, 'dark'); for (const a of [0.5, 1.05, PI - 1.05, PI - 0.5]) p.block(rect(Math.cos(a) * 14.9, Math.sin(a) * 14.9, 1.5, 0.5, (a * 180) / PI + 90), 2.2, 'dark'); }],
  // Not on any chart. It's got a coast, and a hill, and two rocks that somebody was warned about.
  dragon: ['The Last Island', (p) => { p.round(1.1, 'mapsea', blob(0, 0, 16.2, 1.7, 0.2)); p.step(blob(-7.5, -3.4, 3.8, 3), 0.45, 'sand'); p.step(blob(-7.8, -3.2, 2.2, 5), 0.9, 'sand'); for (const [u, v, r, h] of [[8.4, -4.6, 1.7, 3], [9.2, 7.4, 1.4, 2.2]]) p.block(blob(u, v, r, u), h, 'stone'); }],
  // Somebody was building something, and was called in for their tea.
  poser: ['The Building Blocks', (p) => { for (const [u, v, w, h, a, m] of [[-9.4, -5.4, 3.4, 2, 0, 'red'], [9.8, -1, 3.4, 3.4, 0, 'cobalt'], [-9.6, 8.6, 3.4, 3.4, 0, 'yell'], [-13.4, 8.6, 3.4, 1.7, 0, 'green']] as const) p.block(rect(u, v, w, w, a), h, m); for (const [i, w] of [9, 6.2, 3.4].entries()) p.step(rect(9.6, 10.4, w, w), (i + 1) * 0.5, (['yell', 'red', 'cobalt'] as const)[i]); }],
  // Round and round. There's a reel in the way.
  editor: ['Round the Reel', (p) => { p.round(1.8, 'dark', disc(0, 0, 16.2)); p.step(disc(0, -0.4, 5), 0.3, 'dark'); p.block(disc(0, -0.4, 3.7), 1.5, 'film'); }],
  // They'd landed there before you came in.
  p2: ['Game in Progress', (p) => { const c = 4.25, on = (l: number[][], h: number, m: Mat): void => l.forEach(([i, j]) => p.block(rect((i - 3.5) * c, (j - 3.5) * c, c - 0.1, c - 0.1), h, m)); on([[0, 0], [0, 1], [1, 0]], 4.2, 'cobalt'); on([[7, 0], [6, 0]], 4.2, 'red'); on([[0, 7], [0, 6], [0, 5]], 4.2, 'yell'); on([[7, 7], [6, 7], [7, 6], [7, 5]], 4.2, 'green'); on([[1, 3]], 2.1, 'red'); on([[5, 2]], 2.1, 'yell'); }],
  // First class, second class, and the ones they're never going to deliver.
  postmaster: ['The Sorting Floor', (p) => { for (const k of [-1, 1]) for (const [v, l, o] of [[-7.4, 8, 9.4], [-0.6, 6.4, 10.6], [6.4, 8, 9.4]]) p.block(rect(k * o, v, l, 1.5), 1.3, k < 0 ? 'wood' : 'enam'); }],
  // The top of the hill. He's had it to himself since the day after Boxing Day.
  thaw: ['King of the Hill', (p) => { p.ground('snow', (u, v) => 2 * ease(1 - Math.hypot(u, v - 2) / 12.5)); }],
  // Somebody bought him an arch, once, so that he'd have something to go through.
  goldfish: ['The Ornament', (p) => { p.ground('gravel', (u, v) => 0.5 * /* not over the top of the pebbles, or you'd never find them */ ease((Math.hypot(Math.abs(u) - 12, v + 0.3) - 1.6) / 2.4) * ease((v + p.D - 4) / 5) * (1 + Math.sin(u * 0.42 + 0.6) * Math.cos(v * 0.36))); for (const k of [-1, 1]) p.block(blob(k * 5, -4, 1.4, k + 2), 5.8, 'stone'); p.block(rect(0, -4, 12.6, 2.2), 7.1, 'stone', 5.7); for (const [u, v, r, h] of [[-12.4, 6, 2.1, 3], [12.8, 3.6, 1.7, 2.2]]) p.block(blob(u, v, r, u), h, 'ceram'); }],
  // Four panels, and you've to read them in the right order: up, and round, and off the end.
  punch: ['Four Panels', (p) => { const { W, D } = p; p.step([[0, 0], [W, -D], [W, D]], 0.5, 'yell'); p.step([[0, 0], [W, D], [-W, D]], 1, 'red'); p.step([[0, 0], [-W, D], [-W, -D]], 1.5, 'cobalt'); }],
  // A house, a tree and the sun. There isn't anything else.
  dad: ['Our House, By Me', (p) => { p.round(1, 'lawn', blob(0, 0, 18.4, 0.4, 0.05)); p.block([[8, -2.6], [13, -2.6], [13, 2.6], [8, 2.6]], 3, 'red'); p.block(rect(10.5, 0, 6, 1.2), 3.9, 'cobalt'); p.block(blob(-10.4, 0.4, 1.7, 1), 3.4, 'green'); p.step(disc(0, 13.6, 3, 9), 0.4, 'yell'); }],
  // Two rows, facing the front, and somewhere for whoever's in charge to look down from.
  teacher: ['Detention', (p) => { p.step(rect(0, 14.4, p.W * 2 - 0.4, 7), 0.45, 'wood'); for (const k of [-1, 1]) for (const v of [-10.5, -5, 0.5, 6]) p.block(rect(k * 15, v, 4.4, 1.7), 1.1, 'bench'); }],
  // It's high over there, and it's higher over here.
  weather: ['High Pressure', (p) => { p.round(0.9, 'mapsea', blob(0, 0, 18.4, 4, 0.12)); for (const [i, r] of [7.4, 5.2, 3].entries()) p.step(blob(-8, 3.4, r, 2, 0.1), (i + 1) * 0.4, (['lawn', 'sand', 'crumbs'] as const)[i]); for (const [i, r] of [5.4, 3.2].entries()) p.step(blob(9, -4.6, r, 5, 0.1), (i + 1) * 0.4, (['lawn', 'sand'] as const)[i]); }],
  // It wants straightening.
  hands: ['The Unmade Bed', (p) => { p.ground('linen', (u, v) => 0.75 * ease((v + p.D - 5) / 5) * ease((p.D - v) / 3) * Math.max(0, Math.sin((v + Math.sin(u * 0.22) * 2.2) * 0.62)) ** 1.5); for (const k of [-1, 1]) p.block(blob(k * 10.6, 14.4, 2.9, k, 0.1), 1.5, 'quilt'); }],
  // Two pieces of paper, and the bit in between where they don't quite meet.
  cut: ['The Join', (p) => { const { W, D } = p, n = 6; p.round(1.7, 'cork', [[-n, 0], [-W, -9], [-W, -D], [W, -D], [W, -9], [n, 0], [W, 9], [W, D], [-W, D], [-W, 9]]); }],
  // Everybody's supposed to be sitting at it.
  chair: ['The Table', (p) => { p.step(rect(0, -1.6, 7.6, 14.8), 0.45, 'walnut'); p.step(rect(0, -1.6, 5.6, 12.8), 0.9, 'baize'); for (const k of [-1, 1]) for (const v of [-10, 10]) p.block(disc(k * 11.6, v, 1.1, 20), 4.6, 'panel'); }],
  // Three houses, or a hotel.
  house: ['Fully Developed', (p) => { const c = 4.5, at = (i: number, j: number, w: number, h: number, m: Mat): void => p.block(rect((i - 3.5) * c, (j - 3.5) * c, w, w), h, m); for (const [i, j] of [[0, 0], [7, 0], [0, 7], [7, 7]]) at(i, j, c - 0.1, 3.6, 'red'); for (const [i, j] of [[1, 3], [6, 2], [2, 6]]) at(i, j, 2.8, 2.2, 'green'); }],
  // Soft walls, so that none of it gets out.
  voice: ['The Dead Room', (p) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.block(rect(Math.cos(a) * 10.8, Math.sin(a) * 10.8, 4.6, 0.9, (a * 180) / PI), 2.8, 'acoust'); } p.step(disc(0, 0, 3.4), 0.3, 'rug'); }],
  // He comes over the roofs.
  blimp: ['The Crossroads', (p) => { for (const i of [-1, 1]) for (const j of [-1, 1]) { p.block(rect(i * 15.9, j * 15.9, 4.1, 4.1), i * j > 0 ? 5 : 3.8, 'shopf'); p.step(rect(i * 15, j * 15, 6, 6), 0.2, 'pave'); } }],
};

for (const f of fogs) {
  const plan = PLANS[f.k]; if (!plan) continue; const [tx, ty, tz] = f.to, base = solids.filter((b) => b.y1 === ty && b.m !== 'none' && tx > b.x0 && tx < b.x1 && tz > b.z0 && tz < b.z1).sort((a, b) => (b.x1 - b.x0) * (b.z1 - b.z0) - (a.x1 - a.x0) * (a.z1 - a.z0))[0], zone = base.zone!;
  const x = (base.x0 + base.x1) / 2, z = (base.z0 + base.z1) / 2, s = Math.round(Math.sin(f.yaw)), c = Math.round(Math.cos(f.yaw)), side = s !== 0, W = (side ? base.z1 - base.z0 : base.x1 - base.x0) / 2, D = (side ? base.x1 - base.x0 : base.z1 - base.z0) / 2;
  const at = ([u, v]: P2): P2 => [x + u * c + v * s, z - u * s + v * c], back = (X: number, Z: number): P2 => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c], [door, inn] = back(tx, tz), o = { zone };
  const edge = (a: number): number => Math.min(W / Math.max(1e-6, Math.abs(Math.cos(a))), D / Math.max(1e-6, Math.abs(Math.sin(a))));
  plan[1]({ W, D, door,
    round: (h, m, ...shapes) => {
      const M = 3, lane: P2[] = [[door - M, -D], [door + M, -D], [M, 1], [-M, 1]], all = [...shapes, lane], a0 = Math.atan2(-D, door + M), a1 = Math.atan2(-D, door - M) + TAU, as = [a0, a1]; for (let i = 1; i < 150; i++) as.push(a0 + ((a1 - a0) * i) / 150); const into = (a: number): void => { while (a < a0) a += TAU; if (a > a0 && a < a1) as.push(a); };
      for (const q of all) for (const [u, v] of q) for (const e of [-1e-4, 1e-4]) into(Math.atan2(v, u) + e); for (const [u, v] of [[W, -D], [W, D], [-W, D], [-W, -D]]) into(Math.atan2(v, u)); as.sort((a, b) => a - b);
      const inn: P2[] = [], out: P2[] = []; for (const a of as) { const e = edge(a), r = Math.min(e - 0.06, Math.max(...all.map((q) => reach(q, a)))); inn.push([Math.cos(a) * r, Math.sin(a) * r]); out.unshift([Math.cos(a) * e, Math.sin(a) * e]); } /* no two in the same place: a wall that's got no width isn't facing any way at all */ const line = [...inn, ...out].filter((q, i, l) => { const n = l[(i + 1) % l.length]; return Math.hypot(q[0] - n[0], q[1] - n[1]) > 0.02; }); /* nor halfway along a straight bit */ for (let i = line.length - 1; i >= 0; i--) { const n = line.length, [ax, az] = line[(i + n - 1) % n], [bx, bz] = line[i], [cx, cz] = line[(i + 1) % n]; if (Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / (Math.hypot(cx - ax, cz - az) || 1) < 0.002) line.splice(i, 1); } const b = flat(zone, m, line.map(at), ty + h, h, [], o), top = b.top!; /* and nobody gets to stand on it, and look down on him */ solids.push({ m: 'none', zone, x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y0: ty + h - 0.02, y1: ty + h + 9, cam: false, top: (X, Z) => { const q = top(X, Z); return q === null ? null : q + 9; } });
    },
    step: (q, h, m) => { flat(zone, m, q.map(([u, v]): P2 => [Math.max(-W, Math.min(W, u)), Math.max(-D, Math.min(D, v))]).map(at), ty + h, h, [], { ...o, hop: true }); },
    block: (q, h, m, from = 0) => { flat(zone, m, q.map(at), ty + h, h - from, [], o); },
    ground: (m, h) => hill(zone, m, base.x0, base.x1, base.z0, base.z1, (X, Z) => ty + Math.max(0, h(...back(X, Z))) * ease((Math.hypot(back(X, Z)[0] - door, Math.max(0, back(X, Z)[1] - inn)) - 3.2) / 5), { ...o, plain: true }),
  });
  arenas.push({ k: f.k, name: plan[0], zone, x, y: ty, z, w: W, d: D, x0: base.x0, x1: base.x1, z0: base.z0, z1: base.z1 });
  // whoever was standing on the floor is standing on what's there now
  for (const e of spawns) if (Math.abs(e.y - ty) < 0.1 && e.x > base.x0 && e.x < base.x1 && e.z > base.z0 && e.z < base.z1) e.y = Math.max(ty, ...solids.filter((b) => b.top && b.y0 < ty + 2 && b.hop && e.x >= b.x0 && e.x <= b.x1 && e.z >= b.z0 && e.z <= b.z1).map((b) => b.top!(e.x, e.z) ?? -99));
}
/** Which one that's in, if it's in one. */
export const arenaAt = (x: number, z: number): Arena | undefined => arenas.find((a) => x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1);
/** Is there something there now, that there never used to be? */
export const built = (x: number, z: number): boolean => { const a = arenaAt(x, z); return !!a && solids.some((b) => b.top && b.zone === a.zone && [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].some(([u, v]) => (b.top!(x + u, z + v) ?? -99) > a.y + 0.02)); };
