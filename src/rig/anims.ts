// Every pose and swing in the game. Times are in seconds at normal speed.
import { type Anim, type Key, type Pose, anim } from './pose';

/** UltraGuy at the ready: sword low in his left hand, cannon arm forward. */
export const READY: Pose = {
  hips: [4, 22, 0], spine: [8, -8, 0], head: [-6, -12, 0], armL: [14, 26, 0], elbL: [38, 0, 0], hndL: [46, 6, 0], armR: [32, 8, 0], elbR: [58, 0, 0], hndR: [0, 0, 0],
  legL: [-14, 8, 0], kneeL: 16, legR: [26, 8, 0], kneeR: 28, y: 0, roll: 0,
};
const low: Pose = { legL: [-26, 9, 0], kneeL: 20, legR: [44, 9, 0], kneeR: 52 };
const H = (dur: number, keys: Key[], o = {}): Anim => anim(READY, dur, keys, o);

export const HERO = {
  carry: H(1, [{ t: 0, p: { armL: [-6, 24, 0], elbL: [34, 0, 0], hndL: [40, -20, 0] } }], { upper: true }),
  guard: H(2, [{ t: 0, p: { hips: [6, 26, 0], spine: [10, 6, 0], head: [-6, -28, 0], armL: [68, -18, 0], elbL: [62, 0, 38], hndL: [66, 62, 0], armR: [46, 2, 0], elbR: [70, 0, 0] } }], { upper: true }),
  parry: H(0.32, [{ t: 0, p: { spine: [4, -14, 0], armL: [84, 8, 0], elbL: [40, 0, 30], hndL: [70, 50, 0] } }, { t: 0.08, p: { spine: [0, 20, 0], armL: [96, 40, 0], elbL: [22, 0, 20], hndL: [58, 26, 0] }, e: 'snap' }, { t: 0.32, p: { spine: [10, 6, 0], armL: [68, -18, 0], elbL: [62, 0, 38], hndL: [66, 62, 0] } }], { upper: true }),
  light1: H(0.62, [
    { t: 0, p: { hips: [4, 40, 0], spine: [6, 38, 0], head: [0, -60, 0], armL: [84, 78, 0], elbL: [46, 0, 0], hndL: [30, 20, 0], ...low } },
    { t: 0.13, p: { hips: [4, 46, 0], spine: [2, 44, 0], armL: [92, 92, 0], elbL: [54, 0, 0] }, e: 'out' },
    { t: 0.25, p: { hips: [10, -24, 0], spine: [20, -42, 0], head: [-6, 40, 0], armL: [96, -34, 0], elbL: [8, 0, 0], hndL: [10, -16, 0], armR: [-24, 24, 0], elbR: [40, 0, 0], legL: [40, 9, 0], kneeL: 50, legR: [-24, 9, 0], kneeR: 22 }, e: 'out' },
    { t: 0.4, p: { spine: [20, -52, 0], armL: [86, -48, 0] }, e: 'out' }, { t: 0.62, p: { spine: [12, -30, 0], armL: [44, -30, 0], elbL: [30, 0, 0] } }]),
  light2: H(0.62, [
    { t: 0, p: { hips: [8, -26, 0], spine: [16, -50, 0], head: [-4, 46, 0], armL: [76, -58, 0], elbL: [40, 0, 0], hndL: [20, -24, 0], armR: [-20, 24, 0], elbR: [44, 0, 0], legL: [36, 9, 0], kneeL: 46, legR: [-24, 9, 0], kneeR: 22 } },
    { t: 0.13, p: { spine: [14, -58, 0], armL: [88, -66, 0], elbL: [58, 0, 0] }, e: 'out' },
    { t: 0.25, p: { hips: [6, 40, 0], spine: [8, 42, 0], head: [-4, -54, 0], armL: [92, 84, 0], elbL: [6, 0, 0], hndL: [8, 26, 0], armR: [50, 14, 0], elbR: [70, 0, 0], legL: [-22, 9, 0], kneeL: 20, legR: [42, 9, 0], kneeR: 50 }, e: 'out' },
    { t: 0.4, p: { spine: [6, 52, 0], armL: [98, 98, 0] }, e: 'out' }, { t: 0.62, p: { spine: [6, 24, 0], armL: [60, 60, 0], elbL: [30, 0, 0] } }]),
  light3: H(0.84, [
    { t: 0, p: { hips: [-4, 30, 0], spine: [-12, 26, 0], head: [6, -40, 0], armL: [150, 24, 0], elbL: [60, 0, 0], hndL: [10, 0, 0], ...low } },
    { t: 0.2, p: { hips: [-8, 26, 0], spine: [-22, 24, 0], armL: [186, 14, 0], elbL: [78, 0, 0], y: 0.1 }, e: 'out' },
    { t: 0.33, p: { hips: [22, -10, 0], spine: [40, -20, 0], head: [-30, 20, 0], armL: [104, -8, 0], elbL: [4, 0, 0], hndL: [14, 0, 0], armR: [-40, 26, 0], legL: [60, 8, 0], kneeL: 78, legR: [-34, 8, 0], kneeR: 26, y: 0 }, e: 'in' },
    { t: 0.55, p: { spine: [44, -22, 0], armL: [98, -8, 0] }, e: 'out' }, { t: 0.84, p: { spine: [18, -10, 0], hips: [8, 0, 0], armL: [30, 0, 0], elbL: [30, 0, 0] } }]),
  charge: H(1.1, [
    { t: 0, p: { hips: [2, 50, 0], spine: [4, 44, 0], head: [0, -70, 0], armL: [70, 100, 0], elbL: [60, 0, 0], hndL: [40, 20, 0], armR: [70, -10, 0], elbR: [60, 0, 0], ...low } },
    { t: 0.4, p: { hips: [6, 60, 0], spine: [8, 52, 0], head: [-4, -88, 0], armL: [60, 118, 0], elbL: [72, 0, 0], legL: [-34, 10, 0], kneeL: 34, legR: [56, 10, 0], kneeR: 68 }, e: 'out' }]),
  heavy: H(0.95, [
    { t: 0, p: { hips: [6, 60, 0], spine: [8, 52, 0], head: [-4, -88, 0], armL: [70, 112, 0], elbL: [60, 0, 0], hndL: [20, 10, 0], armR: [70, -10, 0], elbR: [60, 0, 0], legL: [-34, 10, 0], kneeL: 34, legR: [56, 10, 0], kneeR: 68 } },
    { t: 0.12, p: { hips: [14, -40, 0], spine: [26, -56, 0], head: [-10, 70, 0], armL: [108, -42, 0], elbL: [2, 0, 0], hndL: [4, -10, 0], armR: [-40, 30, 0], legL: [58, 10, 0], kneeL: 72, legR: [-36, 10, 0], kneeR: 24 }, e: 'out' },
    { t: 0.5, p: { spine: [28, -66, 0], armL: [96, -56, 0] }, e: 'out' }, { t: 0.95, p: { hips: [6, 0, 0], spine: [12, -20, 0], head: [-6, 10, 0], armL: [30, 0, 0], elbL: [34, 0, 0] } }]),
  runAtk: H(0.8, [
    { t: 0, p: { hips: [14, 30, 0], spine: [10, 20, 0], armL: [40, 60, 0], elbL: [90, 0, 0], hndL: [70, 0, 0], ...low } }, { t: 0.16, p: { armL: [20, 40, 0], elbL: [112, 0, 0], hndL: [84, 0, 0] } },
    { t: 0.28, p: { hips: [24, -24, 0], spine: [24, -34, 0], head: [-34, 44, 0], armL: [134, -4, 0], elbL: [0, 0, 0], hndL: [2, 0, 0], armR: [-50, 24, 0], legL: [64, 8, 0], kneeL: 72, legR: [-40, 8, 0], kneeR: 22 }, e: 'out' },
    { t: 0.5, p: { hips: [26, -26, 0] } }, { t: 0.8, p: { hips: [6, 0, 0], spine: [10, -10, 0], armL: [30, 10, 0], elbL: [40, 0, 0] } }]),
  roll: H(0.62, [
    { t: 0, p: { hips: [30, 0, 0], spine: [40, 0, 0], head: [30, 0, 0], armL: [70, 0, 0], elbL: [70, 0, 0], hndL: [70, 90, 0], armR: [70, 0, 0], elbR: [80, 0, 0], legL: [60, 6, 0], kneeL: 80, legR: [40, 6, 0], kneeR: 70, y: 0, roll: 0 } },
    { t: 0.12, p: { spine: [62, 0, 0], head: [50, 0, 0], legL: [115, 6, 0], kneeL: 130, legR: [110, 6, 0], kneeR: 130, roll: 100, y: 0.05 }, e: 'lin' },
    { t: 0.34, p: { roll: 330 }, e: 'lin' }, { t: 0.44, p: { spine: [40, 0, 0], head: [10, 0, 0], legL: [70, 6, 0], kneeL: 100, legR: [10, 6, 0], kneeR: 90, roll: 360, y: 0 }, e: 'out' },
    { t: 0.62, p: { hips: [10, 10, 0], spine: [14, 0, 0], head: [-10, 0, 0], legL: [30, 6, 0], kneeL: 40, legR: [-14, 6, 0], kneeR: 30, armL: [14, 26, 0], elbL: [40, 0, 0], hndL: [46, 6, 0] } }]),
  backstep: H(0.42, [{ t: 0, p: { ...low, hips: [16, 10, 0] } }, { t: 0.12, p: { hips: [-10, 10, 0], spine: [24, 0, 0], legL: [40, 8, 0], kneeL: 60, legR: [54, 8, 0], kneeR: 40, y: 0.14 }, e: 'out' }, { t: 0.42, p: { ...READY } }]),
  shoot: H(0.6, [{ t: 0, p: { armR: [60, 0, 0], elbR: [50, 0, 0] } }, { t: 0.12, p: { hips: [4, 14, 0], spine: [2, 16, 0], head: [-4, -26, 0], armR: [90, -10, 0], elbR: [0, 0, 0], armL: [-20, 30, 0], ...low }, e: 'out' },
    { t: 0.17, p: { spine: [-14, 4, 0], armR: [116, -8, 0], elbR: [24, 0, 0] }, e: 'snap' }, { t: 0.6, p: { spine: [6, 0, 0], armR: [36, 6, 0], elbR: [58, 0, 0] } }]),
  heal: H(1.25, [{ t: 0, p: {} }, { t: 0.3, p: { spine: [-6, 0, 0], head: [-22, 0, 0], armL: [96, -28, 0], elbL: [120, 0, 0], hndL: [120, 40, 0] } }, { t: 0.7, p: { spine: [-14, 0, 0], head: [-34, 0, 0], armL: [112, -32, 0] } }, { t: 1.25, p: { spine: [8, -8, 0], head: [-6, -12, 0], armL: [14, 26, 0], elbL: [38, 0, 0], hndL: [46, 6, 0] } }], { upper: true }),
  hurt: H(0.5, [{ t: 0, p: { spine: [-10, 20, 0] } }, { t: 0.09, p: { hips: [-14, 10, 0], spine: [-26, 26, 8], head: [24, 0, 0], armL: [30, 60, 0], armR: [20, 50, 0], ...low }, e: 'snap' }, { t: 0.5, p: { ...READY } }]),
  knock: H(1.35, [{ t: 0, p: { spine: [-20, 0, 0] } }, { t: 0.22, p: { hips: [-60, 0, 0], spine: [-10, 0, 0], head: [30, 0, 0], armL: [90, 60, 0], armR: [90, 60, 0], legL: [40, 10, 0], kneeL: 20, legR: [60, 10, 0], kneeR: 40, y: 0.15 }, e: 'out' },
    { t: 0.45, p: { hips: [-86, 0, 0], spine: [4, 0, 0], legL: [10, 12, 0], kneeL: 20, legR: [30, 12, 0], kneeR: 50, y: 0.0 }, e: 'in' }, { t: 0.7, p: {} }, { t: 1.0, p: { hips: [40, 0, 0], spine: [40, 0, 0], armL: [60, 10, 0], armR: [60, 10, 0], legL: [100, 8, 0], kneeL: 110, legR: [10, 8, 0], kneeR: 90 } }, { t: 1.35, p: { ...READY } }]),
  gbreak: H(1.3, [{ t: 0, p: {} }, { t: 0.12, p: { hips: [-10, 0, 0], spine: [-30, 30, 0], head: [10, 0, 0], armL: [130, 90, 0], elbL: [20, 0, 0], armR: [60, 70, 0], ...low }, e: 'snap' }, { t: 0.6, p: { hips: [20, 0, 0], spine: [40, 0, 0], head: [20, 0, 0], armL: [30, 20, 0], armR: [30, 20, 0] } }, { t: 1.3, p: { ...READY } }]),
  crit: H(1.35, [
    { t: 0, p: { hips: [10, 40, 0], spine: [0, 40, 0], head: [0, -60, 0], armL: [60, 50, 0], elbL: [110, 0, 0], hndL: [84, 0, 0], ...low } }, { t: 0.2, p: { armL: [40, 60, 0], elbL: [124, 0, 0] } },
    { t: 0.3, p: { hips: [18, -30, 0], spine: [18, -40, 0], head: [-20, 60, 0], armL: [122, -8, 0], elbL: [0, 0, 0], hndL: [2, 0, 0], armR: [-30, 30, 0], legL: [60, 8, 0], kneeL: 70, legR: [-36, 8, 0], kneeR: 20 }, e: 'snap' },
    { t: 0.75, p: { hips: [16, -34, 0], armR: [88, 0, 0], elbR: [0, 0, 0] } },
    { t: 0.88, p: { hips: [-6, 30, 0], spine: [-10, 40, 0], head: [0, -60, 0], armL: [110, 90, 0], elbL: [10, 0, 0], armR: [60, 20, 0], elbR: [40, 0, 0] }, e: 'snap' }, { t: 1.35, p: { ...READY } }]),
  rest: H(3, [{ t: 0, p: { ...READY } }, { t: 0.7, p: { hips: [10, 0, 0], spine: [22, 0, 0], head: [10, 0, 0], armL: [50, 0, 0], elbL: [40, 0, 0], hndL: [-20, 0, 0], armR: [20, 10, 0], elbR: [40, 0, 0], legL: [84, 8, 0], kneeL: 92, legR: [-4, 8, 0], kneeR: 92 } }, { t: 3, p: { head: [16, 0, 0] } }]),
  rise: H(1.2, [{ t: 0, p: { hips: [10, 0, 0], spine: [22, 0, 0], legL: [84, 8, 0], kneeL: 92, legR: [-4, 8, 0], kneeR: 92 } }, { t: 1.2, p: { ...READY } }]),
  wake: H(3.4, [{ t: 0, p: { hips: [84, 0, 0], spine: [6, 0, 0], head: [10, 40, 0], armL: [120, 40, 0], elbL: [60, 0, 0], armR: [20, 40, 0], legL: [4, 10, 0], kneeL: 10, legR: [30, 14, 0], kneeR: 40, y: -0.06 } }, { t: 1.2, p: { head: [-10, 0, 0] } }, { t: 2.2, p: { hips: [30, 0, 0], spine: [40, 0, 0], armL: [50, 0, 0], elbL: [20, 0, 0], legL: [90, 8, 0], kneeL: 96, legR: [0, 8, 0], kneeR: 96, y: 0 } }, { t: 3.4, p: { ...READY } }]),
  touch: H(1.1, [{ t: 0, p: {} }, { t: 0.4, p: { spine: [10, -10, 0], armR: [84, -6, 0], elbR: [20, 0, 0] } }, { t: 0.8, p: {} }, { t: 1.1, p: { ...READY } }]),
  dead: H(2.4, [{ t: 0, p: { spine: [-10, 0, 0] } }, { t: 0.5, p: { hips: [6, 0, 0], spine: [34, 0, 0], head: [30, 0, 0], armL: [10, 10, 0], elbL: [10, 0, 0], armR: [10, 10, 0], elbR: [10, 0, 0], legL: [10, 8, 0], kneeL: 100, legR: [-2, 8, 0], kneeR: 92 }, e: 'in' }, { t: 1.2, p: {} }, { t: 1.75, p: { hips: [86, 0, 0], spine: [2, 0, 0], head: [6, 50, 0], armL: [70, 40, 0], legL: [2, 8, 0], kneeL: 8, legR: [6, 8, 0], kneeR: 14, y: -0.06 }, e: 'in' }]),
};

