// What each zone has standing about in it besides its walls.
import * as THREE from 'three';
import { box, litter, ni, put, rnd, spire } from './brush';
import { belts, PRESS, presses } from './level';

export const DRESS: Record<string, (g: THREE.Group) => void> = {
  bindery() {
    litter(16, -43, -21, 3, 27, 49); litter(14, -41, -31, 3, 61, 83); litter(12, -61, -51, 3, 61, 83); litter(8, -51, -47, 3, 27, 57); litter(10, -60, -47, 17, 88.5, 93.5);
    // the presses' frames: two posts, a beam, a red line on the floor where you shouldn't be
    for (const p of presses) { if (p.alongX) continue; const z = (p.z0 + p.z1) / 2; for (const x of [p.x0 + 0.12, p.x1 - 0.12]) for (const q of [p.z0, p.z1]) put('iron', box(x - 0.12, x + 0.12, p.y, p.y + 8, q - 0.14, q + 0.14)); put('iron', box(p.x0, p.x1, p.y + 7.6, p.y + 8.3, z - 0.5, z + 0.5)); for (const q of [p.z0, p.z1]) put('redmark', box(p.x0, p.x1, p.y, p.y + 0.02, q - 0.06, q + 0.06)); put('dark', box(p.x0, p.x1, p.y, p.y + 0.012, p.z0, p.z1)); }
    void PRESS;
    // thread, strung over the Sewing Room
    for (let i = 0; i < 16; i++) { const z = 61 + rnd() * 22, z2 = 61 + rnd() * 22, y = 8 + rnd() * 6; put('page', ni(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-62, y, z), new THREE.Vector3(-46, y - 2.5, (z + z2) / 2), new THREE.Vector3(-30, y + rnd() * 2 - 1, z2)), 12, 0.03, 4))); }
    for (const [x, z] of [[-38.5, 78], [-59, 73.5], [-33, 70.5]]) { put('book4', ni(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 14).translate(x, 3.06, z)), ni(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 14).translate(x, 4.4, z))); put('page', ni(new THREE.CylinderGeometry(0.42, 0.42, 1.25, 14).translate(x, 3.72, z))); }
    // the cutting mat's grid, a metre to the square, and the knife that's snapped off in it
    for (let x = -68; x < -38; x++) put('matline', box(x - 0.015, x + 0.015 + (x % 5 ? 0 : 0.03), 17, 17.006, 95, 125)); for (let z = 96; z < 125; z++) put('matline', box(-69, -38, 17, 17.006, z - 0.015, z + 0.015 + (z % 5 ? 0 : 0.03)));
    put('iron', ni(new THREE.BoxGeometry(1.5, 15, 0.12).rotateZ(0.34).rotateY(0.5).translate(-41.5, 20, 129))); put('yellow', ni(new THREE.BoxGeometry(2.4, 13, 1.1).rotateZ(0.34).rotateY(0.5).translate(-45.6, 32, 131))); for (const [x, z] of [[-69.5, 95.5], [-37.5, 95.5], [-69.5, 125.5], [-37.5, 125.5]]) spire(x, 18, z, 0.7, 6);
  },
  wash() {
    litter(8, 25, 41, 3, -7, 8); litter(8, 64, 83, 2.6, -52, -34);
    // brushes, stood in it to soak
    for (const [x, z, h] of [[17, -18, 13], [57, -20, 15], [34, -34.6, 11], [15.4, -30, 10], [58, -28, 12], [19, -57, 13], [48.6, -84.6, 14], [19, -84.6, 12]]) { const lean = (rnd() - 0.5) * 0.3; const at = (g: THREE.BufferGeometry) => ni(g.rotateZ(lean).translate(x, -0.4, z)); put('iron', at(new THREE.CylinderGeometry(0.34, 0.3, 2.2, 10).translate(0, 2.6, 0))); put('book4', at(new THREE.CylinderGeometry(0.16, 0.32, h, 8).translate(0, 3.6 + h / 2, 0))); put('blue', at(new THREE.SphereGeometry(0.42, 10, 8).scale(1, 2, 1).translate(0, 1.1, 0))); }
    // flowers nobody could do twice, up the walls
    for (const [x, y, z, r] of [[14.4, 5, -24, 1.6], [14.4, 7.4, -37, 2.1], [59.6, 6.6, -22, 1.8], [22, 6, -43.7, 1.7], [40, 7.6, -43.7, 2.2], [18.4, 6, -64, 2.2], [18.4, 4.4, -78, 1.6], [34, 7, -85.6, 2.6], [51, 8.6, -73, 2]] as const) { const ew = x < 15 || x === 18.4 ? 1 : x > 50 ? -1 : 0; for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + rnd() * 0.3; const g = new THREE.SphereGeometry(1, 8, 6).scale(r * 0.36, r * 0.62, 0.12).translate(0, r * 0.62, 0).rotateZ(a); put(i % 3 ? 'petal' : 'wash2', ni((ew ? g.rotateY((ew * Math.PI) / 2) : g).translate(x, y, z))); } put('yellow', ni(new THREE.SphereGeometry(r * 0.24, 10, 8).translate(x + ew * 0.15, y, z + (ew ? 0 : 0.15)))); put('wash3', box(x - 0.1, x + 0.1, 0, y, z - 0.1, z + 0.1)); }
    // where the colour ran down the walls
    for (let i = 0; i < 70; i++) { const side = Math.floor(rnd() * 3), l = 2 + rnd() * 6, w = 0.12 + rnd() * 0.3, k = (['blue', 'wash2', 'petal'] as const)[i % 3]; if (side === 0) { const z = -44 + rnd() * 29; put(k, box(14, 14.03, 11 - l, 11, z - w, z + w)); } else if (side === 1) { const x = 15 + rnd() * 37; put(k, box(x - w, x + w, 11 - l, 11, -44, -43.97)); } else { const z = -85 + rnd() * 30; put(k, box(18, 18.03, 11 - l, 11, z - w, z + w)); } }
    // the racks: posts, rope, and what's hung on them
    for (const [x, z] of [[64.2, -38], [64.2, -32], [70, -38], [76, -31], [83, -31], [83, -39], [76, -39], [75, -46], [83, -46], [83, -53], [75, -53], [66, -58], [71, -58]]) { put('wood', box(x - 0.12, x + 0.12, -16, 8.4, z - 0.12, z + 0.12)); }
    for (const [x0, x1, z] of [[64, 76, -38.4], [76, 83, -30.8], [75, 83, -53.4], [64, 76, -31.6]]) { put('iron', box(x0, x1, 7.9, 7.94, z - 0.02, z + 0.02)); for (let x = x0 + 1; x < x1 - 1; x += 1.9 + rnd()) { const h = 1.8 + rnd() * 1.8; put('page', ni(new THREE.PlaneGeometry(1.5, h).translate(x, 7.9 - h / 2, z))); } }
    for (const [x, z] of [[17, -86.6], [51, -86.6], [17, -55], [61, -14.4], [13, -14.4], [23, 3], [43, 3]]) spire(x, 11, z, 0.55, 4);
  },
  mill() {
    for (const p of presses) if (p.alongX) { for (const x of [p.x0, p.x1]) for (const z of [p.z0 + 0.1, p.z1 - 0.1]) put('iron', box(x - 0.14, x + 0.14, p.y, p.y + 8, z - 0.12, z + 0.12)); put('iron', box(p.x0, p.x1, p.y + 7.6, p.y + 8.2, p.z0, p.z1)); for (const x of [p.x0, p.x1]) put('redmark', box(x - 0.06, x + 0.06, p.y, p.y + 0.045, p.z0, p.z1)); }
    for (const b of belts) { for (const z of [b.z0 + 0.05, b.z1 - 0.05]) put('iron', box(b.x0, b.x1, b.y, b.y + 0.3, z - 0.05, z + 0.05)); for (const x of [b.x0, b.x1]) put('iron', ni(new THREE.CylinderGeometry(0.4, 0.4, b.z1 - b.z0, 14).rotateX(Math.PI / 2).translate(x, b.y - 0.38, (b.z0 + b.z1) / 2))); }
    // chimneys, and the big wheels that turn nothing now
    for (const [x, z, h] of [[84, 57, 34], [104, 57, 40], [128, 57, 36], [131, 82, 42], [105, 88, 38], [84.5, 90, 33]]) { put('brick', ni(new THREE.CylinderGeometry(1.1, 1.7, h, 12).translate(x, h / 2 - 2, z))); put('iron', ni(new THREE.CylinderGeometry(1.3, 1.3, 0.8, 12).translate(x, h - 2.4, z))); }
    for (const [x, y, z, r] of [[91, 15, 60.35, 2.4], [96.4, 16.6, 60.35, 1.8], [114, 14.6, 75.7, 2.8], [119, 16.4, 75.7, 1.9], [110, 15.4, 60.35, 2.6]]) { const g = [ni(new THREE.TorusGeometry(r, 0.22, 6, 28).translate(x, y, z)), ni(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 10).rotateX(Math.PI / 2).translate(x, y, z))]; for (let i = 0; i < 14; i++) g.push(ni(new THREE.BoxGeometry(0.34, 0.5, 0.36).translate(0, r + 0.32, 0).rotateZ((i * Math.PI) / 7).translate(x, y, z))); for (let i = 0; i < 3; i++) g.push(ni(new THREE.BoxGeometry(0.2, r * 2, 0.2).rotateZ((i * Math.PI) / 3).translate(x, y, z))); put('iron', ...g); }
    // half-rubbed-out people, hung on hooks
    for (const [x, z] of [[86.6, 70], [98, 70.6], [103, 73], [124, 73.6], [113, 97], [126, 98], [132.6, 101]]) { const y = z > 90 ? 15 : 9; put('iron', box(x - 0.03, x + 0.03, y + 4.4, y + 9, z - 0.03, z + 0.03)); put('pale', ni(new THREE.SphereGeometry(0.17, 10, 8).translate(x, y + 4.1, z)), ni(new THREE.SphereGeometry(0.26, 10, 8).scale(1, 1.4, 0.7).translate(x, y + 3.5, z)), ni(new THREE.CylinderGeometry(0.06, 0.05, 0.8, 7).rotateZ(0.12).translate(x + 0.32, y + 3.3, z))); }
    for (let i = 0; i < 90; i++) { const [x0, x1, z0, z1, y] = ([[84, 99, 60, 76, 9], [121, 127, 60, 76, 9], [110, 136, 94, 104, 15], [88, 96, 96, 102, 15]] as const)[i % 4]; put('crumbs', ni(new THREE.IcosahedronGeometry(0.05 + rnd() * 0.1, 0).scale(1, 0.6, 1.7).rotateY(rnd() * 6).translate(x0 + rnd() * (x1 - x0), y + 0.04, z0 + rnd() * (z1 - z0)))); }
    // the slate's frame: a blackboard, laid flat over nothing
    for (const [x, z] of [[107.5, 105.5], [138.5, 105.5], [107.5, 136.5], [138.5, 136.5]]) spire(x, 16.2, z, 0.8, 7); put('wood', box(106.9, 108, 16.2, 16.5, 105, 137.2), box(138, 139.1, 16.2, 16.5, 105, 137.2), box(107, 139, 16.2, 16.5, 136, 137.2));
  },
  verso() {
    // everything he crossed out, seen from behind
    for (const [x, z, l, a] of [[-9, 444, 9, 0.6], [11, 456, 11, 0.9], [-4, 463, 8, 0.7], [6, 436, 7, 0.5], [-30, 470, 26, 0.7], [34, 440, 30, 0.6], [0, 492, 34, 0.8], [-40, 430, 24, 0.5]]) for (const q of [a, -a]) put('redmark', ni(new THREE.BoxGeometry(l * 0.045, 0.012, l).rotateY(q).translate(x, 9.004, z)));
    for (let i = 0; i < 30; i++) { const a = rnd() * 6.283, r = 27 + rnd() * 42; spire(Math.cos(a) * r, 9, 450 + Math.sin(a) * r, 0.5 + rnd() * 1.2, 5 + rnd() * 15); }
  },
};
