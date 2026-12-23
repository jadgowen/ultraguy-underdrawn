// The Toy Cupboard's moving parts: a train that won't stop, and two marbles that somebody let go of.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkMat } from '../render/ink';
import { box, type G, ni } from './brush';
import { marbleAt, marbles, RUN, trainAt, TRACK } from './level';

export interface ToyParts { update(t: number): void; /** Where it's puffing from. */ funnel: THREE.Vector3 }
export function toyParts(g: THREE.Group): ToyParts {
  const c = (k: string, e?: string, glow = 0) => inkMat({ color: k, emissive: e, glow }), red = c('#b5402f'), blue = c('#3f70a6'), yell = c('#d2a336'), green = c('#4f8a5a'), blk = c('#2b2736'), brass = c('#c79a3c', '#8a5a10', 0.25), wood = inkMat({ color: '#b98a55', pattern: 'wood' }), face = c('#e8d9b4');
  const wheel = (x: number, z: number, r: number): G => ni(new THREE.CylinderGeometry(r, r, 0.14, 16).rotateZ(Math.PI / 2).translate(x, r, z)), part = (p: THREE.Object3D, m: THREE.Material, ...gs: G[]) => { const q = new THREE.Mesh(mergeGeometries(gs), m); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
  const cars = Array.from({ length: TRACK.cars }, (_, i) => {
    const q = new THREE.Group(); g.add(q); part(q, blk, box(-0.62, 0.62, 0.28, 0.46, -1.05, 1.05), ...[-1, 1].flatMap((s) => [-0.68, 0.68].map((z) => wheel(s * 0.72, z, 0.3)))); part(q, brass, ...[-1, 1].flatMap((s) => [-0.68, 0.68].map((z) => ni(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10).rotateZ(Math.PI / 2).translate(s * 0.81, 0.3, z)))));
    if (i === 0) { // the engine, and it's got a face, because they all had faces
      part(q, red, ni(new THREE.CylinderGeometry(0.5, 0.5, 1.35, 20).rotateX(Math.PI / 2).translate(0, 0.98, 0.42)), box(-0.62, 0.62, 0.46, 1.4, -1.05, -0.3)); part(q, blue, box(-0.74, 0.74, 1.95, 2.08, -1.15, -0.2), ...[-1, 1].flatMap((s) => [-0.98, -0.36].map((z) => box(s * 0.56 - 0.05, s * 0.56 + 0.05, 1.4, 1.98, z - 0.05, z + 0.05)))); part(q, brass, ni(new THREE.TorusGeometry(0.5, 0.05, 6, 24).translate(0, 0.98, 1.08)), ni(new THREE.SphereGeometry(0.18, 12, 9).translate(0, 1.5, 0.2)), box(-0.6, 0.6, 0.3, 0.42, 1.05, 1.2)); part(q, blk, ni(new THREE.CylinderGeometry(0.2, 0.13, 0.62, 14).translate(0, 1.72, 0.76)), ni(new THREE.CylinderGeometry(0.26, 0.2, 0.12, 14).translate(0, 2.04, 0.76))); part(q, face, ni(new THREE.CylinderGeometry(0.44, 0.44, 0.06, 24).rotateX(Math.PI / 2).translate(0, 0.98, 1.1)));
      part(q, blk, ...[-1, 1].map((s) => ni(new THREE.SphereGeometry(0.06, 8, 6).scale(1, 1.5, 0.5).translate(s * 0.16, 1.06, 1.14))), ni(new THREE.TorusGeometry(0.17, 0.02, 5, 14, 2.2).rotateZ(Math.PI + 0.47).translate(0, 0.96, 1.14)));
    } else { const m = [yell, green, blue, red][(i - 1) % 4]; part(q, m, box(-0.6, 0.6, 0.46, 0.56, -1, 1), box(-0.62, -0.54, 0.46, 1.12, -1.02, 1.02), box(0.54, 0.62, 0.46, 1.12, -1.02, 1.02), box(-0.62, 0.62, 0.46, 1.12, -1.02, -0.94), box(-0.62, 0.62, 0.46, 1.12, 0.94, 1.02)); part(q, brass, box(-0.05, 0.05, 0.4, 0.46, 1, 1.5));
      if (i === 1) part(q, blk, ...Array.from({ length: 9 }, (_, j) => ni(new THREE.DodecahedronGeometry(0.24).rotateY(j).translate(((j % 3) - 1) * 0.34, 1.1 + (j % 2) * 0.08, (Math.floor(j / 3) - 1) * 0.55)))); if (i === 2) part(q, wood, ...[-0.5, 0.05, 0.55].map((z, j) => ni(new THREE.BoxGeometry(0.5, 0.5, 0.5).rotateY(j * 0.5 + 0.2).translate((j - 1) * 0.16, 1.02, z)))); if (i === 3) part(q, red, ...[-0.55, 0, 0.55].map((z) => ni(new THREE.SphereGeometry(0.3, 14, 10).translate(0, 1.12, z)))); if (i === 4) part(q, blk, ni(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6).translate(0, 1.4, -0.6)), box(-0.35, 0.35, 1.4, 1.8, -0.62, -0.58)); }
    return q;
  });
  const glass = ['#d8553f', '#4f8fd0'].map((k) => c(k, k, 0.22)), white = c('#efe6cf'), balls = marbles.map((m) => { const q = new THREE.Group(); const s = new THREE.Mesh(new THREE.SphereGeometry(RUN.r, 26, 18), glass[m.c]); s.castShadow = true; const twist = (o: number): G => ni(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => { const u = (i / 13) * Math.PI, a = u * 1.7 + o; return new THREE.Vector3(Math.sin(u) * Math.cos(a), Math.cos(u), Math.sin(u) * Math.sin(a)).multiplyScalar(RUN.r * 0.985); })), 40, 0.09, 5)); q.add(s, new THREE.Mesh(mergeGeometries([twist(0), twist(2.1), twist(4.2)]), white)); g.add(q); return { m, q }; });
  const funnel = new THREE.Vector3();
  return { funnel, update(t) {
    trainAt(t).forEach((q, i) => { const o = cars[i]; o.position.set(q.x, TRACK.y + 0.1 + Math.abs(Math.sin(t * 14 + i * 2)) * 0.025, q.z); o.rotation.set(0, q.yaw, Math.sin(t * 9 + i * 1.7) * 0.02); if (i === 0) funnel.set(q.x + Math.sin(q.yaw) * 0.76, TRACK.y + 2.2, q.z + Math.cos(q.yaw) * 0.76); });
    for (const b of balls) { const q = marbleAt(b.m, t); b.q.visible = !!q; if (q) { b.q.position.set(q.x, q.y + Math.abs(Math.sin(q.z * 3.14)) * 0.07, q.z); b.q.rotation.x = -q.roll; } }
  } };
}
