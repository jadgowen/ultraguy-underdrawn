import type { WeaponId } from '../world/kit';
import type { Stats } from './player';
export interface Save { lv: number; stats: Stats; ink: number; items: string[]; flasks: number; cells: number; shards: number; /** Gates and doors that've been opened. */ open: string[]; /** Bosses that're finished with. */ downed: string[]; lamp: string; lit: string[]; stain: { x: number; y: number; z: number; ink: number } | null; deaths: number; fade: number; cycle: number; met: boolean; time: number; /** Trinkets he's got, and the two he's wearing. */ trinkets: string[]; worn: string[]; dog: boolean; weapons: WeaponId[]; weapon: WeaponId }
const KEY = 'ultraguy-underdrawn.save';
export const freshSave = (): Save => ({ lv: 1, stats: { line: 1, weight: 1, edge: 1, charge: 1 }, ink: 0, items: [], flasks: 0, cells: 0, shards: 0, open: [], downed: [], lamp: '', lit: [], stain: null, deaths: 0, fade: 0, cycle: 0, met: false, time: 0, trinkets: [], worn: [], dog: false, weapons: ['edge'], weapon: 'edge' });
/** Again, from the top, with everything you've become; and they've been sharpened too. */
export const nextCycle = (s: Save): Save => ({ ...freshSave(), lv: s.lv, stats: s.stats, ink: s.ink, flasks: s.flasks, cells: s.cells, shards: s.shards, cycle: s.cycle + 1, deaths: s.deaths, met: false, time: s.time, items: [], trinkets: s.trinkets, worn: s.worn, weapons: s.weapons, weapon: s.weapon });
type Old = Partial<Save> & { gate?: boolean; proof?: boolean; first?: boolean };
/** Saves from the first version kept a yes or no for each of these. */
export function mend(o: Old): Save { const { gate, proof, first, ...k } = o; const s = { ...freshSave(), ...k }; if (gate && !s.open.includes('gate')) s.open.push('gate'); if (proof && !s.downed.includes('proof')) s.downed.push('proof'); if (first && !s.downed.includes('first')) s.downed.push('first'); return s; }
export function readSave(): Save | null { try { const r = localStorage.getItem(KEY); return r ? mend(JSON.parse(r) as Old) : null; } catch { return null; } }
export function writeSave(s: Save): void { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: play on without */ } }
