// How each of them gets about, when nobody's hitting anybody. You ought to be able to tell who it is from the walk.
import * as THREE from 'three';
import { INK } from '../render/ink';
import type { Kind } from '../world/level';
import type { Enemy } from './enemy';
import type { Game } from './game';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)), Q = Math.PI / 2, V = new THREE.Vector3();
/** What he remembers of where he was going. */
export interface Mind { t: number; a: number; n: number; vx: number; vz: number; side: number; still: number }
export interface Look { /** How far you are, and which way. */ d: number; to: number; /** Near enough. */ near: number; dt: number; phase: number; speed: number; /** What you're up to: which way, and how fast, nought to one. */ yourYaw: number; yours: number; /** You're looking at him. */ seen: boolean; swinging: boolean; beat: number; /** Where he started from, from here. */ home: [number, number]; yourBack: number; rnd: () => number }
/** Which way, and how much of his usual pace. */
export type Go = [number, number];
export const mind = (): Mind => ({ t: 0, a: 0, n: 0, vx: 0, vz: 0, side: 1, still: 0 });
/** Round you, at that distance, one way or the other. */
const round = (l: Look, side: number, r: number): number => l.to + side * Math.max(0.35, Math.min(2.6, Q - (l.d - r) * 0.42));
const every = (m: Mind, s: number): boolean => { if (m.t < s) return false; m.t = 0; m.n++; return true; };
const square = (a: number): number => Math.round(a / Q) * Q;
export const GAITS: Partial<Record<Kind, (l: Look, m: Mind) => Go>> = {
  /** Along the line, and back to the start of the next. */
  proof: (l, m) => { if (l.d > l.near + 3) return [l.to, 1.1]; const back = m.t > 1.15; if (m.t > 1.5) m.t = 0; const inn = l.d > l.near + 0.4 ? 0.7 : 0; return back ? [l.to - Q + inn, 2.3] : [l.to + Q - inn, 0.75]; },
  /** Never once on the diagonal. */
  rule: (l, m) => { if (every(m, 0.55) || !m.n) { m.n ||= 1; m.a = l.d > l.near + 0.5 ? square(l.to) : square(l.to + Q * (m.n % 4 < 2 ? 1 : -1)); } return [m.a, l.d > l.near + 0.5 ? 1.25 : 0.55]; },
  /** Straight at you, and not in any hurry, until he is. */
  slate: (l, m) => l.d > l.near ? [l.to, 0.8 + Math.min(1, m.t * 0.16)] : ((m.t = 0), [l.to, 0]),
  /** Not while you're looking. */
  sitter: (l, m) => { m.still = l.seen ? m.still + l.dt : 0; if (l.d < l.near) return [l.to, 0]; return l.seen ? [l.to, m.still > 2.5 ? 0.45 : 0] : [l.to, 2.1]; },
  /** Runs, the way that ink does. */
  bleed: (l, m) => l.d > l.near + 0.4 ? [l.to + Math.sin(m.t * 3) * 1.15, 1.45] : [l.to + (Math.sin(m.t * 1.5) > 0 ? Q : -Q), 0.95],
  /** Out; and on again, over there. */
  lamp: (l, m) => { if (every(m, 1.7)) { m.a = l.to + (m.n % 2 ? 1 : -1) * (l.d > l.near + 1.5 ? 0.75 : 1.75); m.still = 0.09; } return (m.still -= l.dt) > 0 ? [m.a, 2.5 / (0.09 * l.speed)] : [l.to, l.d > l.near + 1 ? 0.45 : 0]; },
  /** As far as the cord goes, and back. */
  phone: (l, m) => { if (l.d > l.near + 4) return [l.to, 1.2]; const s = Math.sin(m.t * 2.1); return [s > 0 ? l.to + 0.5 : l.to + Math.PI - 0.5, l.d < l.near - 1 && s > 0 ? 0 : Math.abs(s) * 1.1]; },
  /** On his toes the whole time, and the other way as soon as you commit. */
  eight: (l, m) => { if (l.swinging && m.t > 0.5) { m.side = -m.side; m.t = 0; } return [round(l, m.side, l.near + 0.6), l.d > l.near + 5 ? 1.3 : 0.95]; },
  /** On twos. Whatever was in between, nobody drew it. */
  tween: (l, m) => { if (every(m, l.d > l.near + 0.5 ? 0.34 : 0.46)) { m.a = l.d > l.near + 0.5 ? l.to + (m.n % 2 ? 0.4 : -0.4) : l.to + (m.n % 6 < 3 ? Q : -Q); m.still = 0.07; } return (m.still -= l.dt) > 0 ? [m.a, 1.55 / (0.07 * l.speed)] : [l.to, 0]; },
  /** One step to the beat, and not one in between. */
  maestro: (l) => { const f = l.beat - Math.floor(l.beat), n = Math.floor(l.beat) % 4; return f < 0.42 ? [l.d > l.near + 0.4 ? l.to : l.to + (n < 2 ? Q : -Q), l.d > l.near + 0.4 ? 2.5 : 1.3] : [l.to, 0]; },
  /** People come to him. */
  king: (l) => l.d > l.near + 1.6 ? [l.to, 0.72] : [l.to, 0],
  /** Four joints, and he does them one at a time. */
  poser: (l, m) => { const on = m.t % 0.62 < 0.4; return [Math.round(l.to / (Q / 2)) * (Q / 2), l.d > l.near + 0.2 && on ? 1.7 : 0]; },
  /** Holding right and hammering jump. */
  p2: (l, m) => { if (every(m, 0.9) || !m.n) { m.n ||= 1; m.a = Math.round((l.d > l.near + 0.4 ? l.to + (l.rnd() - 0.5) * 1.2 : l.to + (l.rnd() < 0.5 ? Q : -Q)) / (Q / 2)) * (Q / 2); } return [m.a, l.d > l.near + 0.4 ? 1.35 : 0.85]; },
  /** Late for the next one. */
  postmaster: (l) => l.d > l.near + 3 ? [l.to, 2] : l.d > l.near ? [l.to, 0.7] : [l.to, 0],
  /** It takes a bit of stopping. */
  thaw: (l, m) => { const w = l.d > l.near ? l.to : l.to + Math.PI * 0.7, k = 1 - Math.exp(-l.dt * 0.95); m.vx += (Math.sin(w) * 2.3 - m.vx) * k; m.vz += (Math.cos(w) * 2.3 - m.vz) * k; return [Math.atan2(m.vx, m.vz), Math.hypot(m.vx, m.vz)]; },
  /** Round, and round, and round. */
  goldfish: (l, m) => { if (every(m, 7)) m.side = -m.side; return [round(l, m.side, l.near + 1.2), 1.3]; },
  /** Tip. Toe. Tip toe. */
  punch: (l, m) => { const q = m.t % 1.5, on = q < 0.22 || (q > 0.4 && q < 0.62) || (q > 0.9 && q < 1) || (q > 1.05 && q < 1.15); return [l.d > l.near ? l.to + (m.t % 3 < 1.5 ? 0.35 : -0.35) : l.to + Q, on ? 2.1 : 0]; },
  /** She'd had a biscuit. */
  dad: (l, m) => { if (m.t > m.still) { m.t = 0; m.n = Math.floor(l.rnd() * 3); m.still = [0.8, 1.3, 0.35][m.n]; m.side = l.rnd() < 0.5 ? -1 : 1; } return m.n === 2 ? [l.to, 0] : m.n === 0 && l.d > l.near ? [l.to, 1.8] : [round(l, m.side, l.near + 1), 1.5]; },
  /** Up between the desks, and back down again. */
  teacher: (l, m) => { if (l.d > l.near + 4.5) return [l.to, 1.1]; const q = m.t % 3.6, s = q < 1.4 ? 1 : q > 1.8 && q < 3.2 ? -1 : 0; return [l.to + s * (l.d > l.near + 0.4 ? 1.05 : Q), s ? 0.85 : 0]; },
  /** On rails. */
  editor: (l, m) => { const s = Math.sin(m.t * 1.05); return [l.to + Math.sign(s) * (l.d > l.near + 0.6 ? 0.8 : l.d < l.near - 1 ? 2.1 : Q), 0.25 + Math.abs(s) * 1.15]; },
  /** All the way round you, looking; and then it's made its mind up. */
  dragon: (l, m) => { const q = m.t % 5; if (every(m, 10)) m.side = -m.side; return q < 3.1 ? [round(l, m.side, 8), 1.05] : l.d > l.near ? [l.to, 1.8] : [l.to, 0]; },
  /** When you do. */
  hands: (l, m) => { m.still = l.yours > 0.15 ? 0 : m.still + l.dt; return l.d < l.near ? [l.to + Q, l.yours * 0.7] : [l.to, l.yours > 0.15 ? l.yours * 1.55 : m.still > 3 ? 0.5 : 0]; },
  /** Behind you. */
  cut: (l, m) => { const off = wrap(l.yourBack - (l.to + Math.PI)); if (every(m, 3)) m.side = off < 0 ? -1 : 1; return Math.abs(off) < 0.7 && l.d < l.near + 1 ? [l.to, l.d > l.near ? 0.8 : 0] : [round(l, off < 0 ? 1 : -1, l.near + 0.3), 1.05]; },
  /** They don't get up for people. */
  chair: (l) => l.d > 11 ? [l.to, 0.8] : l.d > l.near ? [l.to, 0.38] : [l.to, 0],
  /** Moderate, veering. */
  weather: (l, m) => { const gust = Math.max(0, Math.sin(m.t * 1.7)); return l.d > l.near + 5 ? [l.to + Math.sin(m.t * 0.8), 1.1] : [l.to + Math.sin(m.t * 0.6) * 2 + (l.d > l.near ? 0 : Q), 0.35 + gust * 1.35]; },
  /** Never far from the microphone. */
  voice: (l) => { const r = Math.hypot(l.home[0], l.home[1]); return r > 2.5 && l.d < 14 ? [Math.atan2(l.home[0], l.home[1]), 0.85] : l.d > 11 ? [l.to, 0.8] : [l.to + Q, 0.3]; },
  /** One square; and then it's thinking. */
  house: (l, m) => { if (every(m, 0.42) || !m.n) { m.n ||= 1; m.a = l.d > l.near ? square(l.to) : square(l.to + Q); m.still = 0.24; } return (m.still -= l.dt) > 0 ? [m.a, 1.9 / (0.24 * l.speed)] : [l.to, 0]; },
  /** You, the other way round. */
  doubt: (l, m) => { m.still = l.yours > 0.15 ? 0 : m.still + l.dt; if (l.yours <= 0.15) return [l.to, l.d > l.near && m.still > 0.7 ? 0.7 : 0]; const f = wrap(l.yourYaw - (l.to + Math.PI)); return [l.to - f, l.d < l.near - 0.6 && Math.abs(f) < 1 ? 0 : l.yours * 1.25]; },
};
/** Him all over: everybody's, in the order that they were thought of. */
GAITS.first = (l, m) => (l.phase >= 3 ? GAITS.tween! : l.phase === 2 ? GAITS.eight! : l.d > l.near + 0.5 ? (q: Look): Go => [q.to, 1] : GAITS.rule!)(l, m);

