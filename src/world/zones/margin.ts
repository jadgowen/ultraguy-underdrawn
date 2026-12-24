// The Margin: down the side of every page, past the red line, where he drew when he was meant to be drawing something else.
// Nothing in it was ever going to be used, so none of it was ever rubbed out. It just carries on.
import { areas, DEEP, inZone, s } from '../kit';
inZone({ id: 'margin', x0: -30, x1: 30, z0: 1322, z1: 1382 });
export const inMargin = (b: { z: number }): boolean => b.z > 1312 && b.z < 1412;
export const MARGIN = { x: 0, y: 3, z: 1352, r: 16 };
s('page', -34, 34, DEEP, 3, 1318, 1386);
for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, x = Math.sin(a) * (MARGIN.r + 2), z = MARGIN.z + Math.cos(a) * (MARGIN.r + 2); s('none', x - 1.9, x + 1.9, 3, 12, z - 1.9, z + 1.9, { cam: false }); }
areas.push({ name: 'The Margin', x0: -18, x1: 18, z0: 1334, z1: 1370 });
