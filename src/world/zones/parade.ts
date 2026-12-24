// The Parade. There was only the one. It rained. The Kerb -> the Route, with the floats coming the other way -> the Grandstand ->
// and the Square, which is where they were going to tie him up.
import { areas, inZone, items, lamps, notes, pictures, s, spawns, DEEP } from '../kit';
import { across, ending, hall } from './ends';
inZone({ id: 'parade', x0: -60, x1: 60, z0: 6080, z1: 6350 });
export const inParade = (b: { z: number }): boolean => b.z > 6076 && b.z < 6356;
/** Three of them, one after another, first on one side and then on the other. You can't go straight up the middle. */
export const FLOAT = { v: 4.6, gap: 24, n: 4, len: 7, near: 6121.4, far: 6171.4, out: 11, over: 2.3, high: 3.4 };
export function floatAt(i: number, t: number): { z: number; x0: number; x1: number; on: boolean } { const L = FLOAT.gap * FLOAT.n, z = FLOAT.far + 14 - (((t * FLOAT.v + i * FLOAT.gap) % L) + L) % L, k = i % 2 ? 1 : -1; return { z, x0: k > 0 ? -FLOAT.over : -FLOAT.out, x1: k > 0 ? FLOAT.out : FLOAT.over, on: z > FLOAT.near - FLOAT.len && z < FLOAT.far + FLOAT.len }; }

hall(11, 6088, 6120, 'pave', 'shopf', 11); s('shopf', -13, 13, DEEP, 14, 6086, 6088); s('none', -13, 13, 14, 34, 6086, 6088); s('none', -9.6, -7.6, 3, 5, 6096, 6098); s('none', 6.4, 9.4, 3, 4.6, 6114, 6115.6);
across(6120, 12, 'pave', 'shopf', 2.4, 11); hall(12, 6121.4, 6171.4, 'tarmac', 'shopf', 11); across(6171.4, 16, 'pave', 'shopf', 2.4, 11);
hall(16, 6220.8, 6246.8, 'tarmac', 'shopf', 11); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) s('bench', Math.min(k * (10 + i * 2), k * 16), Math.max(k * (10 + i * 2), k * 16), DEEP, 3.9 + i * 0.9, 6225, 6242.6); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) s('bench', Math.min(k * (9.2 + i * 2), k * (10 + i * 2)), Math.max(k * (9.2 + i * 2), k * (10 + i * 2)), DEEP, 3.45 + i * 0.9, 6232.4, 6234.8); across(6246.8, 16, 'pave', 'shopf', 2.4, 11);
export const SQUARE = ending(6248.2, 'blimp', 'fog29', { floor: 'pave', wall: 'shopf', far: 'shopf', stage: 'setts' });
/** Four winches. He's on the end of all of them. */
export const winches: { x: number; z: number }[] = [[-12, -9], [12, -9], [-12, 7], [12, 7]].map(([x, z]) => ({ x: SQUARE.x + x, z: SQUARE.z + z })); for (const w of winches) s('none', w.x - 0.7, w.x + 0.7, 6, 7.2, w.z - 0.7, w.z + 0.7);

pictures.push(
  { id: 'parade', name: 'THE PARADE', at: [139.6, 3, 39], to: [0, 3, 6093], yaw: 0, hang: [141.3, 5.5, 39], face: -Math.PI / 2, w: 3.4, h: 3.6, look: 'parade', after: 'chair', label: 'Lean out and look', text: 'A window. It is the only one on this side that is not painted on. The blind is down, and there is a brass band behind it, a good way off, and what sounds like rain.' },
  { id: 'paradeback', name: 'STATION ROAD', at: [0, 3, 6090], to: [137, 3, 39], yaw: -Math.PI / 2, hang: [0, 5.7, 6088.1], face: 0, w: 3.4, h: 3.6, look: 'parade', label: 'Climb back in' });
