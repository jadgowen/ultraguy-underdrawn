// The Parade. There was only the one. It rained. The Kerb -> the Route, with the floats coming the other way -> the Grandstand ->
// and the Square, which is where they were going to tie him up.
import { areas, inZone, items, lamps, notes, pictures, s, spawns, DEEP } from '../kit';
import { across, ending, hall } from './ends';
inZone({ id: 'parade', x0: -60, x1: 60, z0: 4880, z1: 5090 });
export const inParade = (b: { z: number }): boolean => b.z > 4876 && b.z < 5096;
/** Three of them, one after another, first on one side and then on the other. You can't go straight up the middle. */
export const FLOAT = { v: 4.6, gap: 24, n: 4, len: 7, near: 4909.4, far: 4959.4, out: 11, over: 2.3, high: 3.4 };
export function floatAt(i: number, t: number): { z: number; x0: number; x1: number; on: boolean } { const L = FLOAT.gap * FLOAT.n, z = FLOAT.far + 14 - (((t * FLOAT.v + i * FLOAT.gap) % L) + L) % L, k = i % 2 ? 1 : -1; return { z, x0: k > 0 ? -FLOAT.over : -FLOAT.out, x1: k > 0 ? FLOAT.out : FLOAT.over, on: z > FLOAT.near - FLOAT.len && z < FLOAT.far + FLOAT.len }; }

hall(11, 4888, 4908, 'pave', 'shopf', 11); s('shopf', -13, 13, DEEP, 14, 4886, 4888); s('none', -13, 13, 14, 34, 4886, 4888); s('none', -9.6, -7.6, 3, 5, 4896, 4898); s('none', 6.4, 9.4, 3, 4.6, 4902, 4903.6);
across(4908, 12, 'pave', 'shopf', 2.4, 11); hall(12, 4909.4, 4959.4, 'tarmac', 'shopf', 11); across(4959.4, 16, 'pave', 'shopf', 2.4, 11);
hall(16, 4960.8, 4986.8, 'tarmac', 'shopf', 11); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) s('bench', Math.min(k * (10 + i * 2), k * 16), Math.max(k * (10 + i * 2), k * 16), DEEP, 3.9 + i * 0.9, 4965, 4982.6); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) s('bench', Math.min(k * (9.2 + i * 2), k * (10 + i * 2)), Math.max(k * (9.2 + i * 2), k * (10 + i * 2)), DEEP, 3.45 + i * 0.9, 4972.4, 4974.8); across(4986.8, 16, 'pave', 'shopf', 2.4, 11);
export const SQUARE = ending(4988.2, 'blimp', 'fog29', { floor: 'pave', wall: 'shopf', far: 'shopf', stage: 'setts' });
/** Four winches. He's on the end of all of them. */
export const winches: { x: number; z: number }[] = [[-12, -9], [12, -9], [-12, 7], [12, 7]].map(([x, z]) => ({ x: SQUARE.x + x, z: SQUARE.z + z })); for (const w of winches) s('none', w.x - 0.7, w.x + 0.7, 6, 7.2, w.z - 0.7, w.z + 0.7);

pictures.push(
  { id: 'parade', name: 'THE PARADE', at: [33, 3, 42.3], to: [0, 3, 4893], yaw: 0, hang: [33, 5.5, 43.9], face: Math.PI, w: 3.4, h: 3.6, look: 'parade', after: 'chair', label: 'Lean out and look', text: 'A window. It is the only one on this side that is not painted on. The blind is down, and there is a brass band behind it, a good way off, and what sounds like rain.' },
  { id: 'paradeback', name: 'RULED STREET', at: [0, 3, 4890], to: [33, 3, 39.6], yaw: Math.PI, hang: [0, 5.7, 4888.1], face: 0, w: 3.4, h: 3.6, look: 'parade', label: 'Climb back in' });
