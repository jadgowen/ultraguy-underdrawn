// A small drawing of everything you can own. The studio does the drawing; this only says which.
import { PROPS } from './props';
interface Shelf { url(id: string): string; canvas(id: string): HTMLCanvasElement }
let studio: Shelf | null = null; export const useStudio = (s: Shelf): void => { studio = s; };
const ARMS = ['edge', 'scalpel', 'compass', 'rule', 'brush', 'pencil', 'shears', 'phone', 'fan', 'baton', 'fist', 'mallet', 'bang', 'brolly', 'claws', 'mace', 'obelus'];
const NONE = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
export const hasIcon = (id: string): boolean => id in PROPS || ARMS.includes(id);
/** `who:` somebody, or `coat:` him in something, or just the name of a thing. */
export const icon = (id: string): string => { const q = id.includes(':') || hasIcon(id) ? id : 'mystery'; return `<img class="ic" data-ic="${q}" src="${studio?.url(q) || NONE}" alt="" draggable="false">`; };
export const drawn = (id: string): HTMLCanvasElement | null => studio?.canvas(id) ?? null;
