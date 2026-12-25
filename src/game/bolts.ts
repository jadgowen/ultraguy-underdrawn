// What they throw. Everybody used to have the same red dart. Now it's whatever each of them would have had to hand, and
// it goes the way that one of those would go.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkMat } from '../render/ink';
import type { Audio } from '../core/audio';
import type { Kind } from '../world/kit';

type G = THREE.BufferGeometry; type Part = [color: string, glow: number, ...g: G[]];
/** How it holds itself: nose first; nose first and turning over; flat and spinning; end over end; or square on to you. */
type Hold = 'nose' | 'roll' | 'flat' | 'tumble' | 'face';
export interface Bolt {
  /** Of the usual speed. */ k?: number; /** Comes down again. */ g?: number; /** Goes out to the side, and in again. */ curve?: number; /** From side to side: how far round, how often. */ weave?: [number, number]; /** The same, but only ever one way or the other. */ zig?: [number, number]; /** Off the walls, so many times. */ bounce?: number; /** Turns to follow you, so much a second. */ home?: number; /** Comes back. */ back?: boolean;
  hold: Hold; spin?: number; /** Its light, and the bits of it. */ c: string; /** How many sorts. */ n?: number; make: (i: number) => Part[]; say: (a: Audio) => void; /** There's a line on the end of it. */ line?: string;
}
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): G => ni(new THREE.BoxGeometry(w, h, d).translate(x, y, z)), ell = (a: number, b: number, c: number, x = 0, y = 0, z = 0): G => ni(new THREE.SphereGeometry(1, 12, 9).scale(a, b, c).translate(x, y, z)), rod = (r0: number, r1: number, l: number, z = 0, n = 8): G => ni(new THREE.CylinderGeometry(r1, r0, l, n).rotateX(Math.PI / 2).translate(0, 0, z)), tor = (r: number, t: number): G => ni(new THREE.TorusGeometry(r, t, 6, 18));
/** Letters, out of blocks. */
const GLYPH: Record<string, string> = { A: '010101111101101', E: '111100110100111', K: '101101110101101', R: '110101110101101', X: '101101010101101', S: '011100010001110', M: '101111111101101', '!': '010010010000010', '?': '110001010000010', T: '111010010010010' };
export const letter = (c: string, s = 0.085, d = 0.09): G[] => [...GLYPH[c]].flatMap((b, i) => (b === '1' ? [box(s, s, d, ((i % 3) - 1) * s, (2 - Math.floor(i / 3)) * s)] : []));
const shape = (p: [number, number][], d: number): G => { const s = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))); return ni(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2)); };
const flatten = (g: G): G => g.rotateX(-Math.PI / 2);
const card = (back: string, pip: string) => (): Part[] => [['#f2ead6', 0.35, box(0.3, 0.02, 0.42)], [back, 0.7, box(0.25, 0.026, 0.37)], [pip, 0.9, ni(new THREE.CylinderGeometry(0.075, 0.075, 0.032, 4))]];
const letterbox = (seal: string) => (): Part[] => [['#efe4c8', 0.4, box(0.44, 0.025, 0.3)], ['#a89468', 0.2, box(0.24, 0.03, 0.012, -0.095, 0, 0.05).rotateY(0.62), box(0.24, 0.03, 0.012, 0.095, 0, 0.05).rotateY(-0.62)], [seal, 1.3, ni(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10))]];
const pellet = (c: string, hot: string) => (): Part[] => [[c, 2.2, ell(0.1, 0.1, 0.3)], [hot, 3, ell(0.055, 0.055, 0.16, 0, 0, 0.2)]];

