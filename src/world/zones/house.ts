// The House: whose it was, from the Landing. It went on being drawn after there was any call for it, a room at a time.
// The Hall -> the Front Room -> the Kitchen -> the Back Bedroom -> up to the Attic.
import { areas, DEEP, gates, inZone, items, lamps, type Mat, notes, s, shut, solids, spawns, stairsZ, zones } from '../kit';

{ const i = solids.findIndex((b) => b.x0 === 7 && b.x1 === 9 && b.z0 === -12 && b.z1 === 12), b = solids[i]; solids.splice(i, 1, { ...b, z1: -5.4 }, { ...b, z0: -2.2 }, { ...b, z0: -5.4, z1: -2.2, y0: 3.7 }); }
export const HIGH_UP = 7;
// the Hall's round the side of the Wash, and the rest of it's underneath: two bits, or they'd have to share
inZone({ id: 'hall', x0: 8.2, x1: 23, z0: -12.6, z1: 11 }); zones.unshift(zones.pop()!);
s('walnut', 7, 9, DEEP, 0, -5.4, -2.2); s('walnut', 9, 21.4, DEEP, 0, -7.4, 9.6); s('walnut', 9, 11.7, DEEP, 0, -13.4, -7.4);
s('paper', 21.4, 22, DEEP, HIGH_UP, -8, 10.2); s('paper', 9, 22, DEEP, HIGH_UP, 9.6, 10.2); s('paper', 11.7, 22, DEEP, HIGH_UP, -8, -7.4); s('paper', 11.7, 12, DEEP, HIGH_UP, -14, -8); s('paper', 9, 9.05, 0, HIGH_UP, -12, -5.4); s('paper', 9, 9.05, 0, HIGH_UP, -2.2, 9.6); s('paper', 9, 9.05, 3.7, HIGH_UP, -5.4, -2.2); s('none', 9, 22, HIGH_UP, 20, -13.4, 10.2);
// the stairs that go up to where there isn't anything
for (let i = 0; i < 9; i++) s('walnut', 15.2 + i * 0.62, 15.2 + (i + 1) * 0.62, 0, 0.3 * (i + 1), 7.4, 9.6, { hop: true }); 
inZone({ id: 'house', x0: -9, x1: 12, z0: -95, z1: -12.6 });
const X0 = -8.4, X1 = 11.6;
const room = (z0: number, z1: number, floor: Mat, wall: Mat, y = 0): void => { s(floor, X0, X1, DEEP, y, z0, z1); s(wall, -9, X0, DEEP, y + HIGH_UP, z0, z1); s(wall, X1, 12, DEEP, y + HIGH_UP, z0, z1); s('none', -9, 12, y + HIGH_UP, 20, z0, z1); };
const through1 = (z: number, x: number, floor: Mat, wall: Mat): void => { s(wall, -9, x - 1.5, DEEP, HIGH_UP, z, z + 1.4); s(wall, x + 1.5, 12, DEEP, HIGH_UP, z, z + 1.4); s(wall, x - 1.5, x + 1.5, 3.7, HIGH_UP, z, z + 1.4); s(floor, x - 1.5, x + 1.5, DEEP, 0, z, z + 1.4); s('none', -9, 12, HIGH_UP, 20, z, z + 1.4); };
s('damask', -9, 9, DEEP, HIGH_UP, -13.4, -12); s('none', -9, 9, HIGH_UP, 20, -13.4, -12); room(-30, -13.4, 'rug', 'damask'); through1(-31.4, -3, 'rug', 'damask'); room(-52, -31.4, 'enam2', 'enam'); through1(-53.4, 4, 'enam2', 'enam'); room(-72, -53.4, 'night', 'mantle'); through1(-73.4, 0, 'night', 'mantle');
for (const k of [-1, 1]) s('bench', k < 0 ? X0 : 1.8, k < 0 ? -1.8 : X1, DEEP, 3, -79.4, -73.4); stairsZ(-1.8, 1.8, -73.4, -79.4, 0, 3, 10, 'bench'); s('bench', X0, X1, DEEP, 3, -93, -79.4); s('wood', -9, X0, DEEP, 10, -94, -73.4); s('wood', X1, 12, DEEP, 10, -94, -73.4); s('wood', -9, 12, DEEP, 10, -94, -93); s('wood', -9, 12, HIGH_UP, 10, -73.4, -72); s('none', -9, 12, 10, 24, -94, -72);
/** What there is to walk round. */
export const furniture: { x0: number; x1: number; z0: number; z1: number; y: number; h: number; what: 'sofa' | 'table' | 'bed' | 'wardrobe' | 'trunk' | 'stack' | 'chair' | 'sink' }[] = [
  { x0: -0.4, x1: 3.6, z0: -19.6, z1: -18, y: 0, h: 1.1, what: 'sofa' }, { x0: -1.4, x1: 0.4, z0: -28, z1: -26.4, y: 0, h: 1.1, what: 'chair' }, { x0: 0.2, x1: 4.4, z0: -43.6, z1: -41, y: 0, h: 1, what: 'table' }, { x0: 4.4, x1: 9.6, z0: -32.6, z1: -31.4, y: 0, h: 1.05, what: 'sink' }, { x0: 5.2, x1: 9.2, z0: -72, z1: -67.2, y: 0, h: 1.1, what: 'bed' }, { x0: -8.4, x1: -6.9, z0: -59.4, z1: -56.6, y: 0, h: 3.4, what: 'wardrobe' },
  { x0: -8, x1: -5.8, z0: -91.6, z1: -90.2, y: 3, h: 1.1, what: 'trunk' }, { x0: 7.4, x1: 9.6, z0: -85, z1: -82.8, y: 3, h: 7, what: 'stack' }, { x0: 9.4, x1: 11.2, z0: -78, z1: -76, y: 3, h: 1.1, what: 'trunk' }];