/** The drafts carry in their right hand; the First Draft (UltraGuy's own body) in his left. `S` writes a swing for either. */
export type Side = 'L' | 'R';
const mir = (p: Pose, s: Side): Pose => {
  if (s === 'R') return p; const f = (v?: readonly [number, number, number]) => v && ([v[0], -v[1], -v[2]] as const);
  return Object.fromEntries(Object.entries({ hips: f(p.hips), spine: f(p.spine), head: f(p.head), armL: p.armR, elbL: p.elbR, hndL: p.hndR, armR: p.armL, elbR: p.elbL, hndR: p.hndL, legL: p.legR, legR: p.legL, kneeL: p.kneeR, kneeR: p.kneeL, y: p.y, roll: p.roll }).filter((e) => e[1] !== undefined)) as Pose;
};
export const DRAFT: Pose = {
  hips: [6, -18, 0], spine: [14, 6, 0], head: [-6, 12, 0], armR: [10, 18, 0], elbR: [40, 0, 0], hndR: [44, 0, 0], armL: [24, 10, 0], elbL: [44, 0, 0], hndL: [0, 0, 0], legR: [-14, 8, 0], kneeR: 18, legL: [22, 8, 0], kneeL: 28, y: 0, roll: 0,
};
const front: Pose = { legR: [50, 9, 0], kneeR: 64, legL: [-32, 9, 0], kneeL: 24 }, back: Pose = { legR: [-28, 9, 0], kneeR: 24, legL: [46, 9, 0], kneeL: 56 };

