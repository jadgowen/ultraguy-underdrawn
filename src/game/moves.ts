// Every number in the fight: what swings, how long you've got, what it costs.
import type { Anim } from '../rig/pose';
import { draftSet, HERO, type Side, SWING } from '../rig/anims';
import type { Kind } from '../world/layout';

export interface HeroMove { anim: Anim; on: [number, number]; dmg: number; post: number; stam: number; reach: number; arc: number; step: [number, number, number]; cancel: number }
export const HERO_MOVES: Record<'light1' | 'light2' | 'light3' | 'heavy' | 'runAtk', HeroMove> = {
  light1: { anim: HERO.light1, on: [0.16, 0.28], dmg: 22, post: 12, stam: 17, reach: 2.35, arc: 80, step: [0.1, 0.27, 0.9], cancel: 0.4 },
  light2: { anim: HERO.light2, on: [0.16, 0.28], dmg: 22, post: 12, stam: 17, reach: 2.35, arc: 80, step: [0.1, 0.27, 0.9], cancel: 0.4 },
  light3: { anim: HERO.light3, on: [0.24, 0.36], dmg: 34, post: 22, stam: 22, reach: 2.5, arc: 45, step: [0.12, 0.34, 1.3], cancel: 0.6 },
  heavy: { anim: HERO.heavy, on: [0.03, 0.16], dmg: 40, post: 34, stam: 28, reach: 2.7, arc: 85, step: [0, 0.16, 1.7], cancel: 0.62 },
  runAtk: { anim: HERO.runAtk, on: [0.2, 0.34], dmg: 30, post: 20, stam: 22, reach: 2.7, arc: 40, step: [0, 0.32, 2.9], cancel: 0.56 },
};
export const RULES = {
  hp: 100, stamina: 100, regen: 46, regenDelay: 0.55, run: 5.3, walk: 2.1, sprint: 7.6, sprintCost: 11, guardWalk: 2.4,
  roll: 21, rollSafe: [0.03, 0.4] as const, rollDist: 4.6, perfect: 0.17, flasks: 4, flaskHeal: 50, cells: 6, shotDmg: 16, parryLead: 0.45, reclaim: 0.55, reclaimHold: 1.4, critMul: 3.4,
};
export const levelCost = (lv: number): number => Math.round(70 * 1.17 ** (lv - 1) + 12 * (lv - 1));

export type Special = 'ring' | 'shots' | 'fan' | 'cross' | 'wave' | 'strike' | 'roar' | 'leap' | 'hop' | 'nib';
export interface Move {
  name: string; anim: Anim; wind: number; hit: number; end: number; dmg: number; post: number; reach: number; arc: number;
  /** Red: can't be guarded. Move, or shoot first. */ red?: boolean;
  min: number; max: number; w: number; /** Turns after you until this long before it lands. */ track?: number; step?: number; special?: Special; next?: string; nextP?: number; only2?: boolean; cd?: number;
}
type O = Partial<Omit<Move, 'anim' | 'wind' | 'hit' | 'end'>> & { t: [number, number, number]; hold?: number };
const mv = (name: string, sw: keyof typeof SWING, side: Side, o: O): Move => { const [wind, d, rec] = o.t, hit = wind + d, end = hit + rec; const { t: _t, hold, ...r } = o; void _t; return { name, anim: SWING[sw](side, { wind, hit, end, hold }), wind, hit, end, dmg: 20, post: 20, reach: 2, arc: 60, min: 0, max: 2.2, w: 1, track: 0.18, step: 0.6, ...r }; };

