// Whose pad it is, and what's printed on it. The buttons are in the same places on all of them; it's only the names that move about.
export type PadKind = 'xbox' | 'ps5' | 'ps4' | 'switch';
export const PAD_KINDS: PadKind[] = ['xbox', 'ps5', 'ps4', 'switch'];
export const PAD_NAMES: Record<PadKind, string> = { xbox: 'Xbox', ps5: 'PS5', ps4: 'PS4', switch: 'Switch' };
/** By where it is: a is the bottom one, b the right, x the left, y the top. L and R are the sticks themselves; ls and rs are pushing them in. */
export type PadBtn = 'a' | 'b' | 'x' | 'y' | 'lb' | 'rb' | 'lt' | 'rt' | 'view' | 'menu' | 'ls' | 'rs' | 'up' | 'down' | 'left' | 'right' | 'dpad' | 'L' | 'R';
type Words = Record<Exclude<PadBtn, 'up' | 'down' | 'left' | 'right' | 'dpad' | 'L' | 'R'>, string>;
const PS: Words = { a: 'Cross', b: 'Circle', x: 'Square', y: 'Triangle', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', view: 'Create', menu: 'Options', ls: 'L3', rs: 'R3' };
const WORDS: Record<PadKind, Words> = {
  xbox: { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', view: 'View', menu: 'Menu', ls: 'LS', rs: 'RS' }, ps5: PS, ps4: { ...PS, view: 'Share' },
  /* the other way round from everybody else's */ switch: { a: 'B', b: 'A', x: 'Y', y: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', view: '−', menu: '+', ls: 'LS', rs: 'RS' },
};
const DIRS: Partial<Record<PadBtn, string>> = { up: 'D-pad up', down: 'D-pad down', left: 'D-pad left', right: 'D-pad right', dpad: 'D-pad', L: 'Left stick', R: 'Right stick' };
/** In words, for the middle of a sentence. */
export const padWord = (b: PadBtn, k: PadKind): string => DIRS[b] ?? WORDS[k][b as keyof Words];
const svg = (s: string): string => `<svg viewBox="0 0 16 16" aria-hidden="true">${s}</svg>`;
const SHAPES: Partial<Record<PadBtn, string>> = { a: svg('<path d="M3.2 3.2l9.6 9.6M12.8 3.2l-9.6 9.6"/>'), b: svg('<circle cx="8" cy="8" r="5.4"/>'), x: svg('<path d="M3.2 3.2h9.6v9.6H3.2z"/>'), y: svg('<path d="M8 2.6l6 10.2H2z"/>') };
const ARM: Record<string, string> = { up: 'M6 1h4v5H6z', down: 'M6 10h4v5H6z', left: 'M1 6h5v4H1z', right: 'M10 6h5v4h-5z' };
const cross = (on: string): string => svg(`<path class="d" d="M6 1h4v5h5v4h-5v5H6v-5H1V6h5z"/>${ARM[on] ? `<path class="on" d="${ARM[on]}"/>` : ''}`);
/** What's drawn on the button. */
export const padFace = (b: PadBtn, k: PadKind): { cls: string; html: string } => {
  if (b === 'L' || b === 'R') return { cls: 'stick', html: b }; if (DIRS[b]) return { cls: 'dpad', html: cross(b) };
  const ps = k === 'ps5' || k === 'ps4'; if (SHAPES[b]) return { cls: `face ${ps ? 'ps' : k} f-${b}`, html: ps ? SHAPES[b]! : WORDS[k][b as keyof Words] }; return { cls: 'btn', html: WORDS[k][b as keyof Words] };
};
/** Going by what it says it is. Anything that won't say is laid out like the first of them. */
export const kindOf = (id: string): PadKind => {
  const s = id.toLowerCase(), sony = /054c|(^|\D)54c-/.test(s);
  if (/dualsense|0ce6|0df2|(^|\D)54c-(ce6|df2)/.test(s)) return 'ps5'; if (sony || /dualshock|playstation|ps[345]\b/.test(s)) return /ps5/.test(s) ? 'ps5' : 'ps4';
  if (/057e|(^|\D)57e-|nintendo|joy-?con|switch|pro controller/.test(s)) return 'switch'; return 'xbox';
};
/** What he's got in his hands this minute. `pick` is what the player says it is, if they'd rather say. */
export const held = { on: false, found: 'xbox' as PadKind, seen: false, pick: 'auto' as PadKind | 'auto', get kind(): PadKind { return this.pick === 'auto' ? this.found : this.pick; } };
/** Everything there's a key for, and what it is on either. */
const BIND = { use: ['E', 'a'], ok: ['Enter', 'a'], back: ['Esc', 'b'], alt: ['R', 'x'], heal: ['R', 'x'], shoot: ['F', 'lt'], art: ['G', 'y'], swap: ['X', 'right'], item: ['T', 'up'], next: ['Z', 'left'], way: ['N', 'down'], map: ['M', 'ls'], cut: ['Click', 'rb'], prev: ['Q', 'lb'], turn: ['E', 'rb'], point: ['WASD', 'L'], zoom: ['wheel', 'R'], step: ['arrows', 'dpad'] } as const satisfies Record<string, readonly [string, PadBtn]>;
export type Bound = keyof typeof BIND;
export const padKey = (b: PadBtn, tag = 'kbd', k = held.kind): string => { const f = padFace(b, k); return `<${tag} class="pad ${f.cls}" title="${padWord(b, k)}">${f.html}</${tag}>`; };
/** A key to press, drawn: on whichever he's using. */
export const key = (a: Bound, tag = 'kbd'): string => (held.on ? padKey(BIND[a][1], tag) : `<${tag}>${BIND[a][0]}</${tag}>`);