/** wind: when the wind-up tops out; hit: when the swing lands; end: when he's himself again. */
type T = { wind: number; hit: number; hold?: number; end: number };
const mk = (s: Side, t: T, a: Pose, b: Pose, c: Pose, start: Pose = {}): Anim => {
  const hold = t.hold ?? 0.25;
  return anim(mir(DRAFT, s), t.end, [{ t: 0, p: mir({ ...DRAFT, ...start }, s) }, { t: t.wind * 0.7, p: mir(a, s), e: 'out' }, { t: t.wind, p: mir({ ...a, ...tense(a) }, s) }, { t: t.hit, p: mir(b, s), e: 'in' }, { t: t.hit + hold, p: mir(c, s), e: 'out' }, { t: t.end, p: mir(DRAFT, s) }]);
};
const tense = (a: Pose): Pose => ({ spine: a.spine ? [a.spine[0] - 4, a.spine[1] * 1.12, a.spine[2]] : undefined });
const clean = (f: (s: Side, t: T) => Anim) => f;
export const SWING = {
  /** Out from the weapon side, across. */
  slash: clean((s, t) => mk(s, t, { hips: [2, -44, 0], spine: [2, -42, 0], head: [0, 70, 0], armR: [92, 92, 0], elbR: [52, 0, 0], hndR: [28, 14, 0], ...back }, { hips: [12, 26, 0], spine: [22, 44, 0], head: [-8, -44, 0], armR: [100, -38, 0], elbR: [6, 0, 0], hndR: [4, -12, 0], armL: [-20, 26, 0], ...front }, { spine: [22, 56, 0], armR: [90, -52, 0] })),
  /** Back the other way. */
  back: clean((s, t) => mk(s, t, { hips: [6, 26, 0], spine: [12, 58, 0], head: [-4, -50, 0], armR: [88, -66, 0], elbR: [56, 0, 0], hndR: [22, -20, 0], ...front }, { hips: [6, -40, 0], spine: [10, -42, 0], head: [-4, 60, 0], armR: [86, 84, 0], elbR: [6, 0, 0], hndR: [8, 20, 0], armL: [44, 10, 0], ...back }, { spine: [8, -54, 0], armR: [92, 98, 0] }, { hips: [8, 20, 0], spine: [18, 40, 0], armR: [60, -40, 0] })),
  /** Straight down. */
  chop: clean((s, t) => mk(s, t, { hips: [-8, -20, 0], spine: [-22, -20, 0], head: [16, 30, 0], armR: [184, 14, 0], elbR: [70, 0, 0], hndR: [14, 0, 0], armL: [90, 0, 0], elbL: [40, 0, 0], ...back }, { hips: [24, 10, 0], spine: [42, 16, 0], head: [-34, -16, 0], armR: [112, -6, 0], elbR: [4, 0, 0], hndR: [12, 0, 0], armL: [-30, 24, 0], ...front }, { spine: [46, 18, 0], armR: [108, -6, 0] })),
  thrust: clean((s, t) => mk(s, t, { hips: [10, -48, 0], spine: [4, -36, 0], head: [-4, 74, 0], armR: [36, 40, 0], elbR: [118, 0, 0], hndR: [84, 0, 0], armL: [80, 0, 0], elbL: [16, 0, 0], legR: [-34, 9, 0], kneeR: 40, legL: [58, 9, 0], kneeL: 72 }, { hips: [24, 28, 0], spine: [20, 36, 0], head: [-30, -52, 0], armR: [126, -6, 0], elbR: [0, 0, 0], hndR: [4, 0, 0], armL: [-40, 20, 0], legR: [66, 8, 0], kneeR: 74, legL: [-42, 8, 0], kneeL: 20 }, { hips: [25, 30, 0] })),
  /** Both hands, up off the ground, down through the floor. */
  slam: clean((s, t) => mk(s, t, { hips: [-14, 0, 0], spine: [-26, 0, 0], head: [20, 0, 0], armR: [190, 8, 0], elbR: [50, 0, 0], hndR: [20, 0, 0], armL: [188, 8, 0], elbL: [56, 0, 0], legR: [-10, 12, 0], kneeR: 50, legL: [30, 12, 0], kneeL: 60, y: 0.0 }, { hips: [36, 0, 0], spine: [48, 0, 0], head: [-40, 0, 0], armR: [128, -4, 0], elbR: [2, 0, 0], hndR: [10, 0, 0], armL: [128, -4, 0], elbL: [10, 0, 0], legR: [70, 14, 0], kneeR: 96, legL: [50, 14, 0], kneeL: 100 }, { spine: [50, 0, 0] })),
  /** Sinks down, then all the way round. */
  spin: clean((s, t) => mk(s, t, { hips: [14, -70, 0], spine: [16, -40, 0], head: [-10, 80, 0], armR: [72, 100, 0], elbR: [30, 0, 0], hndR: [10, 10, 0], ...back }, { hips: [10, 300, 0], spine: [16, 20, 0], head: [-10, 0, 0], armR: [92, 70, 0], elbR: [0, 0, 0], armL: [80, 80, 0], ...front }, { hips: [10, 342, 0] })),
  /** Throws something from the off hand (or lifts a cannon). */
  cast: clean((s, t) => mk(s, t, { hips: [0, 30, 0], spine: [-6, 40, 0], head: [0, -60, 0], armL: [110, 50, 0], elbL: [90, 0, 0], ...front }, { hips: [6, -20, 0], spine: [12, -34, 0], head: [-4, 46, 0], armL: [92, -8, 0], elbL: [0, 0, 0], ...back }, { spine: [8, -28, 0], armL: [100, -8, 0], elbL: [14, 0, 0] })),
  /** Arms wide, head back: something's changed. */
  roar: clean((s, t) => mk(s, t, { hips: [20, 0, 0], spine: [40, 0, 0], head: [30, 0, 0], armR: [40, -10, 0], elbR: [80, 0, 0], armL: [40, -10, 0], elbL: [80, 0, 0], legR: [40, 12, 0], kneeR: 70, legL: [40, 12, 0], kneeL: 70 }, { hips: [-10, 0, 0], spine: [-26, 0, 0], head: [-26, 0, 0], armR: [60, 90, 0], elbR: [20, 0, 0], armL: [60, 90, 0], elbL: [20, 0, 0], legR: [-10, 16, 0], kneeR: 20, legL: [16, 16, 0], kneeL: 24 }, { spine: [-30, 0, 0] })),
};
export const draftSet = (s: Side) => ({
  stance: anim(mir(DRAFT, s), 2.4, [{ t: 0, p: {} }, { t: 1.2, p: mir({ spine: [18, 6, 0], armR: [6, 20, 0] }, s) }, { t: 2.4, p: mir(DRAFT, s) }], { loop: true }),
  carry: anim(mir(DRAFT, s), 1, [{ t: 0, p: {} }], { upper: true }),
  slump: anim(mir(DRAFT, s), 4, [{ t: 0, p: mir({ hips: [4, 0, 0], spine: [34, 0, 4], head: [34, 0, 0], armR: [22, 4, 0], elbR: [10, 0, 0], hndR: [10, 0, 0], armL: [24, 4, 0], elbL: [6, 0, 0] }, s) }, { t: 2, p: mir({ spine: [38, 0, -4] }, s) }, { t: 4, p: mir({ spine: [34, 0, 4] }, s) }], { loop: true }),
  hurt: anim(mir(DRAFT, s), 0.5, [{ t: 0, p: {} }, { t: 0.08, p: mir({ hips: [-12, -10, 0], spine: [-22, -30, 8], head: [20, 0, 0], armR: [30, 60, 0], armL: [30, 50, 0], ...back }, s), e: 'snap' }, { t: 0.5, p: mir(DRAFT, s) }]),
  broken: anim(mir(DRAFT, s), 4, [{ t: 0, p: {} }, { t: 0.14, p: mir({ hips: [-14, 0, 0], spine: [-34, 0, 0], head: [-20, 0, 0], armR: [80, 80, 0], armL: [80, 80, 0], ...back }, s), e: 'snap' }, { t: 0.7, p: mir({ hips: [10, 0, 0], spine: [44, 0, 0], head: [36, 0, 0], armR: [16, 10, 0], elbR: [10, 0, 0], armL: [16, 10, 0], elbL: [10, 0, 0], legR: [6, 8, 0], kneeR: 96, legL: [70, 8, 0], kneeL: 84 }, s), e: 'in' }, { t: 3.4, p: {} }, { t: 4, p: mir(DRAFT, s) }]),
  impaled: anim(mir(DRAFT, s), 1.6, [{ t: 0, p: {} }, { t: 0.1, p: mir({ hips: [10, 0, 0], spine: [40, 0, 0], head: [-20, 0, 0], armR: [50, 30, 0], armL: [50, 30, 0], ...back }, s), e: 'snap' }, { t: 0.7, p: {} }, { t: 0.82, p: mir({ hips: [-40, 0, 0], spine: [-20, 0, 0], armR: [90, 70, 0], armL: [90, 70, 0] }, s), e: 'snap' }, { t: 1.05, p: mir({ hips: [-82, 0, 0], spine: [0, 0, 0], legR: [20, 8, 0], kneeR: 30, legL: [10, 8, 0], kneeL: 10, y: -0.05 }, s), e: 'in' }, { t: 1.6, p: {} }]),
  getup: anim(mir(DRAFT, s), 1, [{ t: 0, p: mir({ hips: [-82, 0, 0], spine: [0, 0, 0] }, s) }, { t: 0.5, p: mir({ hips: [20, 0, 0], spine: [40, 0, 0], legR: [100, 8, 0], kneeR: 110, legL: [0, 8, 0], kneeL: 90 }, s) }, { t: 1, p: mir(DRAFT, s) }]),
  dead: anim(mir(DRAFT, s), 1.4, [{ t: 0, p: {} }, { t: 0.12, p: mir({ spine: [-34, 0, 14], head: [-30, 0, 0], armR: [60, 80, 0], armL: [60, 80, 0], ...back }, s), e: 'snap' }, { t: 0.5, p: mir({ hips: [0, 0, 0], spine: [20, 0, 0], head: [40, 0, 0], armR: [6, 8, 0], armL: [6, 8, 0], legR: [4, 8, 0], kneeR: 96, legL: [4, 8, 0], kneeL: 96 }, s), e: 'in' }, { t: 1, p: mir({ hips: [86, 0, 0], spine: [0, 0, 0], head: [0, 50, 0], armR: [40, 40, 0], armL: [70, 40, 0], legR: [2, 8, 0], kneeR: 6, legL: [6, 8, 0], kneeL: 14, y: -0.06 }, s), e: 'in' }]),
  kneel: anim(mir(DRAFT, s), 6, [{ t: 0, p: {} }, { t: 1, p: mir({ hips: [6, 0, 0], spine: [34, 0, 0], head: [30, 0, 0], armR: [20, 0, 0], elbR: [20, 0, 0], armL: [20, 6, 0], elbL: [20, 0, 0], legR: [0, 8, 0], kneeR: 92, legL: [80, 8, 0], kneeL: 90 }, s) }, { t: 3, p: {} }, { t: 4.4, p: mir({ spine: [4, 0, 0], head: [-6, 0, 0], armL: [70, 0, 0], elbL: [40, 0, 0] }, s) }, { t: 6, p: mir({ spine: [0, 0, 0], head: [-26, 0, 0], armL: [30, 0, 0] }, s) }]),
});
export type DraftSet = ReturnType<typeof draftSet>;
