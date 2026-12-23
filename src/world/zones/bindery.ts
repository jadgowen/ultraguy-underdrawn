// The Bindery, west of the court. Books for buildings: Stacks -> under the presses -> the Sewing Room -> up the Spine
// (whose foot has a gate back to the Stacks) -> the Cutting Mat.
import { areas, DEEP, fogs, gates, ground, inZone, items, lamps, notes, s, solids, shut, spawns, stairsZ } from '../kit';

// I. The Bindery, west of the court, behind the door the Proofreader kept shut. Books for buildings.
// Stacks -> under the presses -> the Sewing Room -> up the Spine (whose foot has a gate back to the Stacks) -> the Cutting Mat.
inZone({ id: 'bindery', x0: -70, x1: -13, z0: 24, z1: 126 });
ground(-44, -20, 3, 26, 50); s('stone', -46, -20, DEEP, 15, 24, 26, { deco: 'shelfN' }); s('stone', -44, -28, DEEP, 15, 50, 52, { deco: 'shelfS' }); s('stone', -23, -20, DEEP, 15, 50, 52); s('stone', -28, -23, 8, 15, 50, 52); ground(-28, -23, 3, 50, 52);
s('stone', -46, -44, DEEP, 15, 26, 30, { deco: 'shelfE' }); s('stone', -46, -44, DEEP, 15, 34, 50, { deco: 'shelfE' }); s('stone', -46, -44, 8, 15, 30, 34); ground(-46, -44, 3, 30, 34);
for (const [x0, x1, z0, z1] of [[-38, -27, 35.4, 36.9], [-41, -30, 42.4, 43.9]]) { s('dark', x0, x1, 3, 8.5, z0, z1, { deco: 'shelfN' }); s('none', x0, x1, 3, 8.5, z0, z1, { deco: 'shelfS' }); }
// the presses
ground(-28, -23, 3, 52, 78); s('stone', -30, -28, DEEP, 15, 52, 73); s('stone', -23, -20, DEEP, 15, 52, 80); s('stone', -30, -28, 8, 15, 73, 78); ground(-30, -28, 3, 73, 78); s('stone', -30, -23, DEEP, 15, 78, 80, { deco: 'shelfS' }); s('dark', -44, -30, DEEP, 15, 52, 58);
// the Sewing Room, and the gutter down the middle of it
ground(-42, -30, 3, 60, 84); ground(-62, -50, 3, 60, 84); s('wood', -50, -42, 2.5, 3, 64, 66.4); s('wood', -50, -42, 2.5, 3, 77, 79.4);
s('stone', -64, -60, DEEP, 15, 58, 60); s('stone', -56, -28, DEEP, 15, 58, 60, { deco: 'shelfN' }); s('stone', -60, -56, 8, 15, 58, 60); s('stone', -64, -28, DEEP, 15, 84, 86, { deco: 'shelfS' }); s('stone', -64, -62, DEEP, 15, 60, 86, { deco: 'shelfE' }); s('stone', -30, -28, DEEP, 15, 78, 86);
// the Spine: two flights, up the inside
ground(-62, -46, 3, 26, 60); s('stone', -64, -62, DEEP, 27, 24, 58, { deco: 'shelfE' }); s('stone', -62, -46, DEEP, 27, 24, 26, { deco: 'shelfN' }); s('stone', -46, -44, DEEP, 15, 50, 58);
stairsZ(-62, -56.5, 50, 32, 3, 10, 22); ground(-62, -51, 10, 26, 32); stairsZ(-56.5, -51, 32, 50, 10, 17, 22); s('wood', -56.5, -46, 16.5, 17, 50, 58); s('wood', -55, -52, 16.5, 17, 58, 88);
// the Cutting Mat
ground(-60, -47, 17, 88, 94); ground(-55, -52, 17, 94, 95); s('stone', -70, -55, DEEP, 23.5, 94, 95, { deco: 'shelfS' }); s('stone', -52, -37, DEEP, 23.5, 94, 95, { deco: 'shelfS' }); s('stone', -55, -52, 22, 23.5, 94, 95);
s('cutmat', -69, -38, DEEP, 17, 95, 125); s('stone', -70, -69, DEEP, 18.3, 95, 126); s('stone', -38, -37, DEEP, 18.3, 95, 126); s('stone', -69, -38, DEEP, 18.3, 125, 126); s('stone', -60.6, -60, DEEP, 18.1, 88, 94); s('stone', -47, -46.4, DEEP, 18.1, 88, 94); s('stone', -60, -55, DEEP, 18.1, 87.4, 88); s('stone', -52, -47, DEEP, 18.1, 87.4, 88);
for (const [x0, x1, y, h, z0, z1] of [[-43.6, -42, 3, 1.2, 45, 47], [-22.6, -20.4, 3, 1.6, 47, 49.6], [-40, -38, 3, 1.3, 70, 73], [-55, -53, 3, 1.4, 69, 71], [-34, -32, 3, 1, 60.4, 62]]) s('book', x0, x1, y, y + h, z0, z1);
/** The bookbinder's presses: they come down on a beat, on you or on whoever's chasing you. */
export interface Press { x0: number; x1: number; z0: number; z1: number; y: number; off: number; /** You go through it east to west. */ alongX?: boolean }
export const presses: Press[] = [{ x0: -28, x1: -23, z0: 55.2, z1: 58, y: 3, off: 0 }, { x0: -28, x1: -23, z0: 61, z1: 63.8, y: 3, off: 1.1 }, { x0: -28, x1: -23, z0: 66.8, z1: 69.6, y: 3, off: 2.2 }];
export const PRESS = { period: 3.5, open: 3.3, warn: 1.9, fall: 2.35, land: 2.47, lift: 2.95 };
/** How far up a press is (0 is on the floor), and whether it's down. */
export function pressAt(p: Press, time: number): { gap: number; down: boolean; t: number } {
  const t = (time + p.off) % PRESS.period, P = PRESS; if (t < P.warn) return { gap: P.open, down: false, t }; if (t < P.fall) return { gap: P.open + Math.sin(t * 90) * 0.04 - (t - P.warn) * 0.3, down: false, t };
  if (t < P.land) return { gap: P.open * (1 - ((t - P.fall) / (P.land - P.fall)) ** 2), down: false, t }; if (t < P.lift) return { gap: 0, down: true, t }; const k = (t - P.lift) / (P.period - P.lift); return { gap: P.open * k * k * (3 - 2 * k), down: false, t };
}

