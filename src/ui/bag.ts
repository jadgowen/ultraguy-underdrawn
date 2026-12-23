// The bag: what he's got, what he's wearing, what he's made of, what he's read, and who he's met.
import type { Game } from '../game/game';
import { COATS, ITEMS, STATS, USABLE } from '../game/items';
import { ARTS, DEFS, WEAPON_ORDER, WEAPONS } from '../game/moves';
import type { Stats } from '../game/player';
import { TRINKETS } from '../game/trinkets';
import { WHO } from '../game/who';
import { POWERS } from '../game/prizes';
import { areas, type Kind, notes } from '../world/level';
import { icon } from './icons';
import type { Cell, Menu } from './menu';

const TABS = ['Bag', 'Arms', 'Worn', 'Himself', 'Pages', 'Who']; const pc = (n: number): string => `${Math.round(n * 100)}%`;
const lines = (l: [string, string | number][]): string => `<dl>${l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
export const statKeys = Object.keys(STATS) as (keyof Stats)[];
/** What a stat's doing for him now, and what one more would do. */
export function statNow(g: Game, k: keyof Stats, more = 0): string {
  const s = g.save.stats[k] - 1 + more, p = g.player;
  return { line: `${p.maxHp + more * 11} life`, weight: `${p.maxStam + more * 7} stamina`, edge: `cuts +${pc(s * 0.075)}`, press: `nerve +${pc(s * 0.06)}, finishing +${pc(s * 0.045)}`, charge: `shots +${pc(s * 0.08)}, ${p.maxCells - Math.floor((g.save.stats.charge - 1) / 2) + Math.floor(s / 2)} cells`, stock: `hurt −${pc(1 - 1 / (1 + s * 0.035))}, guard −${pc(1 - 1 / (1 + s * 0.04))}`, flourish: `fills +${pc(s * 0.07)}, does +${pc(s * 0.06)}`, pigment: `inkwells +${pc(s * 0.045)}, bag +${pc(s * 0.08)}` }[k];
}
export function openBag(g: Game, menu: Menu, back: () => void, tab = 0, sel = 0): void {
  const s = g.save, p = g.player, again = (i: number): void => { g.persist(); openBag(g, menu, back, tab, i); }; const cells: Cell[] = []; let empty = '', side = '';
  const add = (id: string, name: string, text: string, o: Partial<Cell> = {}): void => void cells.push({ icon: id, name, text, ...o });
  if (tab === 0) {
    for (const id of [...USABLE, 'filing']) { const n = s.bag[id] ?? 0; if (!n) continue; const d = ITEMS[id], i = cells.length, use = USABLE.includes(id); add(id, d.name, d.text, { n: `${n}`, on: s.quick === id, hint: use ? (s.quick === id ? 'On top of the bag' : 'Put it on top') : '', go: use ? () => { s.quick = id; again(i); } : undefined, alt: d.how === 'drink' && id !== 'plane' && !g.fighting ? { t: 'Use it now', go: () => { if (g.cant(id)) return; g.useItem(id); again(i); } } : undefined }); }
    add('flask', 'Inkwells', 'Orange. Filled again whenever you rest.', { n: `${p.flasks}/${p.maxFlasks}` }); add('cells', 'Cells', 'For the Ultra Gun. Filled again whenever you rest.', { n: `${p.cells}/${p.maxCells}` });
    if (s.shards) add('shard', 'Whetstones', `Every blade you own cuts ${pc(s.shards * 0.14)} deeper for them.`, { n: `${s.shards}` }); if (g.corners) add('corner', 'Torn Corners', 'Off the same page. There are four.', { n: `${g.corners}/4` });
    for (const [k, id, n, t] of [['rule', 'yellow', 'Yellow', 'The first of the three.'], ['bleed', 'bluec', 'Blue', 'It runs through your fingers, and stays.'], ['slate', 'redc', 'Red', 'Not the pen\'s red. The other kind.']] as const) if (g.down(k)) add(id, n, t); if (s.items.includes('hook')) add('hook', 'A Spare Hook', 'Off the back of a picture. Room to wear a third thing.'); for (const [id, [n, t]] of Object.entries(POWERS)) if (s.items.includes(id)) add(id, n, t);
  }
  if (tab === 1) for (const w of WEAPON_ORDER) { const d = WEAPONS[w], i = cells.length; if (!s.weapons.includes(w)) { cells.push({ icon: 'mystery', name: 'Not found', text: 'Something ought to hang here.', dim: true }); continue; } const t = s.temper[w] ?? 0, k = (1 + t * 0.07) * (1 + s.shards * 0.14) * (1 + (s.stats.edge - 1) * 0.075); add(w, d.name + (t ? ` +${t}` : ''), `${d.text}${lines([['Light cut', Math.round(d.moves.light1.dmg * k)], ['Heavy cut', Math.round(d.moves.heavy.dmg * k)], ['On their nerve', Math.round(d.moves.light1.post * p.nerve)], ['Reach', `${d.moves.light1.reach.toFixed(1)} m`], ['Breath', d.moves.light1.stam]])}<b>${ARTS[w].name.toLowerCase()}</b> ${ARTS[w].text}`, { on: s.weapon === w, n: t ? `+${t}` : '', hint: s.weapon === w ? 'In his hand' : 'Take it up', go: () => { s.weapon = w; p.wield(w); again(i); } }); }
  if (tab === 2) { side = `${s.worn.length} of ${g.slots} worn`; for (const id of Object.keys(TRINKETS)) { const i = cells.length, t = TRINKETS[id]; if (!s.trinkets.includes(id)) { cells.push({ icon: 'mystery', name: 'Not found', text: t.price ? 'The dog might know.' : 'Somewhere down here.', dim: true }); continue; } const on = s.worn.includes(id); add(id, t.name, t.text, { on, hint: on ? 'Take it off' : 'Wear it', go: () => { if (on) s.worn = s.worn.filter((q) => q !== id); else { while (s.worn.length >= g.slots) s.worn.shift(); s.worn.push(id); } again(i); } }); } }
  if (tab === 3) {
    side = `<table>${statKeys.map((k) => `<tr><td>${icon(k)}${STATS[k].name}</td><td>${s.stats[k]}</td><td>${statNow(g, k)}</td></tr>`).join('')}</table>${lines([['Drawn', `${s.lv} ${s.lv === 1 ? 'time' : 'times'}`], ['Rubbed out', s.deaths], ['Put down', Object.values(s.kills).reduce((a, b) => a + b, 0)], ['Page', s.cycle + 1]])}<p>How he is painted:</p>`;
    for (const [id, c] of Object.entries(COATS)) { const i = cells.length, ok = (!c.after && !c.far) || (!!c.after && s.downed.includes(c.after)) || s.coats.includes(id); cells.push(ok ? { icon: `coat:${id}`, name: c.name, text: c.text, on: s.coat === id, hint: s.coat === id ? 'He has it on' : 'Paint him', go: () => { s.coat = id; if (!s.coats.includes(id)) s.coats.push(id); p.coat(id); again(i); } } : { icon: 'mystery', name: 'Not found', text: 'Somebody is wearing this one.', dim: true }); }
  }
  if (tab === 4) { side = `${s.read.length} of ${notes.length} found`; empty = 'He writes on scraps, and leaves them on the floor.'; for (const n of notes) if (s.read.includes(`${n.x},${n.z}`)) add('note', areas.find((a) => n.x > a.x0 && n.x < a.x1 && n.z > a.z0 && n.z < a.z1)?.name ?? 'On the way', `<q>${n.text}</q>`, { flat: true }); }
  if (tab === 5) { empty = 'Nobody, yet.'; for (const k of Object.keys(WHO) as Kind[]) { const n = s.kills[k] ?? 0; if (!n && !g.down(k)) { cells.push({ icon: 'mystery', name: 'Not met', text: '', dim: true }); continue; } const d = DEFS[k]; cells.push({ icon: `who:${k}`, name: d.name, text: `${WHO[k]}${lines(d.boss ? [['Known as', d.title ?? '']] : [['Put down', n], ['Worth', `${d.ink} ink`]])}`, n: d.boss ? '' : `${n}` }); } }
  menu.grid({ title: '', tabs: TABS, tab, go: (t) => openBag(g, menu, back, t), cells, sel, side, empty, back, foot: `${s.ink.toLocaleString('en')} ink` });
}
