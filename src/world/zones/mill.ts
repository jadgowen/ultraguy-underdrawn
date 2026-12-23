// The Eraser Mill, out past the Terrace: where things are made to have never been. Belts, presses, drums that come down
// the stairs. Yard -> the belts -> the drum stair -> the Crumb Loft (and down again to the Yard) -> the Slate.
import { areas, DEEP, fogs, gates, ground, inZone, items, lamps, notes, s, shut, spawns, stairsZ } from '../kit';
import { type Press, presses } from './bindery';

inZone({ id: 'mill', x0: 75, x1: 142, z0: 56, z1: 140 });
const T = 20;
s('wood', 74.6, 84, 8.5, 9, 66.4, 69.6); ground(84, 100, 9, 60, 76); s('brick', 82, 84, DEEP, T, 58, 66.4); s('brick', 82, 84, DEEP, T, 69.6, 78); s('brick', 82, 84, 14, T, 66.4, 69.6); s('brick', 82, 142, DEEP, T, 58, 60); s('brick', 82, 90, DEEP, T, 76, 78); s('brick', 94, 120, DEEP, T, 76, 78); s('brick', 90, 94, 14, T, 76, 78);
s('brick', 100, 101, DEEP, T, 60, 62); s('brick', 100, 101, DEEP, T, 74, 76); s('brick', 100, 101, 15, T, 62, 74);
// the belts
ground(100, 105, 9, 60, 76); s('belt', 105, 121, 8.3, 9, 61, 67); s('belt', 105, 121, 8.3, 9, 69, 75); ground(121, 127, 9, 60, 76); s('brick', 127, 129, DEEP, T, 60, 78); s('brick', 126, 129, DEEP, T, 76, 78);
export interface Belt { x0: number; x1: number; z0: number; z1: number; y: number; vx: number; vz: number }
/** What's under your feet, if it's going somewhere. */
export const belts: Belt[] = [{ x0: 105, x1: 121, z0: 61, z1: 67, y: 9, vx: -2.7, vz: 0 }, { x0: 105, x1: 121, z0: 69, z1: 75, y: 9, vx: 2.4, vz: 0 }];
for (const p of [{ x0: 107.5, x1: 110.5, z0: 69, z1: 75, y: 9, off: 0.4 }, { x0: 114, x1: 117, z0: 69, z1: 75, y: 9, off: 2 }] as Press[]) presses.push({ ...p, alongX: true });
// the drum stair
stairsZ(120, 126, 78, 94, 9, 15, 20); ground(120, 126, 9, 76, 78); s('brick', 118, 120, DEEP, T + 3, 78, 92); s('brick', 126, 128, DEEP, T + 3, 78, 92);
export interface Drum { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; period: number; off: number }
export const drums: Drum[] = [{ x0: 120.1, x1: 123, z0: 94, z1: 74, y0: 15, y1: 9, period: 6, off: 0 }, { x0: 123, x1: 125.9, z0: 94, z1: 74, y0: 15, y1: 9, period: 6, off: 3 }];
export const DRUM = { roll: 3.4, r: 0.85 };
/** Where a drum's got to; null while there isn't one. */
export function drumAt(d: Drum, time: number): { y: number; z: number; k: number } | null { const t = (time + d.off) % d.period; if (t > DRUM.roll) return null; const k = (t / DRUM.roll) ** 1.35, z = d.z0 + (d.z1 - d.z0) * k; return { z, k, y: Math.max(d.y1, Math.min(d.y0, 9 + ((z - 78) / 16) * 6)) }; }
// the Crumb Loft, and the way down again
ground(110, 136, 15, 94, 104); s('brick', 136, 138, DEEP, T + 3, 92, 106); s('brick', 128, 136, DEEP, T + 3, 92, 94); s('brick', 110, 118, DEEP, T + 3, 92, 94); s('wood', 96, 110, 14.5, 15, 96.4, 99.2); ground(88, 96, 15, 96, 102); stairsZ(90, 94, 78, 96, 9, 15, 20); ground(90, 94, 9, 76, 78); s('brick', 88, 90, DEEP, T, 78, 96); s('brick', 94, 96, DEEP, T, 78, 96); s('brick', 86, 88, DEEP, T, 94, 104); s('brick', 88, 96, DEEP, T, 102, 104);
// the Slate: laid in squares, because squares can be taken away
s('brick', 106, 121, DEEP, T + 4, 104, 106); s('brick', 125, 138, DEEP, T + 4, 104, 106); s('brick', 121, 125, 20.4, T + 4, 104, 106); ground(121, 125, 15, 104, 106);
export const TILE = { x0: 108, z0: 106, n: 6, size: 5, y: 15 };
s('brick', 107, 108, DEEP, 16.2, 106, 137); s('brick', 138, 139, DEEP, 16.2, 106, 137); s('brick', 107, 139, DEEP, 16.2, 136, 137);
for (const [x0, x1, y, h, z0, z1] of [[84.4, 86.4, 9, 1.4, 72, 75], [97, 99.4, 9, 1, 73.6, 75.6], [122, 124, 9, 1.2, 60.4, 62], [111, 113, 15, 1.5, 101.6, 103.6], [133.6, 135.6, 15, 1.3, 94.4, 96.4]]) s('crumbs', x0, x1, y, y + h, z0, z1);