/** By what it is. */
export const BOLTS = {
  // the ink side of things
  nib: { hold: 'nose', c: '#7a8cff', make: () => [['#dfe6f2', 0.75, shape([[0, 0.34], [0.085, 0.06], [0.055, -0.22], [-0.055, -0.22], [-0.085, 0.06]], 0.035).rotateX(Math.PI / 2)], ['#3a4cff', 1.8, ell(0.034, 0.034, 0.1, 0, 0, 0.27), rod(0.03, 0.03, 0.12, -0.26)]], say: (a) => a.swish(1.6) },
  petal: { hold: 'tumble', spin: 7, g: 9, c: '#ff7ab0', n: 2, make: (i) => [[i ? '#c04a86' : '#8a4ac0', 0.9, ell(0.14, 0.05, 0.22)], ['#ffd0e4', 0.9, ell(0.05, 0.06, 0.14, 0, 0, 0.05)]], say: (a) => a.play('splash', 0.3, 1.7) },
  cross: { hold: 'roll', spin: 9, c: '#ff2a1c', make: () => [['#b01208', 1.9, box(0.09, 0.46, 0.09).rotateZ(0.785), box(0.09, 0.46, 0.09).rotateZ(-0.785)]], say: (a) => a.scratch() },
  slug: { hold: 'nose', c: '#ff8030', make: pellet('#c8480c', '#ffd070'), say: (a) => a.play('chargeShot', 0.3, 1.2) },
  slugblue: { hold: 'nose', c: '#3f8cff', make: pellet('#1c48c0', '#b0dcff'), say: (a) => a.play('chargeShot', 0.3, 1.5) },
  guide: { hold: 'nose', k: 1.1, c: '#4a90ff', make: () => [['#2f6fe0', 1.6, rod(0.022, 0.022, 0.5, -0.05, 4), ni(new THREE.ConeGeometry(0.09, 0.2, 4).rotateX(Math.PI / 2).translate(0, 0, 0.26)), tor(0.12, 0.014).translate(0, 0, -0.02)]], say: (a) => a.play('glitch', 0.2, 1.8) },
  // paper
  plane: { hold: 'nose', weave: [0.2, 9], c: '#fff0c8', make: () => { const w = (s: number): G => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.36, s * 0.24, 0.05, -0.22, 0, 0, -0.18, 0, 0, 0.36, 0, 0, -0.18, 0, -0.12, -0.2], 3)); g.computeVertexNormals(); return g; }; return [['#efe6cc', 0.6, w(1), w(-1)], ['#d8482c', 1, box(0.02, 0.02, 0.4, 0, 0.01, 0.02)]]; }, say: (a) => a.play('whoosh', 0.25, 1.9) },
  playing: { hold: 'flat', spin: 16, curve: 0.45, c: '#ff5a40', make: card('#a82820', '#f2ead6'), say: (a) => a.swish(1.8) },
  chance: { hold: 'flat', spin: 13, curve: -0.5, c: '#ffb838', make: card('#e08a1c', '#7a1c10'), say: (a) => a.swish(1.5) },
  memo: { hold: 'tumble', spin: 3.4, k: 0.85, weave: [0.26, 9], c: '#fff4c8', make: () => [['#f0ecd8', 0.45, box(0.32, 0.014, 0.42)], ['#5a6478', 0.2, ...[0, 1, 2, 3].map((i) => box(0.23, 0.02, 0.022, 0, 0, 0.13 - i * 0.075))], ['#d8301c', 1, box(0.11, 0.022, 0.05, 0.07, 0, -0.16)]], say: (a) => a.play('whoosh', 0.3, 1.5) },
  post: { hold: 'flat', spin: 9, weave: [0.2, 9], c: '#ff8a58', make: letterbox('#c8301c'), say: (a) => a.play('whoosh', 0.3, 1.6) },
  recorded: { hold: 'flat', spin: 14, c: '#ff5038', make: letterbox('#e02818'), say: () => {} },
  parcel: { hold: 'tumble', spin: 8, c: '#ffb070', make: () => [['#b08850', 0.45, box(0.38, 0.28, 0.32)], ['#c8301c', 1, box(0.05, 0.29, 0.33), box(0.39, 0.29, 0.05)]], say: () => {} },
  cutout: { hold: 'face', weave: [0.2, 10], c: '#ffd070', n: 4, make: (i) => [[['#e8dcc0', '#d84a34', '#e0b030', '#3f78b8'][i], 0.5, box(0.37, 0.5, 0.03, 0, 0.0, -0.03)], [['#1c1820', '#f4ecd8', '#1c1820', '#f4ecd8'][i], 0.4, ...letter('RAKE'[i], 0.09, 0.05).map((g) => g.translate(0, 0, 0.02))]], say: (a) => a.play('crumble', 0.2, 2.2) },
  // things out of boxes, tins and tills
  boing: { hold: 'tumble', spin: 6, g: 15, bounce: 3, c: '#ff6a4a', n: 3, make: (i) => [[['#d83a28', '#e8b020', '#3f78d0'][i], 0.6, ell(0.16, 0.16, 0.16)], ['#f6ecd4', 0.6, tor(0.156, 0.022), ell(0.05, 0.05, 0.02, 0, 0, 0.15)]], say: (a) => a.pluck(0.35, 9) },
  cork: { hold: 'roll', spin: 14, k: 1.2, g: 5, c: '#ffc070', make: () => [['#c08a50', 0.5, rod(0.11, 0.085, 0.29)], ['#d8301c', 0.9, rod(0.113, 0.11, 0.05, -0.08)]], say: (a) => { a.thud(0.35); a.pluck(0.3, -5); } },
  pixel: { hold: 'face', zig: [0.5, 26], c: '#ff4ab8', make: () => [['#ff3a9c', 1.9, ...['010', '110', '011', '010', '110'].flatMap((r, j) => [...r].flatMap((b, i) => (b === '1' ? [box(0.095, 0.095, 0.095, (i - 1) * 0.1, (2 - j) * 0.1)] : [])))]], say: (a) => a.tone(980, 260, 0.14, 0.06, 'square') },
  slugtype: { hold: 'face', k: 1.15, c: '#ffe0a0', n: 4, make: (i) => [['#6a6e7a', 0.3, box(0.24, 0.34, 0.26, 0, 0.085, -0.14)], ['#ffe4b0', 1.3, ...letter('XTAM'[i], 0.062, 0.07)]], say: (a) => { a.clang(0.22, 2.4); a.count(0.1, true); } },
  snow: { hold: 'tumble', spin: 6, g: 9, c: '#d8ecff', make: () => [['#eef4ff', 0.6, ni(new THREE.IcosahedronGeometry(0.19, 1)), ell(0.09, 0.08, 0.09, 0.1, 0.1, 0.04)]], say: (a) => a.play('whoosh', 0.3, 1.1) },
  glass: { hold: 'tumble', spin: 12, k: 1.1, c: '#a8f0ff', n: 3, make: (i) => [['#bfe8f0', 0.95, shape(([[[0, 0.32], [0.13, -0.16], [-0.09, -0.12]], [[0.02, 0.24], [0.17, 0.02], [0.05, -0.24], [-0.12, -0.04]], [[-0.04, 0.3], [0.09, 0.05], [0.03, -0.28], [-0.1, 0]]] as [number, number][][])[i], 0.025)]], say: (a) => a.clang(0.2, 2.6) },
  pie: { hold: 'face', g: 8, c: '#ffe8c0', make: () => [['#a8adb8', 0.3, rod(0.17, 0.25, 0.09, -0.05, 16)], ['#fff4dc', 0.6, ell(0.23, 0.23, 0.1, 0, 0, 0.02), ...[0, 1, 2, 3, 4, 5].map((i) => ell(0.07, 0.07, 0.07, Math.cos(i * 1.047) * 0.16, Math.sin(i * 1.047) * 0.16, 0.06))], ['#d8201c', 1.2, ell(0.055, 0.055, 0.055, 0, 0, 0.14)]], say: (a) => a.swish(1.2) },
  bubble: { hold: 'tumble', spin: 1.2, g: -0.5, weave: [0.2, 5], c: '#a0e8ff', n: 2, make: (i) => { const r = i ? 0.24 : 0.17; return [['#6fc8e8', 0.8, tor(r, 0.022), tor(r, 0.022).rotateY(1.571), tor(r, 0.022).rotateX(1.571)], ['#f0fcff', 1.8, ell(r * 0.2, r * 0.2, r * 0.2, r * 0.5, r * 0.55, r * 0.45)]]; }, say: () => {} },
  // hot, loud, or sharp
  ember: { hold: 'tumble', spin: 8, g: 10, c: '#ff8a28', make: () => [['#2a1a18', 0.1, ni(new THREE.IcosahedronGeometry(0.15, 0))], ['#ff6a10', 2.4, ni(new THREE.OctahedronGeometry(0.165, 0)), ell(0.05, 0.05, 0.05, 0.1, 0.06, 0.05)]], say: (a) => a.gust(0.25, 0.3) },
  arc: { hold: 'roll', spin: 26, k: 1.3, c: '#ffe070', make: () => [['#ffd040', 2.8, ...([[-0.32, 0, -0.16, 0.1], [-0.16, 0.1, -0.02, -0.09], [-0.02, -0.09, 0.14, 0.08], [0.14, 0.08, 0.34, 0]] as const).map(([z0, y0, z1, y1]) => ni(new THREE.CylinderGeometry(0.022, 0.03, Math.hypot(z1 - z0, y1 - y0) + 0.03, 5).rotateX(Math.PI / 2 - Math.atan2(y1 - y0, z1 - z0)).translate(0, (y0 + y1) / 2, (z0 + z1) / 2)))]], say: (a) => a.play('zap', 0.3, 1.5) },
  note: { hold: 'face', weave: [0.28, 12], c: '#ffc860', make: () => [['#1c1822', 0.1, ell(0.125, 0.09, 0.07, -0.05, -0.17), box(0.03, 0.44, 0.035, 0.06, 0.05), shape([[0.06, 0.28], [0.23, 0.12], [0.19, -0.02], [0.17, 0.09], [0.06, 0.16]], 0.035)], ['#ffb840', 1.6, ell(0.145, 0.108, 0.045, -0.05, -0.17, -0.045), box(0.055, 0.46, 0.02, 0.06, 0.05, -0.03)]], say: (a) => a.pluck(0.4, 4 + Math.floor(Math.random() * 4) * 3) },
  bow: { hold: 'nose', k: 1.2, c: '#ffc890', make: () => [['#7a3a1c', 0.4, rod(0.02, 0.014, 0.95), box(0.035, 0.09, 0.07, 0, -0.045, -0.38)], ['#fff2d8', 1.1, box(0.012, 0.02, 0.8, 0, -0.075)]], say: (a) => a.pluck(0.4, 12) },
  reel: { hold: 'roll', spin: 0, curve: 0.4, c: '#ffe8b0', make: () => [['#4a4654', 0.25, tor(0.21, 0.03).rotateY(1.571), ni(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 14).rotateZ(1.571))], ['#ffd890', 1.6, ...[0, 1, 2, 3].map((i) => ell(0.04, 0.045, 0.045, 0, Math.sin(i * 1.571) * 0.095, Math.cos(i * 1.571) * 0.095))]], say: (a) => a.count(0.25, true) },
  sticks: { hold: 'tumble', spin: 15, c: '#fff0d0', make: () => [['#17141c', 0.1, box(0.09, 0.08, 0.56)], ['#f4ecd8', 0.9, ...[-0.2, 0, 0.2].map((z) => box(0.1, 0.09, 0.07, 0, 0, z).rotateX(0.0001))]], say: (a) => a.clang(0.25, 1.9) },
  needle: { hold: 'flat', spin: 20, c: '#ff6a50', make: () => [['#c8301c', 1.5, flatten(shape([[0, 0.38], [0.075, 0], [-0.075, 0]], 0.03))], ['#e8dcb8', 0.6, flatten(shape([[0, -0.38], [0.075, 0], [-0.075, 0]], 0.03)), ell(0.04, 0.035, 0.04)]], say: (a) => a.swish(1.7) },
  baton: { hold: 'tumble', spin: 17, back: true, c: '#ffe0a0', make: () => [['#dfe4ec', 0.5, rod(0.022, 0.022, 0.72)], ['#f0a020', 1.1, ell(0.07, 0.07, 0.07, 0, 0, 0.37), ell(0.05, 0.05, 0.05, 0, 0, -0.37)]], say: (a) => a.swish(1.1) },
  bang: { hold: 'face', k: 0.8, home: 0.7, c: '#ffe060', n: 2, make: (i) => [['#d8301c', 1.1, ...letter('!?'[i], 0.115, 0.09)], ['#fff4d8', 0.7, ...letter('!?'[i], 0.14, 0.05).map((g) => g.translate(0, 0, -0.05))]], say: (a) => a.squawk(0.25) },
  drop: { hold: 'nose', g: 9, c: '#6fc4ff', make: () => [['#3f8cc0', 0.8, ell(0.12, 0.12, 0.14), ni(new THREE.ConeGeometry(0.11, 0.26, 10).rotateX(-Math.PI / 2).translate(0, 0, -0.17))], ['#d8f4ff', 1.5, ell(0.04, 0.04, 0.05, 0.05, 0.07, 0.07)]], say: (a) => a.play('splash', 0.35, 1.5) },
  snips: { hold: 'flat', spin: 18, k: 1.05, c: '#ff9080', make: () => [['#c4ccd8', 0.55, ...[1, -1].map((s) => flatten(shape([[0, 0], [0.05, 0.06], [0.015, 0.36], [-0.03, 0.05]], 0.025)).rotateY(s * 0.42))], ['#c8301c', 1.1, ...[1, -1].map((s) => tor(0.075, 0.022).rotateX(1.571).translate(s * 0.09, 0, 0.14))]], say: (a) => a.clang(0.22, 2.2) },
  shade: { hold: 'tumble', spin: 5, home: 0.4, c: '#a070ff', make: () => [['#120c20', 0.1, ni(new THREE.IcosahedronGeometry(0.16, 1))], ['#8a50ff', 1.6, tor(0.19, 0.016), tor(0.19, 0.016).rotateY(1.571)]], say: (a) => a.play('whoosh', 0.35, 0.7) },
  // and the ones that have got hold of you
  stitch: { hold: 'nose', c: '#ffe8c0', line: '#e8dcc0', make: () => [['#d8dee8', 0.8, rod(0.022, 0.002, 0.42, 0.06), tor(0.04, 0.012).rotateY(1.571).scale(1, 0.8, 1.5).translate(0, 0, -0.19)]], say: (a) => a.swish(1.5) },
  hook: { hold: 'nose', c: '#ffc070', line: '#c8b078', make: () => [['#d8a040', 0.9, ni(new THREE.TorusGeometry(0.12, 0.024, 6, 14, 4.2).rotateY(1.571).translate(0, 0, 0.04)), rod(0.024, 0.024, 0.26, -0.18).translate(0, 0.12, 0)]], say: (a) => a.swish(1.3) },
  crook: { hold: 'roll', spin: 5, c: '#ff9ac0', line: '#e8a8c0', make: () => [['#c88048', 0.6, rod(0.026, 0.026, 0.42, -0.14), ni(new THREE.TorusGeometry(0.1, 0.026, 6, 12, 3.9).rotateY(1.571).translate(0, 0.1, 0.07))], ['#ff80b0', 1.1, ell(0.06, 0.045, 0.045)]], say: (a) => a.swish(1.4) },
} satisfies Record<string, Bolt>;
export type BoltId = keyof typeof BOLTS;

