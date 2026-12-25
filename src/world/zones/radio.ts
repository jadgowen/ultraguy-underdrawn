// The Wireless. It ran for eleven weeks, before there was anybody to draw. Round the Back -> the Dial, where the needle goes up and
// down and you don't want to be standing on a station -> the Valves, which are hot -> and Studio B, where there's nobody at all.
import { areas, inZone, items, lamps, notes, pictures, s, spawns, DEEP } from '../kit';
import { across, ending, hall } from './ends';
inZone({ id: 'radio', x0: -60, x1: 60, z0: 5830, z1: 6060 });
export const inRadio = (b: { z: number }): boolean => b.z > 5826 && b.z < 6064;
/** The needle. When it's on a station, so's the station. */
export const DIAL = { x: 7, z0: 5873.4, z1: 5903.4, v: 3.6, half: 1.5, on: 0.95, warn: 1.1 };
export const stations: { z: number; name: string }[] = [{ z: 5878, name: 'HILVERSUM' }, { z: 5884.6, name: 'LUXEMBOURG' }, { z: 5891.2, name: 'ATHLONE' }, { z: 5897.8, name: 'LIGHT' }];
const RUN = DIAL.z1 - DIAL.z0, TWO = (RUN * 2) / DIAL.v;
export const needleAt = (t: number): number => { const u = (((t % TWO) + TWO) % TWO) * DIAL.v; return DIAL.z0 + (u < RUN ? u : 2 * RUN - u); };
/** How it is on one of them: about to, and on. It goes past twice a trip. */
export function stationAt(i: number, t: number): { warn: boolean; live: boolean } { const a = (stations[i].z - DIAL.z0) / DIAL.v, u = ((t % TWO) + TWO) % TWO; let warn = false, live = false; for (const h of [a, TWO - a]) { const q = (((u - h) % TWO) + TWO) % TWO; if (q < DIAL.on) live = true; if (TWO - q < DIAL.warn) warn = true; } return { warn: warn && !live, live }; }
/** They warm up. Then they're warm. */
export const HEAT = { every: 4.4, warn: 1.1, on: 0.4, r: 3.3 };
export const valves: { x: number; z: number; lag: number }[] = [[-8, 5961], [8, 5961], [0, 5967], [-8, 5974], [8, 5974], [0, 5980]].map(([x, z], i) => ({ x, z, lag: i * 1.47 }));
export const valveAt = (i: number, t: number): { warn: number; live: boolean } => { const u = (((t + valves[i].lag) % HEAT.every) + HEAT.every) % HEAT.every, a = HEAT.every - HEAT.on - HEAT.warn; return { warn: u > a && u < a + HEAT.warn ? (u - a) / HEAT.warn : 0, live: u >= a + HEAT.warn }; };

hall(11, 5838, 5870, 'chassis', 'bakel'); s('bakel', -13, 13, DEEP, 12, 5836, 5838); s('none', -13, 13, 12, 32, 5836, 5838); s('none', -9.6, -6, 3, 5.6, 5842, 5846); s('none', 6.4, 9.2, 3, 4.8, 5860.6, 5864);
across(5870, 11, 'chassis', 'bakel'); hall(DIAL.x, 5871.4, 5905.4, 'dialc', 'bakel'); across(5905.4, 14, 'chassis', 'bakel'); hall(14, 5954.8, 5984.8, 'chassis', 'grille'); for (const v of valves) s('none', v.x - 1.1, v.x + 1.1, 3, 7.4, v.z - 1.1, v.z + 1.1); across(5984.8, 14, 'chassis', 'grille');
export const STUDIO = ending(5986.2, 'voice', 'fog28', { floor: 'chassis', wall: 'acoust', far: 'acoust', stage: 'studiof' });

pictures.push(
  { id: 'radio', name: 'THE WIRELESS', at: [-6.6, 0, -46], to: [0, 3, 5843], yaw: 0, hang: [-8.26, 2.1, -46], face: Math.PI / 2, w: 3.4, h: 2.6, look: 'radio', after: 'cut', label: 'Put your ear to it', text: 'A wireless, the size of a sideboard. It is warm, and the dial is lit, and there is nothing coming out of it but breathing. Somebody has stuck a paper label over the switch: LEAVE ON.' },
  { id: 'radioback', name: 'THE KITCHEN', at: [0, 3, 5840], to: [-4.2, 0, -46], yaw: Math.PI / 2, hang: [0, 5.6, 5838.1], face: 0, w: 3.8, h: 2.9, look: 'radio', label: 'Turn it down' });