lamps.push({ id: 'kerb', name: 'THE KERB', x: 5, y: 3, z: 6095 }, { id: 'stand2', name: 'THE GRANDSTAND', x: 7, y: 3, z: 6223.8 }, { id: 'square', name: 'THE SQUARE', x: -5, y: 6, z: 6260.8 });
spawns.push(
  { k: 'bands', x: 0, y: 3, z: 6115, yaw: 180, id: 'pd1' }, { k: 'twirl', x: -5, y: 3, z: 6117, yaw: 170, id: 'pd2' }, { k: 'twirl', x: 4, y: 3, z: 6117.4, yaw: 190, id: 'pd3' },
  { k: 'bands', x: -11.5, y: 3, z: 6134, yaw: 170, id: 'pd4' }, { k: 'twirl', x: 11.5, y: 3, z: 6139, yaw: 190, id: 'pd5' }, { k: 'bands', x: 11.5, y: 3, z: 6151, yaw: 190, id: 'pd6' }, { k: 'twirl', x: -11.5, y: 3, z: 6155, yaw: 170, id: 'pd7' }, { k: 'twirl', x: -11.5, y: 3, z: 6165, yaw: 170, id: 'pd17' }, { k: 'bands', x: 11.5, y: 3, z: 6167, yaw: 180, id: 'pd8', elite: true },
  { k: 'bands', x: -3, y: 3, z: 6230, yaw: 180, id: 'pd9' }, { k: 'bands', x: 3, y: 3, z: 6230, yaw: 180, id: 'pd10' }, { k: 'twirl', x: -7, y: 3, z: 6234, yaw: 160, id: 'pd11' }, { k: 'twirl', x: 7, y: 3, z: 6234, yaw: 200, id: 'pd12' }, { k: 'bands', x: 0, y: 3, z: 6236.4, yaw: 180, id: 'pd13', elite: true }, { k: 'twirl', x: -3, y: 3, z: 6241, yaw: 180, id: 'pd14' }, { k: 'twirl', x: 3.4, y: 3, z: 6242, yaw: 180, id: 'pd15' }, { k: 'bands', x: 0, y: 3, z: 6244.4, yaw: 180, id: 'pd16' },
  { k: 'blimp', x: 0, y: 6, z: 6302, yaw: 180, id: 'blimp' });
items.push(
  { id: 't45', kind: 'trinket', tr: 'rosette', x: -15, y: 5.7, z: 6233.6 }, { id: 'pd_1', kind: 'shard', x: 15, y: 5.7, z: 6233.6 }, { id: 'pd_2', kind: 'ink', x: -9.6, y: 3, z: 6117.6, n: 5800 }, { id: 'pd_3', kind: 'bag', b: 'match', n: 4, x: 10.8, y: 3, z: 6146 }, { id: 'pd_4', kind: 'flask', x: -10.8, y: 3, z: 6162 }, { id: 'pd_5', kind: 'bag', b: 'gilt', n: 5, x: 8.4, y: 3, z: 6244.6 }, { id: 'pd_6', kind: 'ink', x: 6.4, y: 6, z: 6259.8, n: 5600 });
notes.push(
  { x: -2.8, y: 3, z: 6096, text: 'The fourth Thursday of November. They closed eleven streets. You were in between a margarine and a department store. I had her up on my shoulders the whole way.' },
  { x: 2.8, y: 3, z: 6123.4, text: 'Forty feet tall. Nine hundred yards of cloth. Fifty men on the ropes, and a man at the front with a whistle, walking backwards. They had got your ears wrong as well. Nobody minded. She did.' },
  { x: 10.8, y: 3, z: 6156, text: 'It had been raining since six, and it got into the cloth. You were bowing. I thought, he is waving to people. He was not. He was getting heavy.' },
  { x: 2.8, y: 3, z: 6222.4, text: 'He had not been asked to sit up there. They had not known who to ask. We were behind a pillar, next to a man with a bag of chestnuts, and he said, who is that supposed to be? And she said, that is my dad\'s.' },
  { x: 2.8, y: 6, z: 6259.4, text: 'The wind came round the corner of the bank. Fifty men, and one after another they did the sensible thing. The last one held on as far as the first-floor windows. I saw him think about it.' },
  { x: -2.8, y: 6, z: 6261.4, text: 'You went up over the roofs with all your ropes hanging down. Everybody cheered. They thought that it was meant. She waved until she could not see you, and then she waved for a bit longer. It was the only time that I ever saw you fly.' });
areas.push({ name: 'The Kerb', x0: -11, x1: 11, z0: 6088, z1: 6120 }, { name: 'The Route', x0: -12, x1: 12, z0: 6121.4, z1: 6171.4 }, { name: 'The Grandstand', x0: -16, x1: 16, z0: 6220.8, z1: 6246.8 }, { name: 'The Corner of the Bank', x0: -8, x1: 8, z0: 6248.2, z1: 6262.4 }, { name: 'The Square', x0: -18, x1: 18, z0: 6263.8, z1: 6299.8 });
