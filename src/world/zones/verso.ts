// The other side of the page. Nothing on it, except what he thought when he'd finished drawing.
import { areas, DEEP, inZone, s, spawns } from '../kit';
inZone({ id: 'verso', x0: -90, x1: 90, z0: 360, z1: 540 });
export const VERSO = { x: 0, y: 9, z: 450, r: 21 };
s('page', -90, 90, DEEP, 9, 360, 540);
for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, x = VERSO.x + Math.cos(a) * (VERSO.r + 2.6), z = VERSO.z + Math.sin(a) * (VERSO.r + 2.6); s('none', x - 2.6, x + 2.6, 9, 14, z - 2.6, z + 2.6, { cam: false }); }
spawns.push({ k: 'doubt', x: 0, y: 9, z: 458, yaw: 180, id: 'doubt' });
areas.push({ name: 'The Other Side', x0: -24, x1: 24, z0: 426, z1: 474 });
/** Where the page is that can be turned over, and where that puts you. */
export const LECTERN = { x: 10.5, y: 9, z: 133 };
export const TURN = { at: [10.5, 9, 131.4] as [number, number, number], to: [0, 9, 438] as [number, number, number], yaw: 0 };
