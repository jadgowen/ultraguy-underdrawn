// How hard everything is, and how good he is at it. One place for all of it, so that the two can be kept in step.
import type { Kind } from '../world/kit';

/** About how many of them you'd have put down by the time you got to each of these. */
export const STAGE: Partial<Record<Kind, number>> = { proof: 0, rule: 1, bleed: 2, sitter: 3, slate: 4, eight: 4, tween: 5, phone: 6, maestro: 7, lamp: 8, king: 8, postmaster: 9, poser: 10, dragon: 10, p2: 12, editor: 12, punch: 13, goldfish: 14, thaw: 14, first: 15, weather: 16, teacher: 17, doubt: 17, word: 17, dad: 18, hands: 20, cut: 20, paste: 20, monday: 20, chair: 22, member: 22, house: 22, voice: 22, blimp: 24 };
export const PLACE: Record<string, number> = { hub: 0, hall: 2, house: 2, street: 3, bindery: 1, wash: 2, gallery: 3, picture: 3, mill: 4, eight: 4, flip: 5, wires: 6, score: 7, hours: 8, popup: 8, post: 9, toys: 10, edge: 10, arcade: 12, cuts: 12, funnies: 13, tank: 14, globe: 14, telly: 16, chalk: 17, fridge: 18, lights: 20, paste: 20, mantel: 20, office: 22, games: 22, radio: 22, parade: 24 };
/** Life, for somebody that far in. */
export const press = (stage: number): number => 1 + 0.12 * stage;
/** What they do to you grows by some of that. */
export const BITE = 0.32;
/** Leave somewhere till later and it'll have been drawn over since: most of the way to where you are, never past it. */
export const caught = (stage: number, downed: number): number => stage + 0.6 * Math.max(0, downed - stage);
/** What they've got on them doesn't grow as quickly as they do. */
export const purse = (stage: number): number => 1 + (press(stage) - 1) * 0.5;

/** The first ten of anything count in full, the next ten for half, and after that it's only for the love of it. */
export const worth = (n: number): number => Math.min(n, 10) + 0.5 * Math.min(Math.max(n - 10, 0), 10) + 0.2 * Math.max(n - 20, 0);
export const PER = { line: 10, weight: 6, edge: 0.055, press: 0.055, finish: 0.04, charge: 0.08, stock: 0.035, guard: 0.04, flourish: 0.06, does: 0.05, well: 0.04, bag: 0.07, shard: 0.04, temper: 0.05, kept: 3 } as const;
/** What a stat at that number adds. */
export const adds = (k: keyof typeof PER, stat: number): number => worth(stat - 1) * PER[k];
/** Inkwells and cells: the first few you find are one more each. After that, it's every so often, and they run deeper. */
export const WELLS = { full: 3, then: 4, deep: 0.02 }, LOADS = { full: 6, then: 4 };
export const wells = (found: number): number => Math.min(found, WELLS.full) + Math.floor(Math.max(0, found - WELLS.full) / WELLS.then);
export const loads = (found: number): number => Math.min(found, LOADS.full) + Math.floor(Math.max(0, found - LOADS.full) / LOADS.then);

/** Who's got the colours now. The three who used to keep them lent them out. */
export const COLOURS = { yellow: 'poser', blue: 'postmaster', red: 'thaw' } as const satisfies Record<string, Kind>;
export const KEEPERS: Kind[] = Object.values(COLOURS);
