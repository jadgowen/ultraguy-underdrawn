// How a good many of them finish: a landing, ten steps up, a page nobody's written on, and somewhere square with somebody in it.
import { DEEP, fogs, type Kind, type Mat, s, shut, stairsZ } from '../kit';
export interface End { x: number; y: number; z: number; w: number; d: number }
/** From z on. The landing's 14 and a bit long, at 3 and then at 6; the floor past it is 36 each way. */
export function ending(z: number, k: Kind, fog: string, m: { floor: Mat; wall: Mat; far: Mat; stage: Mat }): End {
  s(m.floor, -8, 8, DEEP, 3, z, z + 2); stairsZ(-3.4, 3.4, z + 2, z + 10, 3, 6, 10, m.floor); for (const k2 of [-1, 1]) s(m.floor, Math.min(k2 * 3.4, k2 * 8), Math.max(k2 * 3.4, k2 * 8), DEEP, 2.6, z + 2, z + 10); s(m.floor, -8, 8, DEEP, 6, z + 10, z + 14.2);
  for (const q of [-1, 1]) { s(m.wall, Math.min(q * 8, q * 10), Math.max(q * 8, q * 10), DEEP, 15, z, z + 14.2); s(m.far, Math.min(q * 2.3, q * 20), Math.max(q * 2.3, q * 20), DEEP, 15, z + 14.2, z + 15.6); } s(m.far, -2.3, 2.3, 11.4, 15, z + 14.2, z + 15.6); s(m.floor, -2.3, 2.3, DEEP, 6, z + 14.2, z + 15.6); s('none', -20, 20, 15, 36, z + 14.2, z + 15.6);
  s(m.stage, -18, 18, DEEP, 6, z + 15.6, z + 51.6); for (const [x0, x1, z0, z1] of [[-20, -18, z + 15.6, z + 53.6], [18, 20, z + 15.6, z + 53.6], [-20, 20, z + 51.6, z + 53.6]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false });
  fogs.push({ k, box: shut(fog, -2.3, 2.3, 6, 11.4, z + 14.5, z + 15.3), at: [0, 6, z + 12.6], to: [0, 6, z + 19.2], yaw: 0 }); return { x: 0, y: 6, z: z + 33.6, w: 18, d: 18 };
}
/** A room: a floor, two sides, and something you can't see over the top. */
export function hall(x: number, z0: number, z1: number, floor: Mat, wall: Mat, h = 9): void { s(floor, -x, x, DEEP, 3, z0, z1); for (const k of [-1, 1]) s(wall, Math.min(k * x, k * (x + 2)), Math.max(k * x, k * (x + 2)), DEEP, 3 + h, z0, z1); s('none', -x - 2, x + 2, 3 + h, 32, z0, z1); }
/** ...and the end of it, with a way through. */
export function across(z: number, x: number, floor: Mat, wall: Mat, w = 2.4, h = 9): void { for (const k of [-1, 1]) s(wall, Math.min(k * w, k * (x + 2)), Math.max(k * w, k * (x + 2)), DEEP, 3 + h, z, z + 1.4); s(wall, -w, w, 7.4, 3 + h, z, z + 1.4); s(floor, -w, w, DEEP, 3, z, z + 1.4); s('none', -x - 2, x + 2, 3 + h, 32, z, z + 1.4); }