for (const f of furniture) s('none', f.x0, f.x1, f.y, f.y + f.h, f.z0, f.z1);
gates.push({ id: 'house', look: 'book', box: shut('house', 7.8, 8.2, 0, 3.7, -5.4, -2.2), after: ['proof'], label: 'Let yourself in', said: 'THE HOUSE IS OPEN', shut: { x: 6.4, y: 0, z: -3.8, text: 'A front door, crossed through twice in red. NOT RELEVANT, it says. DOES NOT MOVE THE STORY ON. He would have to be seen to first.' } });
lamps.push({ id: 'coats', name: 'THE HALL', x: 12.6, y: 0, z: 6.6 }, { id: 'stove', name: 'THE KITCHEN', x: 1.2, y: 0, z: -33.8 }, { id: 'bedside', name: 'THE BACK BEDROOM', x: -3.4, y: 0, z: -55.4 });
spawns.push({ k: 'sketch', x: 4.6, y: 0, z: -14.8, yaw: 120, idle: 'stand', id: 'ho1' }, { k: 'stitch', x: 5.2, y: 0, z: -49.8, yaw: 0, id: 'ho2' }, { k: 'hatcher', x: 8.8, y: 0, z: -47.6, yaw: 0, id: 'ho3' }, { k: 'sketch', x: 9.6, y: 0, z: -50.4, yaw: -20, idle: 'stand', id: 'ho4' }, { k: 'stitch', x: 2.8, y: 0, z: -71, yaw: 0, id: 'ho5' },
  { k: 'hatcher', x: -6.6, y: 3, z: -80.4, yaw: 40, id: 'ho6' }, { k: 'stitch', x: -7, y: 3, z: -86.4, yaw: 40, id: 'ho7' }, { k: 'sketch', x: -4.6, y: 3, z: -83, yaw: 20, idle: 'slump', id: 'ho8' });
items.push({ id: 'ho_1', kind: 'ink', x: -7.2, y: 0, z: -14.8, n: 500 }, { id: 'ho_2', kind: 'bag', b: 'match', n: 4, x: 10.4, y: 0, z: -33.6 }, { id: 'ho_3', kind: 'bag', b: 'varnish', n: 1, x: 10.4, y: 0, z: -70.6 }, { id: 'ho_4', kind: 'cells', x: 10.2, y: 3, z: -91.6 }, { id: 'ho_5', kind: 'bag', b: 'bottle', n: 5, x: 20.4, y: 0, z: -6.2 });
notes.push({ x: 11.2, y: 0, z: -4.6, text: 'I drew our hall, because I knew where everything went. Eleven coats. One umbrella that nobody ever owned up to. The stairs stop where I ran out of paper, and I have always felt bad about that, because my bedroom was up there.' },
  { x: 4.6, y: 0, z: -22, text: 'You were not allowed in the front room. It was for if somebody came. Nobody ever did, so it was always perfect, and we stood in the doorway and looked at it.' },
  { x: 5.4, y: 0, z: -39.6, text: 'This is the table. I did all of the first ones at the end nearest the window, after tea, when it had been wiped. You can still see him in it if you hold a light down low. I pressed too hard. I always pressed too hard.' },
  { x: 2.4, y: 0, z: -62, text: 'It was his room, and then it was the box room. Nobody decided that. It was only that one day somebody put a box in it.' },
  { x: 3, y: 3, z: -81, text: 'The loft. Everything that you could not throw away, and could not look at. She went up once a year for the decorations, and it always took her a good deal longer than that.' });
areas.push({ name: 'The Hall', x0: 9, x1: 21.4, z0: -12.6, z1: 9.6 }, { name: 'The Front Room', x0: -8.4, x1: 11.6, z0: -30, z1: -12.7 }, { name: 'The Kitchen', x0: -8.4, x1: 11.6, z0: -52, z1: -31.4 }, { name: 'The Back Bedroom', x0: -8.4, x1: 11.6, z0: -72, z1: -53.4 }, { name: 'The Attic', x0: -8.4, x1: 11.6, z0: -93, z1: -73.4 });
