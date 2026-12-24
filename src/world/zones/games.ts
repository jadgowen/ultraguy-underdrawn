// The Compendium. Wet Sundays. The Lid -> the Board, where everybody's going round it and nobody's looking down -> the Spinner ->
// and up to the last square, where there's somebody who's been the bank for thirty years.
import { areas, inZone, items, lamps, notes, pictures, ports, s, spawns, DEEP } from '../kit';
import { across, ending, hall } from './ends';
inZone({ id: 'games', x0: -60, x1: 60, z0: 5540, z1: 5790 });
export const inGames = (b: { z: number }): boolean => b.z > 5536 && b.z < 5794;
/** The way round: thirty-six squares, three across each. A piece hops one at a time, and there are four of them. */
export const ROUND = { x: 13.5, z0: 5587, z1: 5614, step: 3, n: 36, beat: 1.1, air: 0.62, r: 1.25, pieces: 4 };
export const squareAt = (i: number): { x: number; z: number } => { const n = ((i % 36) + 36) % 36, a = (n % 9) * 3; return n < 9 ? { x: -ROUND.x + a, z: ROUND.z0 } : n < 18 ? { x: ROUND.x, z: ROUND.z0 + a } : n < 27 ? { x: ROUND.x - a, z: ROUND.z1 } : { x: -ROUND.x, z: ROUND.z1 - a }; };
/** Where one of them is, how high, which square's next, and how long until he's on it. */
export function pieceAt(p: number, t: number): { x: number; z: number; y: number; to: { x: number; z: number }; left: number; live: boolean } {
  const u = t / ROUND.beat + p * 0.25, i = Math.floor(u), f = (u - i) * ROUND.beat, a = squareAt(i + p * 9), b = squareAt(i + 1 + p * 9), go = ROUND.beat - ROUND.air, k = Math.max(0, Math.min(1, (f - go) / ROUND.air)); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, y: Math.sin(k * Math.PI) * 1.9, to: b, left: ROUND.beat - f, live: f < 0.14 };
}
/** The Spinner. Two ends, and it doesn't stop for anybody. */
export const SPIN = { x: 0, z: 5679.8, r: 10.2, v: 0.72, w: 0.55, high: 0.75, hub: 1.3 };
export const armAt = (t: number): number => (t * SPIN.v) % (Math.PI * 2);

hall(11, 5548, 5580, 'baize', 'boxlid'); s('boxlid', -13, 13, DEEP, 12, 5546, 5548); s('none', -13, 13, 12, 32, 5546, 5548); s('none', -9.4, -5.4, 3, 4.5, 5571, 5575); s('none', 6, 9, 3, 4.1, 5552, 5555);
across(5580, 11, 'baize', 'boxlid'); hall(18, 5581.4, 5619.4, 'boardc', 'boxlid'); for (const k of [-1, 1]) s('boxlid', Math.min(k * 13, k * 20), Math.max(k * 13, k * 20), DEEP, 12, 5580, 5581.4);
s('none', -3, 3, 3, 4.7, 5597.4, 5603.6); s('none', -8.6, -5.6, 3, 4.2, 5605, 5608); s('none', 5.6, 8.6, 3, 4.2, 5592.6, 5595.6);
across(5619.4, 18, 'baize', 'boxlid'); hall(11, 5668.8, 5690.8, 'baize', 'boxlid'); s('none', SPIN.x - SPIN.hub, SPIN.x + SPIN.hub, 3, 4.6, SPIN.z - SPIN.hub, SPIN.z + SPIN.hub); across(5690.8, 11, 'baize', 'boxlid');
/** Home. */
export const LAST = ending(5692.2, 'house', 'fog27', { floor: 'baize', wall: 'boxlid', far: 'boxlid', stage: 'boardc' });
/** A ladder, and a snake. You know which is which. */
export const chutes: { at: [number, number, number]; to: [number, number, number]; up: boolean }[] = [{ at: [-16.6, 3, 5584.4], to: [-16.6, 3, 5616.6], up: true }, { at: [16.6, 3, 5617.6], to: [16.6, 3, 5585], up: false }, { at: [-6, 3, 5589.8], to: [6.2, 3, 5610.8], up: true }, { at: [-5.8, 3, 5611.2], to: [9.4, 3, 5584.6], up: false }];
for (const q of chutes) ports.push({ at: q.at, to: q.to });

pictures.push(
  { id: 'games', name: 'THE COMPENDIUM', at: [19.6, 0, 1], to: [0, 3, 5553], yaw: 0, hang: [21.3, 2.3, 1], face: -Math.PI / 2, w: 3.4, h: 3.4, look: 'games', after: 'monday', label: 'Lift the lid', text: 'A box of games, on its side. THE ULTRAGUY COMPENDIUM: 40 GAMES FOR A WET DAY. The lid has been taped down on all four sides, and somebody has pushed their claws into it.' },
  { id: 'gamesback', name: 'THE HALL', at: [0, 3, 5550], to: [17.2, 0, 1], yaw: -Math.PI / 2, hang: [0, 5.6, 5548.1], face: 0, w: 3.4, h: 3.4, look: 'games', label: 'Pack it away' });
