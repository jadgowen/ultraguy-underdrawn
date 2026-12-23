// The Cabinet's moving parts: what's coming down the bridge, the ones who send it, the dots, and a board that lights up.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { inkMat } from '../render/ink';
import { box, type G } from './brush';
import { BOARD, BOLT, boltAt, DOTS, LANES } from './level';

/** Somebody from the top of the screen, a square at a time. */
export const SPRITE = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'];
export const voxels = (rows: string[], u: number, d: number): G[] => rows.flatMap((r, j) => [...r].flatMap((c, i) => (c === '#' ? [box((i - r.length / 2) * u, (i - r.length / 2 + 1) * u, (rows.length - j - 1) * u, (rows.length - j) * u, -d / 2, d / 2)] : [])));
export interface CabinetParts { update(t: number, eaten: Set<number>): void; /** Which squares are about to be a problem, and how much of one. */ light(i: number, k: number): void }
export function cabinetParts(g: THREE.Group): CabinetParts {
  const glow = (c: [number, number, number], o = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: o < 1, opacity: o }), bolt = new THREE.BoxGeometry(0.34, 0.9, 1.5), bolts = LANES.map((x) => { const m = new THREE.Mesh(bolt, glow([2.4, 0.4, 0.5])); m.position.set(x, 4, 0); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 5).rotateX(-Math.PI / 2).translate(0, -0.97, -3), glow([2, 0.3, 0.3], 0.28)); (s.material as THREE.Material).depthWrite = false; m.add(s); g.add(m); return m; });
  const cols = ['#d85a8a', '#58b8c8', '#8ac85a'], swarm = Array.from({ length: 15 }, (_, i) => { const m = new THREE.Mesh(mergeGeometries(voxels(SPRITE, 0.17, 0.4)), inkMat({ color: cols[Math.floor(i / 5)], emissive: cols[Math.floor(i / 5)], glow: 0.5 })); g.add(m); return m; });
  const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), glow([1.9, 1.6, 0.9]), DOTS.length), M = new THREE.Matrix4(); dots.frustumCulled = false; g.add(dots);
  const cell = new THREE.PlaneGeometry(BOARD.cell - 0.16, BOARD.cell - 0.16).rotateX(-Math.PI / 2), sq = Array.from({ length: BOARD.n ** 2 }, (_, i) => { const m = new THREE.Mesh(cell, glow([2.2, 0.22, 0.2], 0.99)); (m.material as THREE.Material).depthWrite = false; m.position.set(BOARD.x + ((i % BOARD.n) - BOARD.n / 2 + 0.5) * BOARD.cell, BOARD.y + 0.02, BOARD.z + (Math.floor(i / BOARD.n) - BOARD.n / 2 + 0.5) * BOARD.cell); m.visible = false; g.add(m); return m; });
  return { light(i, k) { sq[i].visible = k > 0.01; (sq[i].material as THREE.MeshBasicMaterial).opacity = k; }, update(t, eaten) {
    bolts.forEach((m, i) => { const z = boltAt(i, t); m.visible = z !== null; if (z !== null) m.position.z = Math.round(z * 4) / 4; }); const st = Math.floor(t * 1.6), n = st % 12, x = (n < 6 ? n : 12 - n) * 0.7 - 2.1;
    swarm.forEach((m, i) => m.position.set(((i % 5) - 2) * 2.5 + x, 8 + Math.floor(i / 5) * 1.9 + (st % 2) * 0.12, BOLT.z1 + 0.4)); DOTS.forEach(([dx, dz], i) => { const s = eaten.has(i) ? 0.0001 : 1; dots.setMatrixAt(i, M.makeScale(s, s, s).setPosition(dx, 3.6 + Math.sin(t * 2 + i) * 0.03, dz)); }); dots.instanceMatrix.needsUpdate = true;
  } };
}