gates.push(
  { id: 'bind', look: 'book', box: shut('bind', -14.4, -13.8, 3, 7.5, 38, 41), after: ['proof'], label: 'Open the binding', said: 'THE BINDERY IS OPEN', shut: { x: -13.2, y: 3, z: 39.5, text: 'Bound shut, and signed across the join in red. Whoever marks things in red would have to be seen to first.' } },
  { id: 'gate2', look: 'bars', box: shut('gate2', -45.2, -44.8, 3, 8, 30, 34), lever: { x: -47, y: 3, z: 33 }, label: 'Raise the gate', said: 'THE WAY BACK IS OPEN', shut: { x: -43.6, y: 3, z: 32, text: 'Does not open from this side.' } });
fogs.push({ k: 'rule', box: shut('fog2', -55, -52, 17, 22, 94.3, 94.8), at: [-53.5, 17, 93.3], to: [-53.5, 17, 97.5], yaw: 0 });
lamps.push({ id: 'stacks', name: 'THE STACKS', x: -23.5, y: 3, z: 31 });
spawns.push(
  { k: 'stitch', x: -36, y: 3, z: 39.6, yaw: 90, id: 'c1' }, { k: 'sketch', x: -42, y: 3, z: 38, yaw: 60, idle: 'slump', id: 'c2' }, { k: 'sketch', x: -31, y: 3, z: 46.5, yaw: 60, idle: 'stand', id: 'c3' }, { k: 'quill', x: -31, y: 8.5, z: 36.1, yaw: 70, id: 'c4' }, { k: 'folio', x: -39.5, y: 3, z: 47.5, yaw: 90, id: 'f1' },
  { k: 'sketch', x: -25.5, y: 3, z: 65.4, yaw: 180, idle: 'stand', id: 'c5' }, { k: 'sketch', x: -26, y: 3, z: 74.5, yaw: 180, idle: 'stand', id: 'c6' },
  { k: 'stitch', x: -37, y: 3, z: 67, yaw: 60, id: 'c7' }, { k: 'folio', x: -32, y: 3, z: 82.2, yaw: 180, id: 'f2' }, { k: 'quill', x: -59.5, y: 3, z: 81, yaw: 100, id: 'c8' }, { k: 'stitch', x: -55, y: 3, z: 77, yaw: 90, id: 'c9' }, { k: 'eraser', x: -57, y: 3, z: 65, yaw: 60, id: 'c10' },
  { k: 'hatcher', x: -48.5, y: 3, z: 42, yaw: 0, id: 'c11' }, { k: 'folio', x: -48.5, y: 3, z: 27.6, yaw: 0, id: 'f3' }, { k: 'sketch', x: -58, y: 10, z: 29.5, yaw: 0, idle: 'stand', id: 'c12' }, { k: 'sketch', x: -53, y: 10, z: 28, yaw: -90, idle: 'slump', id: 'c13' },
  { k: 'quill', x: -48, y: 17, z: 56.5, yaw: 200, id: 'c14' }, { k: 'stitch', x: -53.5, y: 17, z: 76, yaw: 180, id: 'c15' }, { k: 'rule', x: -53.5, y: 17, z: 115, yaw: 180, id: 'rule' });
