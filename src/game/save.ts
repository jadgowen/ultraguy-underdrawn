import type { Stats } from './player';
export interface Save { lv: number; stats: Stats; ink: number; items: string[]; flasks: number; cells: number; shards: number; gate: boolean; proof: boolean; first: boolean; lamp: string; lit: string[]; stain: { x: number; y: number; z: number; ink: number } | null; deaths: number; fade: number; cycle: number; met: boolean; time: number }
const KEY = 'ultraguy-underdrawn.save';
export const freshSave = (): Save => ({ lv: 1, stats: { line: 1, weight: 1, edge: 1, charge: 1 }, ink: 0, items: [], flasks: 0, cells: 0, shards: 0, gate: false, proof: false, first: false, lamp: '', lit: [], stain: null, deaths: 0, fade: 0, cycle: 0, met: false, time: 0 });
/** Again, from the top, with everything you've become; and they've been sharpened too. */
export const nextCycle = (s: Save): Save => ({ ...freshSave(), lv: s.lv, stats: s.stats, ink: s.ink, flasks: s.flasks, cells: s.cells, shards: s.shards, cycle: s.cycle + 1, deaths: s.deaths, met: false, time: s.time, items: [] });
export function readSave(): Save | null { try { const r = localStorage.getItem(KEY); return r ? { ...freshSave(), ...(JSON.parse(r) as Save) } : null; } catch { return null; } }
export function writeSave(s: Save): void { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: play on without */ } }