gates.push(
  { id: 'milldoor', look: 'bars', box: shut('milldoor', 74.1, 74.5, 9, 14, 66.4, 69.6), after: ['rule', 'bleed'], label: 'Raise the grille', said: 'THE MILL IS OPEN', shut: { x: 73, y: 9, z: 68, text: 'A grille, with a notice. NOTHING THAT GOES IN COMES OUT. BRING BOTH HALVES OF YOUR TICKET. One half was left at the Bindery. The other went down the plughole.' } },
  { id: 'millgate', look: 'bars', box: shut('millgate', 90, 94, 9, 14, 76.8, 77.2), lever: { x: 92, y: 9.6, z: 79.6 }, label: 'Raise the gate', said: 'THE WAY BACK IS OPEN', shut: { x: 92, y: 9, z: 75.4, text: 'Does not open from this side.' } });
fogs.push({ k: 'slate', box: shut('fog4', 121, 125, 15, 20.4, 104.8, 105.3), at: [123, 15, 103.6], to: [123, 15, 108], yaw: 0 });
lamps.push({ id: 'yard', name: 'THE YARD', x: 96.5, y: 9, z: 63.5 });
spawns.push(
  { k: 'eraser', x: 91, y: 9, z: 73, yaw: 180, id: 'm1' }, { k: 'crumb', x: 87, y: 9, z: 62, yaw: 0, id: 'm2' }, { k: 'crumb', x: 88.4, y: 9, z: 63, yaw: 0, id: 'm3' }, { k: 'shaver', x: 123.5, y: 9, z: 64, yaw: -90, id: 'm4' }, { k: 'quill', x: 125.6, y: 9, z: 74, yaw: -90, id: 'm5' }, { k: 'crumb', x: 122, y: 9, z: 70, yaw: -90, id: 'm6' }, { k: 'crumb', x: 123, y: 9, z: 71.4, yaw: -90, id: 'm7' },
  { k: 'shaver', x: 130, y: 15, z: 99, yaw: -100, id: 'm8' }, { k: 'eraser', x: 115, y: 15, z: 99, yaw: 90, id: 'm9' }, { k: 'crumb', x: 128, y: 15, z: 102, yaw: 180, id: 'm10' }, { k: 'crumb', x: 126.6, y: 15, z: 102.6, yaw: 180, id: 'm11' }, { k: 'crumb', x: 118, y: 15, z: 102.6, yaw: 180, id: 'm12' }, { k: 'runner', x: 101, y: 15, z: 97.8, yaw: 90, id: 'm13' }, { k: 'shaver', x: 92, y: 15, z: 99.5, yaw: 90, id: 'm14' }, { k: 'folio', x: 134.4, y: 15, z: 102.4, yaw: 180, id: 'f5' },
  { k: 'slate', x: 123, y: 15, z: 127, yaw: 180, id: 'slate' });
items.push(
  { id: 't13', kind: 'trinket', tr: 'cog', x: 95.2, y: 15, z: 97 }, { id: 't14', kind: 'trinket', tr: 'magnet', x: 98.8, y: 9, z: 60.8 }, { id: 'o1', kind: 'bag', b: 'filing', n: 3, x: 126.2, y: 9, z: 67.6 }, { id: 'o2', kind: 'bag', b: 'cell', n: 2, x: 104, y: 9, z: 75 }, { id: 'o3', kind: 'bag', b: 'bomb', n: 3, x: 110.8, y: 15, z: 98 }, { id: 'o4', kind: 'bag', b: 'filing', n: 3, x: 135, y: 15, z: 102.8 }, { id: 'o5', kind: 'bag', b: 'gilt', n: 1, x: 89, y: 15, z: 96.8 },
  { id: 't7', kind: 'trinket', tr: 'lens', x: 135.2, y: 15, z: 100 }, { id: 't8', kind: 'trinket', tr: 'nib', x: 126.3, y: 9, z: 75.2 },
  { id: 'l1', kind: 'shard', x: 125.6, y: 9, z: 61.2 }, { id: 'l2', kind: 'flask', x: 134.6, y: 15, z: 98 }, { id: 'l3', kind: 'ink', x: 85.4, y: 9, z: 61.4, n: 1200 }, { id: 'l4', kind: 'cells', x: 111.4, y: 15, z: 95.2 }, { id: 'l5', kind: 'shard', x: 89, y: 15, z: 101 }, { id: 'l6', kind: 'ink', x: 103, y: 9, z: 61.6, n: 900 });
notes.push(
  { x: 79, y: 9, z: 68, text: 'I only meant to have a small one, for mistakes.' },
  { x: 99, y: 9, z: 68, text: 'One goes where you want to go, under the weights. One goes where you do not, and nothing falls on you. I never decided which I liked.' },
  { x: 123, y: 9, z: 75.4, text: 'They come down on the left, and then on the right. They used to have names on.' },
  { x: 114, y: 15, z: 96.4, text: 'Sweep up the crumbs, please. They are bits of people.' },
  { x: 125.6, y: 15, z: 102.4, text: 'It is very good at it. It has started doing it when I have not asked.' });
areas.push({ name: 'The Yard', x0: 84.5, x1: 99.5, z0: 60, z1: 76 }, { name: 'The Belts', x0: 101, x1: 127, z0: 60, z1: 76 }, { name: 'The Crumb Loft', x0: 110, x1: 136, z0: 94, z1: 104 }, { name: 'The Slate', x0: 108, x1: 138, z0: 106.5, z1: 136 });