lamps.push({ id: 'lid', name: 'THE LID', x: 5, y: 3, z: 5558 }, { id: 'spinner', name: 'THE SPINNER', x: 7.6, y: 3, z: 5671.4 }, { id: 'home', name: 'THE LAST SQUARE', x: -5, y: 6, z: 5704.8 });
spawns.push(
  { k: 'pawn', x: -3, y: 3, z: 5575, yaw: 180, id: 'gm1' }, { k: 'pawn', x: 3, y: 3, z: 5576.6, yaw: 180, id: 'gm2' }, { k: 'knave', x: 0, y: 3, z: 5578, yaw: 180, id: 'gm3' },
  { k: 'knave', x: 0, y: 3, z: 5593, yaw: 180, id: 'gm4' }, { k: 'pawn', x: -7.4, y: 3, z: 5594, yaw: 160, id: 'gm5' }, { k: 'pawn', x: -9, y: 3, z: 5598.4, yaw: 160, id: 'gm6' }, { k: 'knave', x: 7.4, y: 3, z: 5600, yaw: 200, id: 'gm7' }, { k: 'pawn', x: 9.4, y: 3, z: 5603.6, yaw: 200, id: 'gm8' }, { k: 'knave', x: -2, y: 3, z: 5607, yaw: 180, id: 'gm9', elite: true }, { k: 'pawn', x: 3.4, y: 3, z: 5609.6, yaw: 180, id: 'gm10' }, { k: 'pawn', x: 0.6, y: 3, z: 5610.4, yaw: 180, id: 'gm11' }, { k: 'knave', x: 0, y: 3, z: 5617, yaw: 180, id: 'gm12' },
  { k: 'knave', x: -7.8, y: 3, z: 5688.8, yaw: 160, id: 'gm13' }, { k: 'pawn', x: 9.4, y: 3, z: 5687.2, yaw: 200, id: 'gm14' }, { k: 'pawn', x: -9.4, y: 3, z: 5687, yaw: 170, id: 'gm18' }, { k: 'pawn', x: 6, y: 3, z: 5689.6, yaw: 180, id: 'gm15' }, { k: 'knave', x: 7.6, y: 3, z: 5688.8, yaw: 190, id: 'gm16', elite: true }, { k: 'pawn', x: -6, y: 3, z: 5689.8, yaw: 180, id: 'gm17' },
  { k: 'house', x: 0, y: 6, z: 5734, yaw: 180, id: 'house' });
items.push(
  { id: 't43', kind: 'trinket', tr: 'die', x: 16.6, y: 3, z: 5614.6 }, { id: 'gm_1', kind: 'shard', x: -16.6, y: 3, z: 5613.6 }, { id: 'gm_2', kind: 'ink', x: -9.6, y: 3, z: 5577.6, n: 5400 }, { id: 'gm_3', kind: 'bag', b: 'gilt', n: 4, x: 0, y: 3, z: 5605.6 }, { id: 'gm_4', kind: 'flask', x: -9.6, y: 3, z: 5671 }, { id: 'gm_5', kind: 'bag', b: 'varnish', n: 3, x: 9.6, y: 3, z: 5689.2 }, { id: 'gm_6', kind: 'ink', x: 6.4, y: 6, z: 5704, n: 5000 });
notes.push(
  { x: -2.8, y: 3, z: 5556, text: 'FOR 2 TO 4 PLAYERS, AGES 6 UP. We had it out whenever it rained. She was always you. I was the boot. Your mother would not let anybody else be the bank.' },
  { x: 2.8, y: 3, z: 5583.4, text: 'MISS A TURN: UltraGuy stops to help an old lady. GO BACK THREE: UltraGuy has forgotten something. I wrote those. It was a Friday, and there were ninety squares, and I ran out of things that could happen to you.' },
  { x: -9.6, y: 3, z: 5611.6, text: 'She cried once, over a snake. She was two from the end. I said that the other thing about a snake is that you have already been up that part, so you know the way. It was the best that I could think of.' },
  { x: 2.8, y: 3, z: 5670.2, text: 'You could not make the arrow stop where you wanted it. She could. She used to lean on the table.' },
  { x: 2.8, y: 6, z: 5703.4, text: 'You had to get the exact number to finish. We hardly ever did. It was usually bedtime first, and we would leave it on the table, all set out, for tomorrow. I found it under the stairs last year. It was still our turn.' },
  { x: -2.8, y: 6, z: 5705.4, text: 'He counts out loud. If you listen, he will tell you how many there are. He has never cheated in front of anybody.' });
areas.push({ name: 'The Lid', x0: -11, x1: 11, z0: 5548, z1: 5580 }, { name: 'The Board', x0: -18, x1: 18, z0: 5581.4, z1: 5619.4 }, { name: 'The Spinner', x0: -11, x1: 11, z0: 5668.8, z1: 5690.8 }, { name: 'The Last Square', x0: -8, x1: 8, z0: 5692.2, z1: 5706.4 }, { name: 'Home', x0: -18, x1: 18, z0: 5707.8, z1: 5743.8 });
