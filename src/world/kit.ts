// What every part of the level is made with: plain data, and a few helpers to write it. No Three.js.
import type { Box } from './collide';
import type { Look } from '../rig/bodies';

export type Mat = 'baize' | 'boxlid' | 'boardc' | 'chassis' | 'bakel' | 'dialc' | 'grille' | 'acoust' | 'studiof' | 'pave' | 'shopf' | 'tarmac' | 'bench' | 'setts' | 'lightbox' | 'cork' | 'layout' | 'galley' | 'rulex' | 'hearth' | 'mantle' | 'paper' | 'clockcase' | 'postcard' | 'walnut' | 'corp' | 'partition' | 'cabinet' | 'panel' | 'plush' | 'gboard' | 'studio' | 'backing' | 'tube' | 'mapsea' | 'night' | 'nightw' | 'quilt' | 'linen' | 'gravel' | 'ceram' | 'strip' | 'sunday' | 'lawn' | 'floorx' | 'wallx' | 'enam2' | 'sheet' | 'bit' | 'neon' | 'enam' | 'snow' | 'ice' | 'ginger' | 'red' | 'cobalt' | 'yell' | 'green' | 'rug' | 'card' | 'film' | 'damask' | 'cutmat' | 'wash1' | 'wash2' | 'wash3' | 'sand' | 'brick' | 'belt' | 'crumbs' | 'page' | 'stone' | 'flag' | 'wood' | 'dark' | 'book' | 'pale' | 'none';
export interface Solid extends Box { m: Mat; /** What it's made of, if it's `none` because something else does the drawing. */ as?: Mat; deco?: 'facadeN' | 'facadeS' | 'facadeE' | 'facadeW' | 'shelfN' | 'shelfS' | 'shelfE' | 'shelfW'; /** What it stands on, for the dressing. */ floor?: number; /** Each zone's drawn apart, so it needn't be when you're nowhere near. */ zone?: string }
export type Kind = Look | 'blot' | 'folio' | 'bloom' | 'crumb' | 'moth' | 'dart' | 'ringer' | 'crane' | 'crotchet' | 'rose' | 'serpent' | 'dragon' | 'jack' | 'clapper' | 'byte' | 'invader' | 'stamp' | 'penguin' | 'thaw' | 'goldfish' | 'tetra' | 'balloon' | 'pup' | 'odd' | 'dolly' | 'bunny' | 'hands' | 'dropcap' | 'coal' | 'typer' | 'monday' | 'pawn' | 'valve' | 'blimp' | 'word';
/** Some of them only come in pairs: whichever's left, it's this one's name that goes on it. */
export const LEAD: Partial<Record<string, Kind>> = { paste: 'cut', /* one of them's the other one, once he's got going */ word: 'doubt' }; export const lead = (k: Kind): Kind => LEAD[k] ?? k;
export type WeaponId = 'edge' | 'scalpel' | 'compass' | 'rule' | 'brush' | 'pencil' | 'shears' | 'phone' | 'fan' | 'baton' | 'fist' | 'mallet' | 'bang' | 'brolly' | 'claws' | 'mace' | 'obelus';
export interface Spawn { k: Kind; x: number; y: number; z: number; yaw: number; idle?: 'slump' | 'stand'; id: string; /** Somebody's been over this one in ink. */ elite?: boolean }
export interface Item { id: string; kind: 'flask' | 'shard' | 'cells' | 'ink' | 'weapon' | 'trinket' | 'corner' | 'bag'; w?: WeaponId; /** Which thing for the bag; n of them. */ b?: string; /** Which trinket. */ tr?: string; x: number; y: number; z: number; n?: number }
export interface Note { x: number; y: number; z: number; text: string }

export interface Area { name: string; x0: number; x1: number; z0: number; z1: number }
export interface Lamp { id: string; name: string; x: number; y: number; z: number; /** Only there once this boss is down. */ after?: Kind }
/** Something shut: a portcullis with a lever on the far side, or a door that wants a reason to open. */
export interface Gate { id: string; box: Solid; look: 'bars' | 'book' | 'plug'; lever?: { x: number; y: number; z: number }; label: string; said: string; /** What trying it from here gets you. */ shut?: { x: number; y: number; z: number; text: string }; /** Opens (at the door itself) once these are down. */ after?: Kind[] }
/** A page nobody's written on yet, and who's behind it. */
export interface Fog { k: Kind; box: Solid; /** Stand here to go in; you come out there. */ at: [number, number, number]; to: [number, number, number]; yaw: number; needs?: (s: { downed: string[] }) => boolean; /** ...and what it says until then. */ text?: string }
/** A picture you can get into; and out of, at the other end. */
export interface Picture { id: string; name: string; /** Stand here. */ at: [number, number, number]; to: [number, number, number]; yaw: number; /** Where it hangs, and which way it faces. */ hang: [number, number, number]; face: number; w: number; h: number; look: 'sea' | 'hall' | 'flip' | 'phone' | 'mirror' | 'popup' | 'music' | 'map' | 'box' | 'film' | 'arcade' | 'post' | 'globe' | 'tank' | 'funnies' | 'fridge' | 'chalk' | 'telly' | 'lights' | 'paste' | 'hearth' | 'lift' | 'games' | 'radio' | 'parade'; /** What you do with it, if that isn't stepping into it. */ label?: string; /** Shut until this one's down; and what it says until then. */ after?: Kind; text?: string }
/** A candle somebody might light. */
export interface Wick { id: string; x: number; y: number; z: number }
export interface Zone { id: string; x0: number; x1: number; z0: number; z1: number }

export const solids: Solid[] = [], spawns: Spawn[] = [], items: Item[] = [], notes: Note[] = [], areas: Area[] = [], lamps: Lamp[] = [], gates: Gate[] = [], fogs: Fog[] = [], zones: Zone[] = [], pictures: Picture[] = [], wicks: Wick[] = [];
/** Places on the floor that are really somewhere else: step on one, and you're at the other. */
export const ports: { at: [number, number, number]; to: [number, number, number] }[] = [];
let zone = 'hub';
export const inZone = (z: Zone): void => { zone = z.id; zones.push(z); };
export const s = (m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: Partial<Solid> = {}): Solid => { const b: Solid = { m, x0, x1, y0, y1, z0, z1, zone, ...o }; solids.push(b); return b; };
export const DEEP = -16;
export const ground = (x0: number, x1: number, y: number, z0: number, z1: number): Solid => s('flag', x0, x1, DEEP, y, z0, z1);
/** Steps can be walked up, so they can be jumped up on: you couldn't get anywhere by it that you couldn't get to anyway. */
export function stairsZ(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, n: number, m: Mat = 'stone'): void { const d = (z1 - z0) / n, h = (y1 - y0) / n; for (let i = 0; i < n; i++) s(m, x0, x1, DEEP, y0 + h * (i + 1), Math.min(z0 + d * i, z0 + d * (i + 1)), Math.max(z0 + d * i, z0 + d * (i + 1)), { hop: true }); }
export function stairsX(z0: number, z1: number, x0: number, x1: number, y0: number, y1: number, n: number, m: Mat = 'stone'): void { const d = (x1 - x0) / n, h = (y1 - y0) / n; for (let i = 0; i < n; i++) s(m, Math.min(x0 + d * i, x0 + d * (i + 1)), Math.max(x0 + d * i, x0 + d * (i + 1)), DEEP, y0 + h * (i + 1), z0, z1, { hop: true }); }
/** A way that's shut, not a thing that's drawn: the box alone. */
export const shut = (id: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Solid => ({ m: 'none', id, x0, x1, y0, y1, z0, z1 });