lamps.push({ id: 'kerb', name: 'THE KERB', x: 5, y: 3, z: 4895 }, { id: 'stand2', name: 'THE GRANDSTAND', x: 7, y: 3, z: 4963.8 }, { id: 'square', name: 'THE SQUARE', x: -5, y: 6, z: 5000.8 });
spawns.push(
  { k: 'bands', x: 0, y: 3, z: 4903, yaw: 180, id: 'pd1' }, { k: 'twirl', x: -5, y: 3, z: 4905, yaw: 170, id: 'pd2' }, { k: 'twirl', x: 4, y: 3, z: 4905.4, yaw: 190, id: 'pd3' },
  { k: 'bands', x: -11.5, y: 3, z: 4922, yaw: 170, id: 'pd4' }, { k: 'twirl', x: 11.5, y: 3, z: 4927, yaw: 190, id: 'pd5' }, { k: 'bands', x: 11.5, y: 3, z: 4939, yaw: 190, id: 'pd6' }, { k: 'twirl', x: -11.5, y: 3, z: 4943, yaw: 170, id: 'pd7' }, { k: 'twirl', x: -11.5, y: 3, z: 4953, yaw: 170, id: 'pd17' }, { k: 'bands', x: 11.5, y: 3, z: 4955, yaw: 180, id: 'pd8', elite: true },
  { k: 'bands', x: -3, y: 3, z: 4970, yaw: 180, id: 'pd9' }, { k: 'bands', x: 3, y: 3, z: 4970, yaw: 180, id: 'pd10' }, { k: 'twirl', x: -7, y: 3, z: 4974, yaw: 160, id: 'pd11' }, { k: 'twirl', x: 7, y: 3, z: 4974, yaw: 200, id: 'pd12' }, { k: 'bands', x: 0, y: 3, z: 4976.4, yaw: 180, id: 'pd13', elite: true }, { k: 'twirl', x: -3, y: 3, z: 4981, yaw: 180, id: 'pd14' }, { k: 'twirl', x: 3.4, y: 3, z: 4982, yaw: 180, id: 'pd15' }, { k: 'bands', x: 0, y: 3, z: 4984.4, yaw: 180, id: 'pd16' },
  { k: 'blimp', x: 0, y: 6, z: 5042, yaw: 180, id: 'blimp' });
items.push(
  { id: 't45', kind: 'trinket', tr: 'rosette', x: -15, y: 5.7, z: 4973.6 }, { id: 'pd_1', kind: 'shard', x: 15, y: 5.7, z: 4973.6 }, { id: 'pd_2', kind: 'ink', x: -9.6, y: 3, z: 4905.6, n: 5800 }, { id: 'pd_3', kind: 'bag', b: 'match', n: 4, x: 10.8, y: 3, z: 4934 }, { id: 'pd_4', kind: 'flask', x: -10.8, y: 3, z: 4950 }, { id: 'pd_5', kind: 'bag', b: 'gilt', n: 5, x: 8.4, y: 3, z: 4984.6 }, { id: 'pd_6', kind: 'ink', x: 6.4, y: 6, z: 4999.8, n: 5600 });
notes.push(
  { x: -2.8, y: 3, z: 4896, text: 'The fourth Thursday of November. They closed eleven streets. You were in between a margarine and a department store. I had her up on my shoulders the whole way.' },
  { x: 2.8, y: 3, z: 4911.4, text: 'Forty feet tall. Nine hundred yards of cloth. Fifty men on the ropes, and a man at the front with a whistle, walking backwards. They had got your ears wrong as well. Nobody minded. She did.' },
  { x: 10.8, y: 3, z: 4944, text: 'It had been raining since six, and it got into the cloth. You were bowing. I thought, he is waving to people. He was not. He was getting heavy.' },
  { x: 2.8, y: 3, z: 4962.4, text: 'He had not been asked to sit up there. They had not known who to ask. We were behind a pillar, next to a man with a bag of chestnuts, and he said, who is that supposed to be? And she said, that is my dad\'s.' },
  { x: 2.8, y: 6, z: 4999.4, text: 'The wind came round the corner of the bank. Fifty men, and one after another they did the sensible thing. The last one held on as far as the first-floor windows. I saw him think about it.' },
  { x: -2.8, y: 6, z: 5001.4, text: 'You went up over the roofs with all your ropes hanging down. Everybody cheered. They thought that it was meant. She waved until she could not see you, and then she waved for a bit longer. It was the only time that I ever saw you fly.' });
areas.push({ name: 'The Kerb', x0: -11, x1: 11, z0: 4888, z1: 4908 }, { name: 'The Route', x0: -12, x1: 12, z0: 4909.4, z1: 4959.4 }, { name: 'The Grandstand', x0: -16, x1: 16, z0: 4960.8, z1: 4986.8 }, { name: 'The Corner of the Bank', x0: -8, x1: 8, z0: 4988.2, z1: 5002.4 }, { name: 'The Square', x0: -18, x1: 18, z0: 5003.8, z1: 5039.8 });
