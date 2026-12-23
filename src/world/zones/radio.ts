// The Wireless. It ran for eleven weeks, before there was anybody to draw. Round the Back -> the Dial, where the needle goes up and
// down and you don't want to be standing on a station -> the Valves, which are hot -> and Studio B, where there's nobody at all.
import { areas, inZone, items, lamps, notes, pictures, s, spawns, DEEP } from '../kit';
import { across, ending, hall } from './ends';
inZone({ id: 'radio', x0: -60, x1: 60, z0: 4690, z1: 4860 });
export const inRadio = (b: { z: number }): boolean => b.z > 4686 && b.z < 4864;
/** The needle. When it's on a station, so's the station. */
export const DIAL = { x: 7, z0: 4721.4, z1: 4751.4, v: 3.6, half: 1.5, on: 0.95, warn: 1.1 };
export const stations: { z: number; name: string }[] = [{ z: 4726, name: 'HILVERSUM' }, { z: 4732.6, name: 'LUXEMBOURG' }, { z: 4739.2, name: 'ATHLONE' }, { z: 4745.8, name: 'LIGHT' }];
const RUN = DIAL.z1 - DIAL.z0, TWO = (RUN * 2) / DIAL.v;
export const needleAt = (t: number): number => { const u = (((t % TWO) + TWO) % TWO) * DIAL.v; return DIAL.z0 + (u < RUN ? u : 2 * RUN - u); };
/** How it is on one of them: about to, and on. It goes past twice a trip. */
export function stationAt(i: number, t: number): { warn: boolean; live: boolean } { const a = (stations[i].z - DIAL.z0) / DIAL.v, u = ((t % TWO) + TWO) % TWO; let warn = false, live = false; for (const h of [a, TWO - a]) { const q = (((u - h) % TWO) + TWO) % TWO; if (q < DIAL.on) live = true; if (TWO - q < DIAL.warn) warn = true; } return { warn: warn && !live, live }; }
/** They warm up. Then they're warm. */
export const HEAT = { every: 4.4, warn: 1.1, on: 0.4, r: 3.3 };
export const valves: { x: number; z: number; lag: number }[] = [[-8, 4761], [8, 4761], [0, 4767], [-8, 4774], [8, 4774], [0, 4780]].map(([x, z], i) => ({ x, z, lag: i * 1.47 }));
export const valveAt = (i: number, t: number): { warn: number; live: boolean } => { const u = (((t + valves[i].lag) % HEAT.every) + HEAT.every) % HEAT.every, a = HEAT.every - HEAT.on - HEAT.warn; return { warn: u > a && u < a + HEAT.warn ? (u - a) / HEAT.warn : 0, live: u >= a + HEAT.warn }; };

hall(11, 4698, 4718, 'chassis', 'bakel'); s('bakel', -13, 13, DEEP, 12, 4696, 4698); s('none', -13, 13, 12, 32, 4696, 4698); s('none', -9.6, -6, 3, 5.6, 4702, 4706); s('none', 6.4, 9.2, 3, 4.8, 4708.6, 4712);
across(4718, 11, 'chassis', 'bakel'); hall(DIAL.x, 4719.4, 4753.4, 'dialc', 'bakel'); across(4753.4, 14, 'chassis', 'bakel'); hall(14, 4754.8, 4784.8, 'chassis', 'grille'); for (const v of valves) s('none', v.x - 1.1, v.x + 1.1, 3, 7.4, v.z - 1.1, v.z + 1.1); across(4784.8, 14, 'chassis', 'grille');
export const STUDIO = ending(4786.2, 'voice', 'fog28', { floor: 'chassis', wall: 'acoust', far: 'acoust', stage: 'studiof' });

pictures.push(
  { id: 'radio', name: 'THE WIRELESS', at: [38.2, 3, 17], to: [0, 3, 4703], yaw: 0, hang: [39.86, 5.1, 17], face: -Math.PI / 2, w: 3.4, h: 2.6, look: 'radio', after: 'cut', label: 'Put your ear to it', text: 'A wireless, the size of a sideboard. It is warm, and the dial is lit, and there is nothing coming out of it but breathing. Somebody has stuck a paper label over the switch: LEAVE ON.' },
  { id: 'radioback', name: 'THE SPILL', at: [0, 3, 4700], to: [35.6, 3, 16.4], yaw: -Math.PI / 2, hang: [0, 5.6, 4698.1], face: 0, w: 3.8, h: 2.9, look: 'radio', label: 'Turn it down' });
