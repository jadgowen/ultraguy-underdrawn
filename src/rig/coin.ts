// The people out of the Cabinet. Nobody in here has a curve on them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, type InkMat, inkMat } from '../render/ink';
import type { Humanoid } from './humanoid';
import type { Bone } from './pose';
import type { Pose, Weapon } from './bodies';

type G = THREE.BufferGeometry;
type Put = (h: Humanoid, b: Bone, mat: InkMat, ...gs: G[]) => void; type Arm = (h: Humanoid, side: 'L' | 'R', parts: [InkMat, G[]][], base: number, tip: number, edge: InkMat) => Weapon;
const ni = (g: G): G => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x; };
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): G => ni(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
import { voxels } from '../world/cabinet';

const U = 0.055;
/** Somebody drawn on squared paper: colours by letter. */
const art = (rows: string[], u: number, d: number, k: string): G[] => voxels(rows.map((r) => r.replace(/./g, (c) => (c === k ? '#' : '.'))), u, d);
/** PLAYER TWO: the same drawing, in blue. As many squares as they could afford. */
export function p2(h: Humanoid, put: Put, arm: Arm): { weapon: Weapon } {
  const c = (k: string, e?: string, glow = 0) => inkMat({ color: k, emissive: e, glow }), blue = c('#3f7fe0', '#1c3f9a', 0.3), deep = c('#24407f'), dark = c('#1a1d38'), white = c('#eef2ff', '#a8c8ff', 0.5), cy = c('#9ff4ff', '#4fdcff', 1.5), yell = c('#ffd23f', '#ffb020', 0.8); cy.name = 'glow';
  const HEAD = ['..bbbb..', '.bbbbbb.', 'bbbbbbbb', 'bddddddb', 'bvvddvvb', 'bvvddvvb', 'bddddddb', '.bbbbbb.'], BODY = ['bbbbbbbbbb', 'bbbyyyybbb', 'bbbbbbybbb', '.bbyyyybb.', '.bbybbbbb.', '.bbyyyybb.', '..bbbbbb..', '..dddddd..'];
  const at = (gs: G[], y: number, z = 0) => gs.map((g) => g.translate(0, y, z));
  put(h, 'head', blue, ...at(art(HEAD, U, 0.36, 'b'), 0)); put(h, 'head', dark, ...at(art(HEAD, U, 0.34, 'd'), 0)); put(h, 'head', cy, ...at(art(HEAD, U, 0.42, 'v'), 0)); put(h, 'head', blue, box(U * 2, U * 2, U * 4, 0, 0.47, -0.02), box(U, U * 3, U * 2, U * 4.5, 0.24, 0), box(U, U * 3, U * 2, -U * 4.5, 0.24, 0)); put(h, 'head', yell, box(U, U, U, 0, 0.53, -0.02));
  put(h, 'spine', blue, ...at(art(BODY, U, 0.3, 'b'), 0.02)); put(h, 'spine', yell, ...at(art(BODY, U, 0.36, 'y'), 0.02)); put(h, 'spine', dark, ...at(art(BODY, U, 0.32, 'd'), 0.02), box(0.26, 0.3, 0.12, 0, 0.26, -0.2)); put(h, 'spine', white, box(U, U, 0.02, -0.06, 0.32, -0.27), box(U, U, 0.02, 0.06, 0.32, -0.27)); put(h, 'hips', deep, box(U * 5, U * 3, 0.24, 0, 0, 0));
  for (const s of ['L', 'R'] as const) { put(h, `upperArm${s}`, blue, box(0.19, 0.17, 0.2, 0, 0.0, 0)); put(h, `upperArm${s}`, dark, box(0.11, 0.2, 0.11, 0, -0.17, 0)); put(h, `foreArm${s}`, blue, box(0.165, 0.2, 0.165, 0, -0.15, 0)); put(h, `foreArm${s}`, white, box(0.13, 0.11, 0.13, 0, -0.31, 0)); put(h, `thigh${s}`, deep, box(0.165, 0.33, 0.17, 0, -0.19, 0)); put(h, `shin${s}`, blue, box(0.19, 0.27, 0.19, 0, -0.22, 0)); put(h, `shin${s}`, white, box(0.2, 0.11, 0.3, 0, -0.43, 0.05)); }
  // his sword: twelve squares, and a handle
  const e = c('#c8fbff', '#5fe6ff', 1.3), q = 0.105, st: G[] = [], ed: G[] = []; for (let i = 0; i < 12; i++) { st.push(box(q, q, 0.06, 0, -0.28 - i * q, 0)); if (i < 11) ed.push(box(q * 0.5, q, 0.075, q * 0.7, -0.28 - i * q, 0), box(q * 0.5, q, 0.075, -q * 0.7, -0.28 - i * q, 0)); }
  return { weapon: arm(h, 'R', [[c('#4a86f0', '#2a62d8', 0.5), st], [yell, [box(q * 5, q, 0.1, 0, -0.17, 0), box(q, q, 0.11, q * 2, -0.27, 0), box(q, q, 0.11, -q * 2, -0.27, 0)]], [dark, [box(0.07, 0.2, 0.07, 0, -0.02, 0)]], [e, ed]], 0.3, 1.5, e) };
}

const BYTE = ['..#####..', '.#######.', '#########', '#########', '#########', '#########', '#########', '##.###.##', '#...#...#'];
/** A BYTE: he only knows the one maze, and you're in it. */
export function makeByte(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const root = new THREE.Group(), b = new THREE.Group(), hue = ['#d85a8a', '#58b8c8', '#e08a3a', '#d84a3a'][Math.floor(Math.random() * 4)], mat = inkMat({ color: hue, emissive: hue, glow: 0.25 }), white = inkMat({ color: '#f2f0ff', emissive: '#d8e0ff', glow: 0.4 }), pup = inkMat({ color: '#1c2a8a' }), dark = inkMat({ color: '#2a1420' }), add = (p: THREE.Object3D, m: InkMat, ...gs: G[]) => { const x = new THREE.Mesh(mergeGeometries(gs), m); x.castShadow = true; p.add(x); return x; }; root.add(b);
  add(b, mat, ...voxels(BYTE, 0.13, 0.8), ...voxels(BYTE.slice(0, 7).map((r) => r.slice(2)), 0.13, 1.0).map((g) => g.translate(0, 0.26, 0))); const eyes = new THREE.Group(); b.add(eyes); for (const s of [-1, 1]) { add(eyes, white, box(0.3, 0.39, 0.08, s * 0.24, 0.78, 0.54)); add(eyes, pup, box(0.15, 0.17, 0.05, s * 0.24, 0.72, 0.59)); } const jaw = add(b, dark, box(0.62, 0.3, 0.06, 0, 0.32, 0.5)); jaw.scale.y = 0.01; let z = 0, rx = 0, y = 0, j = 0;
  return { root, mat, pose({ state, t, wind, hit, tm, dt }) {
    const at = state === 'attack', w = at && t < wind, st = at && t >= wind && t < hit + 0.22, dn = state === 'dead' || state === 'broken' || state === 'impaled', k = Math.min(1, dt * (st ? 34 : 11)); y += ((dn ? -0.1 : w ? 0.3 : 0.12 + Math.round(Math.sin(tm * 5) * 2) * 0.05) - y) * k; z += ((w ? -0.55 : st ? 0.7 : 0) - z) * k; rx += ((dn ? -1.35 : w ? -0.35 : st ? 0.4 : state === 'hurt' ? -0.5 : 0) - rx) * k; j += ((w || st ? 1 : dn ? 0.6 : 0.01) - j) * k; jaw.scale.y = Math.max(0.01, j); jaw.position.y = 0.32 * (1 - Math.max(0.01, j)); b.position.set(0, y, z); b.rotation.set(rx, 0, state === 'idle' ? 0 : Math.round(Math.sin(tm * 4) * 2) * 0.04); eyes.position.x = Math.round(Math.sin(tm * 0.9)) * 0.05;
  } };
}

const ONE = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], TWO = ['..#.....#..', '#..#...#..#', '#.#######.#', '###.###.###', '###########', '.#########.', '..#.....#..', '.#.......#.'];
/** AN INVADER: along, along, along, down. */
export function makeInvader(): { root: THREE.Group; mat: InkMat; pose(p: Pose): void } {
  const root = new THREE.Group(), b = new THREE.Group(), mat = inkMat({ color: '#8ac85a', emissive: '#5a9a2a', glow: 0.4 }), red = inkMat({ color: '#5a0a06', emissive: INK.red, glow: 1.6 }); root.add(b); const f = [ONE, TWO].map((r) => { const m = new THREE.Mesh(mergeGeometries(voxels(r, 0.13, 0.42)), mat); m.castShadow = true; b.add(m); return m; }); const eyes = new THREE.Mesh(mergeGeometries([box(0.13, 0.13, 0.4, -0.26, 0.585, 0), box(0.13, 0.13, 0.4, 0.26, 0.585, 0)]), red); b.add(eyes); let y = 0, rx = 0, a = 0;
  return { root, mat, pose({ state, t, wind, hit, tm, dt, speed, move }) {
    a += (speed ?? 0) * dt; const at = state === 'attack', w = at && t < wind, st = at && t >= wind && t < hit + 0.2, dn = state === 'dead' || state === 'broken' || state === 'impaled', k = Math.min(1, dt * 14), n = Math.floor(tm * (state === 'idle' ? 1.4 : 3)) % 2; f[0].visible = n === 0; f[1].visible = n === 1; y += ((dn ? 0 : w ? (move === 'drop' ? 0.75 : 0.45) : st ? 0.05 : 0.25 + n * 0.1) - y) * k; rx += ((dn ? -1.4 : w ? -0.3 : st ? 0.35 : state === 'hurt' ? -0.5 : 0) - rx) * k; b.position.set(dn || state === 'idle' ? 0 : ((Math.floor(tm * 3) % 4) - 1.5) * 0.07, y, 0); b.rotation.x = rx; red.emissiveIntensity = w ? 3.4 : 1.6;
  } };
}