lamps.push({ id: 'back', name: 'ROUND THE BACK', x: 5, y: 3, z: 5844.6 }, { id: 'valves', name: 'THE VALVES', x: 12, y: 3, z: 5957.4 }, { id: 'studiob', name: 'STUDIO B', x: -5, y: 6, z: 5998.8 });
spawns.push(
  { k: 'foley', x: 0, y: 3, z: 5866, yaw: 180, id: 'ra1' }, { k: 'valve', x: -4, y: 3, z: 5863, yaw: 170, id: 'ra2' }, { k: 'valve', x: 4.6, y: 3, z: 5867, yaw: 190, id: 'ra3' },
  { k: 'foley', x: 0, y: 3, z: 5881.4, yaw: 180, id: 'ra4' }, { k: 'valve', x: 3.6, y: 3, z: 5888, yaw: 180, id: 'ra5' }, { k: 'foley', x: -3.4, y: 3, z: 5894.6, yaw: 180, id: 'ra6' }, { k: 'valve', x: -4, y: 3, z: 5901.4, yaw: 180, id: 'ra7' }, { k: 'valve', x: -4, y: 3, z: 5881.4, yaw: 180, id: 'ra17' }, { k: 'foley', x: 1.6, y: 3, z: 5902, yaw: 180, id: 'ra8', elite: true },
  { k: 'foley', x: 0, y: 3, z: 5963, yaw: 180, id: 'ra9' }, { k: 'valve', x: -11.6, y: 3, z: 5966, yaw: 140, id: 'ra10' }, { k: 'valve', x: 11.6, y: 3, z: 5967, yaw: 220, id: 'ra11' }, { k: 'foley', x: -4.4, y: 3, z: 5971, yaw: 180, id: 'ra12' }, { k: 'foley', x: 4.4, y: 3, z: 5972, yaw: 180, id: 'ra13', elite: true }, { k: 'valve', x: 0, y: 3, z: 5974, yaw: 180, id: 'ra14' }, { k: 'foley', x: -4, y: 3, z: 5981.6, yaw: 180, id: 'ra15' }, { k: 'valve', x: 4.6, y: 3, z: 5982, yaw: 180, id: 'ra16' },
  { k: 'voice', x: 0, y: 6, z: 6028, yaw: 180, id: 'voice' });
items.push(
  { id: 't44', kind: 'trinket', tr: 'crystal', x: -12.2, y: 3, z: 5982.4 }, { id: 'ra_1', kind: 'shard', x: 12.2, y: 3, z: 5982.4 }, { id: 'ra_2', kind: 'ink', x: -9.6, y: 3, z: 5867.6, n: 5400 }, { id: 'ra_3', kind: 'cells', x: -5.8, y: 3, z: 5891.2 }, { id: 'ra_4', kind: 'bag', b: 'cell', n: 4, x: 5.8, y: 3, z: 5897.8 }, { id: 'ra_5', kind: 'bag', b: 'blue', n: 4, x: -12.2, y: 3, z: 5957 }, { id: 'ra_6', kind: 'ink', x: 6.4, y: 6, z: 5997.8, n: 5000 });
notes.push(
  { x: -2.8, y: 3, z: 5846.6, text: 'He was not called UltraGuy, then. I do not think that he was called anything. Eleven weeks, on a Tuesday, a quarter of an hour, after the farming. Nobody had seen him. So everybody that heard it had a different one.' },
  { x: 2.8, y: 3, z: 5873, text: 'I had the glass of water, and the coconuts, and a door on wheels. I was not in the listings. When he hit somebody, that was me, hitting a cabbage. - Effects.' },
  { x: -5.8, y: 3, z: 5887.8, text: 'She listened to it under the table, with her eyes shut. She was four and three quarters. She got up afterwards, and she fetched the crayons, and she drew what she had heard. That is all that you are. You are what a small girl thought a man on the wireless looked like. She thought that he looked like me.' },
  { x: 2.8, y: 3, z: 5956.2, text: 'They have to warm up. I like that. You turn it on, and nothing happens, and then from a long way off, somebody is already talking.' },
  { x: 2.8, y: 6, z: 5997.4, text: 'He read all of it: the hero, and the villain, and the lady, and the weather. He did it with his eyes shut. He never saw a drawing. Somebody sent him one of you, years after, and he said, oh. No. He is much taller than that.' },
  { x: -2.8, y: 6, z: 5999.4, text: 'You will not see him. You will hear him come round behind you, and then he will tell you what he is going to do, because it is no good on the wireless unless you say.' });
areas.push({ name: 'Round the Back', x0: -11, x1: 11, z0: 5838, z1: 5870 }, { name: 'The Dial', x0: -7, x1: 7, z0: 5871.4, z1: 5905.4 }, { name: 'The Valves', x0: -14, x1: 14, z0: 5954.8, z1: 5984.8 }, { name: 'The Red Light', x0: -8, x1: 8, z0: 5986.2, z1: 6000.4 }, { name: 'Studio B', x0: -18, x1: 18, z0: 6001.8, z1: 6037.8 });