lamps.push({ id: 'back', name: 'ROUND THE BACK', x: 5, y: 3, z: 4704.6 }, { id: 'valves', name: 'THE VALVES', x: 12, y: 3, z: 4757.4 }, { id: 'studiob', name: 'STUDIO B', x: -5, y: 6, z: 4798.8 });
spawns.push(
  { k: 'foley', x: 0, y: 3, z: 4714, yaw: 180, id: 'ra1' }, { k: 'valve', x: -4, y: 3, z: 4711, yaw: 170, id: 'ra2' }, { k: 'valve', x: 4.6, y: 3, z: 4715, yaw: 190, id: 'ra3' },
  { k: 'foley', x: 0, y: 3, z: 4729.4, yaw: 180, id: 'ra4' }, { k: 'valve', x: 3.6, y: 3, z: 4736, yaw: 180, id: 'ra5' }, { k: 'foley', x: -3.4, y: 3, z: 4742.6, yaw: 180, id: 'ra6' }, { k: 'valve', x: -4, y: 3, z: 4749.4, yaw: 180, id: 'ra7' }, { k: 'valve', x: -4, y: 3, z: 4729.4, yaw: 180, id: 'ra17' }, { k: 'foley', x: 1.6, y: 3, z: 4750, yaw: 180, id: 'ra8', elite: true },
  { k: 'foley', x: 0, y: 3, z: 4763, yaw: 180, id: 'ra9' }, { k: 'valve', x: -11.6, y: 3, z: 4766, yaw: 140, id: 'ra10' }, { k: 'valve', x: 11.6, y: 3, z: 4767, yaw: 220, id: 'ra11' }, { k: 'foley', x: -4.4, y: 3, z: 4771, yaw: 180, id: 'ra12' }, { k: 'foley', x: 4.4, y: 3, z: 4772, yaw: 180, id: 'ra13', elite: true }, { k: 'valve', x: 0, y: 3, z: 4774, yaw: 180, id: 'ra14' }, { k: 'foley', x: -4, y: 3, z: 4781.6, yaw: 180, id: 'ra15' }, { k: 'valve', x: 4.6, y: 3, z: 4782, yaw: 180, id: 'ra16' },
  { k: 'voice', x: 0, y: 6, z: 4828, yaw: 180, id: 'voice' });
items.push(
  { id: 't44', kind: 'trinket', tr: 'crystal', x: -12.2, y: 3, z: 4782.4 }, { id: 'ra_1', kind: 'shard', x: 12.2, y: 3, z: 4782.4 }, { id: 'ra_2', kind: 'ink', x: -9.6, y: 3, z: 4715.6, n: 5400 }, { id: 'ra_3', kind: 'cells', x: -5.8, y: 3, z: 4739.2 }, { id: 'ra_4', kind: 'bag', b: 'cell', n: 4, x: 5.8, y: 3, z: 4745.8 }, { id: 'ra_5', kind: 'bag', b: 'blue', n: 4, x: -12.2, y: 3, z: 4757 }, { id: 'ra_6', kind: 'ink', x: 6.4, y: 6, z: 4797.8, n: 5000 });
notes.push(
  { x: -2.8, y: 3, z: 4706.6, text: 'He was not called UltraGuy, then. I do not think that he was called anything. Eleven weeks, on a Tuesday, a quarter of an hour, after the farming. Nobody had seen him. So everybody that heard it had a different one.' },
  { x: 2.8, y: 3, z: 4721, text: 'I had the glass of water, and the coconuts, and a door on wheels. I was not in the listings. When he hit somebody, that was me, hitting a cabbage. - A. Purkiss, Effects.' },
  { x: -5.8, y: 3, z: 4735.8, text: 'He listened to it with his ear right up against the cloth. He was six. He got up afterwards, and he fetched a pencil, and he drew what he had heard. That is all that you are. You are what a small boy thought a man on the wireless looked like.' },
  { x: 2.8, y: 3, z: 4756.2, text: 'They have to warm up. I like that. You turn it on, and nothing happens, and then from a long way off, somebody is already talking.' },
  { x: 2.8, y: 6, z: 4797.4, text: 'He read all of it: the hero, and the villain, and the lady, and the weather. He did it with his eyes shut. He never saw a drawing. Somebody sent him one of you, years after, and he said, oh. No. He is much taller than that.' },
  { x: -2.8, y: 6, z: 4799.4, text: 'You will not see him. You will hear him come round behind you, and then he will tell you what he is going to do, because it is no good on the wireless unless you say.' });
areas.push({ name: 'Round the Back', x0: -11, x1: 11, z0: 4698, z1: 4718 }, { name: 'The Dial', x0: -7, x1: 7, z0: 4719.4, z1: 4753.4 }, { name: 'The Valves', x0: -14, x1: 14, z0: 4754.8, z1: 4784.8 }, { name: 'The Red Light', x0: -8, x1: 8, z0: 4786.2, z1: 4800.4 }, { name: 'Studio B', x0: -18, x1: 18, z0: 4801.8, z1: 4837.8 });