export class Gaits {
  private readonly minds = new Map<Enemy, Mind>(); private readonly l = { home: [0, 0] } as unknown as Look;
  constructor(private readonly g: Game) {}
  clear(): void { this.minds.clear(); }
  /** Where he's off to next; or nothing, if it's one of the ones who just walks. */
  step(e: Enemy, d: number, to: number, near: number, dt: number): Go | null {
    const f = GAITS[e.s.k]; if (!f) return null; let m = this.minds.get(e); if (!m) this.minds.set(e, (m = mind())); m.t += dt; const g = this.g, l = this.l, p = g.player;
    l.d = d; l.to = to; l.near = near; l.dt = dt; l.phase = e.phase; l.speed = e.d.speed; l.yourYaw = g.moveYaw; l.yours = p.state === 'free' ? g.moveLen : 0; l.seen = e.s.k === 'sitter' && g.watching(e); l.swinging = p.state === 'attack' && p.t < 0.12; l.beat = g.tune.beat; l.home = [e.s.x - e.b.x, e.s.z - e.b.z]; l.yourBack = p.yaw + Math.PI; l.rnd = Math.random; const go = f(l, m);
    if (e.s.k === 'p2' && e.b.grounded && go[1] > 0) { e.b.vy = 3.7; e.b.grounded = false; if (Math.random() < 0.3) g.audio.tone(320, 620, 0.09, 0.025, 'square'); }
    if (e.s.k === 'lamp' && m.still > 0 && m.still + dt >= 0.09) { g.audio.play('zap', 0.16, 1.8); g.fx.burst(e.head(V), INK.orange, 12, { speed: 2, size: 0.05 }); g.fx.shock(e.b.x, e.b.y, e.b.z, 1.4, INK.orange, 0.3); }
    if (e.s.k === 'thaw' && go[1] > 1.2 && Math.random() < dt * 20) g.fx.burst(V.set(e.b.x, e.b.y + 0.1, e.b.z), INK.paper, 2, { speed: 1.6, up: 1.5, size: 0.08, life: 0.5 });
    return go;
  }
}