/** By who's throwing it. */
export const THROWS: Partial<Record<Kind, BoltId>> = { quill: 'nib', bloom: 'petal', doubt: 'cross', first: 'slug', eight: 'slugblue', tween: 'guide', crane: 'plane', knave: 'playing', house: 'chance', clerk: 'memo', postie: 'post', postmaster: 'recorded', ransom: 'cutout', jack: 'boing', tin: 'cork', invader: 'pixel', typer: 'slugtype', thaw: 'snow', voice: 'glass', punch: 'pie', goldfish: 'bubble', coal: 'ember', valve: 'arc', crotchet: 'note', fiddle: 'bow', dolly: 'reel', clapper: 'sticks', rose: 'needle', twirl: 'baton', balloon: 'bang', serpent: 'drop', cut: 'snips', hands: 'shade', stitch: 'stitch', diver: 'hook', bopeep: 'crook' };
export const boltOf = (k: Kind): BoltId => THROWS[k] ?? 'nib';

// --- how it goes
export interface Flight { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; /** Which way, how fast, and when it ought to get there. */ yaw: number; v: number; T: number; turn: number; left: number; home: boolean }
export function loose(b: Pick<Bolt, 'k' | 'g' | 'curve' | 'weave' | 'zig' | 'bounce'>, at: { x: number; y: number; z: number }, yaw: number, py: number, v: number, d: number, side = 1): Flight {
  const w = v * (b.k ?? 1), T = Math.max(0.12, d / w), c = (b.curve ?? 0) * side, f: Flight = { x: at.x, y: at.y, z: at.z, vx: 0, vy: py * w + (b.g ?? 0) * T * 0.5, vz: 0, t: 0, yaw: yaw + c, v: w, T, turn: (-2 * c) / T, left: b.bounce ?? 0, home: false }; aim(b, f); return f;
}
function aim(b: Pick<Bolt, 'weave' | 'zig'>, f: Flight): void { const o = f.home ? 0 : b.weave ? Math.cos(f.t * b.weave[1]) * b.weave[0] : b.zig ? Math.sign(Math.cos(f.t * b.zig[1])) * b.zig[0] : 0; f.vx = Math.sin(f.yaw + o) * f.v; f.vz = Math.cos(f.yaw + o) * f.v; }
/** Which way it wants to be going by now. `you`: who it's for; `him`: who it came from. False: he's caught it. */
export function steer(b: Bolt, f: Flight, dt: number, you: { x: number; z: number }, him: { x: number; y: number; z: number; r: number }): boolean {
  if (b.curve && f.t < f.T * 1.25) f.yaw += f.turn * dt; if (b.g) f.vy -= b.g * dt;
  if (b.home && f.t < f.T * 1.1) { const a = Math.atan2(you.x - f.x, you.z - f.z) - f.yaw, w = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(w) < 1.4) f.yaw += Math.sign(w) * Math.min(Math.abs(w), b.home * dt); }
  if (b.back && !f.home && f.t > f.T + 0.3) { f.home = true; f.vy = 0; } if (f.home) { f.yaw = Math.atan2(him.x - f.x, him.z - f.z); f.vy = (him.y + 1.2 - f.y) * 2; if (Math.hypot(him.x - f.x, him.z - f.z) < him.r + 0.4) return false; }
  aim(b, f); return true;
}
/** It's hit something it can come back off. */
export function rebound(f: Flight, on: { x: boolean; y: boolean; z: boolean }): void { f.left--; if (on.y) f.vy = Math.abs(f.vy) * 0.72 * (f.vy > 0 ? -1 : 1); if (on.x) f.yaw = -f.yaw; if (on.z || !(on.x || on.y)) f.yaw = Math.PI - f.yaw; f.turn = 0; f.vx = Math.sin(f.yaw) * f.v; f.vz = Math.cos(f.yaw) * f.v; }