export interface Def { name: string; title?: string; hp: number; post: number; /** Hits knock it out of what it's doing. */ flinch: boolean; /** ...this many times running, and then it swings anyway. */ nerve: number; speed: number; scale: number; r: number; h: number; ink: number; sight: number; side: Side; moves: Move[]; keep: number; pause: [number, number]; boss?: boolean; fixed?: boolean }
export const DEFS: Record<Kind, Def> = {
  sketch: { name: 'Rough', hp: 70, post: 40, flinch: true, nerve: 2, speed: 3.1, scale: 1, r: 0.36, h: 1.75, ink: 24, sight: 11, side: 'R', keep: 2, pause: [0.7, 1.7], moves: [
    mv('slash', 'slash', 'R', { t: [0.62, 0.13, 0.75], dmg: 17, reach: 2, next: 'back', nextP: 0.5 }), mv('back', 'back', 'R', { t: [0.42, 0.12, 0.8], dmg: 17, reach: 2, w: 0 }), mv('chop', 'chop', 'R', { t: [0.95, 0.12, 0.95], dmg: 25, reach: 2.1, arc: 35, w: 0.7, step: 0.9 }), mv('rush', 'thrust', 'R', { t: [0.7, 0.13, 0.95], dmg: 21, reach: 2.2, arc: 28, min: 2.4, max: 4.6, step: 2.8, w: 0.8 })] },
  hatcher: { name: 'Hatcher', hp: 140, post: 70, flinch: true, nerve: 1, speed: 2.7, scale: 1.16, r: 0.42, h: 2, ink: 60, sight: 13, side: 'R', keep: 3, pause: [0.8, 1.8], moves: [
    mv('reap', 'slash', 'R', { t: [0.78, 0.15, 0.85], dmg: 26, post: 28, reach: 3.1, arc: 95, max: 3.2, next: 'reap2', nextP: 0.65 }), mv('reap2', 'back', 'R', { t: [0.5, 0.14, 1], dmg: 26, post: 28, reach: 3.1, arc: 95, w: 0 }), mv('spin', 'spin', 'R', { t: [1.05, 0.3, 1.1], dmg: 32, post: 40, reach: 3.2, arc: 180, max: 3, red: true, w: 0.6, step: 1.2 }), mv('drop', 'chop', 'R', { t: [0.95, 0.13, 1.05], dmg: 34, reach: 3.3, arc: 28, min: 2.2, max: 4.8, step: 2.1, w: 0.8 })] },
  quill: { name: 'Quill', hp: 46, post: 30, flinch: true, nerve: 3, speed: 2.6, scale: 0.96, r: 0.34, h: 1.7, ink: 38, sight: 25, side: 'R', keep: 9, pause: [1.3, 2.3], fixed: true, moves: [mv('throw', 'cast', 'L', { t: [0.8, 0.12, 0.6], dmg: 16, post: 14, reach: 0, min: 2.6, max: 26, special: 'nib', step: 0 }), mv('jab', 'thrust', 'R', { t: [0.6, 0.12, 0.8], dmg: 14, reach: 1.7, arc: 32, max: 2.4, step: 0.6 })] },
  eraser: { name: 'The Rubber', hp: 290, post: 120, flinch: false, nerve: 0, speed: 2.2, scale: 1.42, r: 0.72, h: 2.6, ink: 170, sight: 13, side: 'R', keep: 3, pause: [0.8, 1.6], moves: [
    mv('swipe', 'slash', 'R', { t: [0.95, 0.17, 0.95], dmg: 34, post: 46, reach: 3.2, arc: 85, max: 3.2, step: 1, next: 'swipe2', nextP: 0.45 }), mv('swipe2', 'back', 'R', { t: [0.62, 0.16, 1.15], dmg: 34, post: 46, reach: 3.2, arc: 85, w: 0, step: 1 }), mv('slam', 'slam', 'R', { t: [1.15, 0.14, 1.35], dmg: 44, reach: 2.9, arc: 40, max: 3.6, red: true, special: 'ring', step: 1.4, w: 0.9 }), mv('charge', 'thrust', 'R', { t: [0.95, 0.2, 1.2], dmg: 32, post: 40, reach: 2.7, arc: 40, min: 4, max: 8, step: 5, w: 1 })] },
  blot: { name: 'Blot', hp: 26, post: 20, flinch: true, nerve: 2, speed: 4.2, scale: 1, r: 0.36, h: 0.7, ink: 12, sight: 9, side: 'R', keep: 3, pause: [0.7, 1.8], moves: [mv('leap', 'chop', 'R', { t: [0.55, 0.26, 0.7], dmg: 13, post: 10, reach: 1, arc: 90, max: 4.4, step: 3.6, special: 'hop' })] },
  proof: { name: 'The Proofreader', title: 'Who Marks What Is Wrong', hp: 800, post: 130, flinch: false, nerve: 0, speed: 3.6, scale: 1.36, r: 0.5, h: 2.6, ink: 700, sight: 14, side: 'R', keep: 3.4, pause: [0.35, 1.1], boss: true, moves: [
    mv('strike', 'slash', 'R', { t: [0.6, 0.12, 0.6], dmg: 24, post: 26, reach: 2.9, arc: 80, max: 3, next: 'through', nextP: 0.8, step: 1.1 }), mv('through', 'back', 'R', { t: [0.34, 0.12, 0.7], dmg: 24, post: 26, reach: 2.9, arc: 80, w: 0, next: 'dot', nextP: 0.6, step: 1.1 }), mv('dot', 'thrust', 'R', { t: [0.72, 0.12, 0.95], dmg: 32, post: 34, reach: 3.2, arc: 26, w: 0, step: 2 }),
    mv('caret', 'thrust', 'R', { t: [0.62, 0.14, 0.9], dmg: 30, post: 30, reach: 3.1, arc: 26, min: 3.4, max: 8.5, step: 5.2, w: 1.3 }), mv('fan', 'cast', 'L', { t: [0.62, 0.12, 0.55], dmg: 15, post: 14, reach: 0, min: 4, max: 20, special: 'fan', step: 0, w: 0.9 }), mv('delete', 'spin', 'R', { t: [0.95, 0.28, 0.95], dmg: 36, reach: 3.2, arc: 180, max: 3.4, red: true, step: 1.4, w: 0.7 }), mv('underline', 'chop', 'R', { t: [0.95, 0.12, 1.05], dmg: 34, reach: 3, arc: 30, max: 9, min: 2, red: true, special: 'strike', step: 1, w: 0.8 })] },
  first: { name: 'The First Draft', title: 'He Who Was Drawn Over', hp: 1650, post: 190, flinch: false, nerve: 0, speed: 3.3, scale: 1.72, r: 0.7, h: 3, ink: 3500, sight: 40, side: 'L', keep: 4, pause: [0.35, 1.15], boss: true, moves: [
    mv('one', 'slash', 'L', { t: [0.72, 0.14, 0.72], dmg: 28, post: 30, reach: 4, arc: 85, max: 4, next: 'two', nextP: 0.85, step: 1.5 }), mv('two', 'back', 'L', { t: [0.44, 0.13, 0.8], dmg: 28, post: 30, reach: 4, arc: 85, w: 0, next: 'three', nextP: 0.6, step: 1.5 }), mv('three', 'chop', 'L', { t: [1.0, 0.12, 1.15], dmg: 40, post: 44, reach: 4.1, arc: 30, w: 0, step: 2, track: 0.24 }),
    mv('pierce', 'thrust', 'L', { t: [0.82, 0.15, 1.05], dmg: 36, post: 36, reach: 4.2, arc: 24, min: 4, max: 11, step: 7, w: 1.3 }), mv('buster', 'cast', 'R', { t: [0.72, 0.12, 0.75], dmg: 18, post: 18, reach: 0, min: 5, max: 40, special: 'shots', step: 0, w: 1 }), mv('fall', 'slam', 'L', { t: [1.05, 0.34, 1.3], dmg: 46, reach: 3.2, arc: 60, min: 3.5, max: 13, red: true, special: 'leap', step: 0, w: 1, track: 0.3 }), mv('sweep', 'spin', 'L', { t: [0.95, 0.28, 1], dmg: 36, reach: 4.3, arc: 180, max: 3.6, red: true, step: 0.8, w: 0.7 }),
    mv('crossout', 'roar', 'L', { t: [0.9, 0.2, 0.9], dmg: 38, reach: 0, arc: 0, max: 30, red: true, special: 'cross', step: 0, w: 1.2, only2: true, cd: 7 }), mv('redline', 'back', 'L', { t: [0.6, 0.13, 0.55], dmg: 26, post: 26, reach: 4, arc: 80, min: 2, max: 18, special: 'wave', step: 0.5, w: 1.4, only2: true, next: 'redline2', nextP: 1 }), mv('redline2', 'slash', 'L', { t: [0.5, 0.13, 0.95], dmg: 26, post: 26, reach: 4, arc: 80, special: 'wave', w: 0, only2: true, step: 0.5 })] },
};
export const ROAR = { L: SWING.roar('L', { wind: 0.7, hit: 1, end: 2.6, hold: 1 }), R: SWING.roar('R', { wind: 0.5, hit: 0.8, end: 2, hold: 0.7 }) };
export const SETS = { L: draftSet('L'), R: draftSet('R') };