items.push(
  { id: 't11', kind: 'trinket', tr: 'thimble', x: -61, y: 3, z: 82.8 }, { id: 't12', kind: 'trinket', tr: 'thread', x: -31.2, y: 3, z: 82.6 }, { id: 'h1', kind: 'bag', b: 'filing', n: 2, x: -42.8, y: 3, z: 27.2 }, { id: 'h2', kind: 'bag', b: 'gilt', n: 1, x: -29.2, y: 3, z: 77 }, { id: 'h3', kind: 'bag', b: 'match', n: 3, x: -52, y: 3, z: 82.8 }, { id: 'h4', kind: 'bag', b: 'blue', n: 1, x: -61, y: 10, z: 27 }, { id: 'h5', kind: 'bag', b: 'filing', n: 2, x: -58.8, y: 17, z: 93 },
  { id: 't2', kind: 'trinket', tr: 'blotter', x: -56.8, y: 10, z: 27.2 }, { id: 't3', kind: 'trinket', tr: 'tracing', x: -51.6, y: 3, z: 83 }, { id: 't4', kind: 'trinket', tr: 'spring', x: -21.4, y: 3, z: 27.6 }, { id: 'n2', kind: 'corner', x: -47.2, y: 3, z: 57 },
  { id: 'j1', kind: 'flask', x: -43, y: 3, z: 27.4 }, { id: 'j2', kind: 'shard', x: -60.8, y: 3, z: 61.2 }, { id: 'j3', kind: 'ink', x: -31, y: 3, z: 61.2, n: 500 }, { id: 'j4', kind: 'cells', x: -61, y: 10, z: 27.2 }, { id: 'j5', kind: 'shard', x: -58.8, y: 17, z: 89.4 }, { id: 'j6', kind: 'ink', x: -47.2, y: 17, z: 51.2, n: 700 });
notes.push(
  { x: -18, y: 3, z: 39, text: 'Finished things are taken to be bound. I never sent anything here. They came by themselves, and waited.' },
  { x: -29.4, y: 3, z: 40, text: 'Some of these are not books. If one of them is shining at you, ask yourself who left it there.' },
  { x: -25.5, y: 3, z: 53.2, text: 'It shivers before it drops. Everything heavy does. It does not care whose side you are on.' },
  { x: -41, y: 3, z: 74, text: 'Mind the gutter. Things written in the gutter are lost when the book is closed.' },
  { x: -48.4, y: 3, z: 55, text: 'She threads you, and pulls. Step aside or turn it, and she has nothing to pull on.' },
  { x: -50.2, y: 17, z: 90.6, text: 'I needed a straight line, so I made somebody who could not bend. He stood up here and waited to be told he could stop. I gave his name to a better one.' });
areas.push(
  { name: 'The Stacks', x0: -44, x1: -20.5, z0: 26, z1: 50 }, { name: 'The Presses', x0: -28, x1: -23, z0: 53, z1: 77 }, { name: 'The Sewing Room', x0: -62, x1: -31, z0: 60.5, z1: 84 }, { name: 'The Spine', x0: -62, x1: -46.5, z0: 26, z1: 57 }, { name: 'The Cutting Mat', x0: -69, x1: -38, z0: 88, z1: 125 });
// The tops of the shelves aren't a way to anywhere. (He can jump.)
for (const b of solids.filter((q) => q.zone === 'bindery' && q.y1 === 15 && q.x1 > -50)) s('none', Math.max(-50, b.x0), b.x1, 15, 24, b.z0, b.z1, { cam: false });