// --- what it looks like
const made = new Map<string, THREE.Group>(); const lights = new Map<BoltId, THREE.Color>();
export const lightOf = (id: BoltId): THREE.Color => { let c = lights.get(id); if (!c) lights.set(id, (c = new THREE.Color(BOLTS[id].c))); return c; };
let turn = 0;
/** One of those. They all share the one lot of geometry, so there's nothing to clear up after. */
export function makeBolt(id: BoltId): THREE.Group {
  const b: Bolt = BOLTS[id], i = turn++ % (b.n ?? 1), k = id + i; let g = made.get(k); if (!g) { g = new THREE.Group(); const q = new THREE.Group(); for (const [c, glow, ...l] of b.make(i)) q.add(new THREE.Mesh(mergeGeometries(l.map((x) => { const y = ni(x); if (!y.attributes.normal) y.computeVertexNormals(); return y; })), inkMat({ color: c, emissive: c, glow, side: THREE.DoubleSide }))); g.add(q); q.scale.setScalar(id === 'nib' ? 1.6 : 1.2); made.set(k, g); } return g.clone();
}
const TO = new THREE.Vector3();
/** Puts it where it is, the way that it goes. */
export function pose(id: BoltId, m: THREE.Object3D, f: { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number }): void {
  const b: Bolt = BOLTS[id], q = m.children[0], w = f.t * (b.spin ?? 0); m.position.set(f.x, f.y, f.z); if (b.hold === 'flat') { /* tipped up a bit, so that you can see what it is */ m.lookAt(TO.set(f.x + f.vx, f.y, f.z + f.vz)); m.rotateX(0.75); q.rotation.y = w; return; } m.lookAt(TO.set(f.x + f.vx, f.y + (b.hold === 'nose' || b.hold === 'roll' ? f.vy : 0), f.z + f.vz)); if (b.hold === 'roll') q.rotation.z = w; else if (b.hold === 'tumble') q.rotation.set(w, w * 0.23, 0); else if (b.hold === 'face') q.rotation.z = Math.sin(f.t * 7) * 0.16;
}
