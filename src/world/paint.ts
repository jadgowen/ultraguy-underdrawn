// Drawn flat, on a bit of canvas, and stuck on: newsprint, crayon, and anything with writing on it.
import * as THREE from 'three';
import { type InkMat, inkMat } from '../render/ink';

export type Pen = CanvasRenderingContext2D;
export function tex(w: number, h: number, draw: (c: Pen, w: number, h: number) => void): THREE.CanvasTexture { const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d')!; draw(c, w, h); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
/** Lit like everything else is, with that on it. */
export function decal(t: THREE.Texture, glow = 0, clear = false): InkMat { const m = inkMat({ color: '#ffffff', emissive: glow ? '#ffffff' : undefined, glow, side: THREE.DoubleSide }); m.map = t; if (glow) m.emissiveMap = t; if (clear) { m.transparent = true; m.alphaTest = 0.4; } return m; }
/** A sheet that big, there, turned that way. */
export function sheet(g: THREE.Object3D, m: THREE.Material, w: number, h: number, x: number, y: number, z: number, yaw = 0): THREE.Mesh { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = yaw; q.receiveShadow = true; g.add(q); return q; }

/** Dots, so close and so big: what grey was made of. */
export function dots(c: Pen, x: number, y: number, w: number, h: number, step: number, r: number, col: string): void { const e = document.createElement('canvas'); e.width = e.height = step * 2; const q = e.getContext('2d')!; q.fillStyle = col; for (const [a, b] of [[0.5, 0.5], [1.5, 1.5]]) { q.beginPath(); q.arc(a * step, b * step, r, 0, 7); q.fill(); } c.fillStyle = c.createPattern(e, 'repeat')!; c.fillRect(x, y, w, h); }
/** The same wherever you've already drawn the edge of. */
export function dotFill(c: Pen, step: number, r: number, col: string): void { c.save(); c.clip(); dots(c, 0, 0, c.canvas.width, c.canvas.height, step, r, col); c.restore(); }
export const COMIC = '"Bangers", "Chalkboard SE", "Comic Sans MS", "Arial Black", Impact, sans-serif';
/** Lettering: fat, with an outline, on a slant. */
export function letter(c: Pen, t: string, x: number, y: number, size: number, fill: string, edge = '#14101c', w = 0.16, slant = 0): void { c.save(); c.translate(x, y); c.rotate(slant); c.font = `900 ${size}px ${COMIC}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * w; c.strokeStyle = edge; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0); c.restore(); }
/** The points of a bang: in, out, in, out. */
export function burst(n: number, a: number, b: number, k = 0): [number, number][] { return Array.from({ length: n * 2 }, (_, i) => { const t = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.74 + 0.06 * Math.sin(i * 5.3 + k) : 0.94 + 0.12 * Math.sin(i * 3.1 + k); return [Math.cos(t) * a * r, Math.sin(t) * b * r]; }); }

// --- wax
let seed = 7; const R = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** One go with a crayon, along that. It never quite covers, and it never quite goes straight. */
export function wax(c: Pen, p: [number, number][], col: string, w = 9, shut = false): void { const q = shut ? [...p, p[0]] : p; c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; for (let k = 0; k < 4; k++) { c.globalAlpha = k ? 0.45 : 0.75; c.lineWidth = w * (k ? 0.35 : 0.72); c.beginPath(); q.forEach(([x, y], i) => { const X = x + (R() - 0.5) * w * 0.75, Y = y + (R() - 0.5) * w * 0.75; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.stroke(); } c.restore(); }
export const oval = (x: number, y: number, a: number, b = a, n = 22, from = 0, to = Math.PI * 2): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [x + Math.cos(t) * a, y + Math.sin(t) * b]; });
/** Coloured in, up and down, fast, and over the line. */
export function scrub(c: Pen, x: number, y: number, w: number, h: number, col: string, wide = 12, over = 6): void { const p: [number, number][] = []; for (let u = 0; u <= w; u += wide * 0.62) p.push([x + u, y - over + R() * over], [x + u + wide * 0.3, y + h + over - R() * over]); wax(c, p, col, wide); }
export function print(c: Pen, t: string, x: number, y: number, size: number, col: string): void { let X = x; c.save(); c.font = `700 ${size}px "Chalkboard SE", "Comic Sans MS", "Marker Felt", cursive`; c.textBaseline = 'middle'; for (const q of t) { c.save(); c.translate(X, y + (R() - 0.5) * size * 0.22); c.rotate((R() - 0.5) * 0.3); const s = 0.9 + R() * 0.28; c.scale(s, s); c.fillStyle = col; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.55; c.fillText(q, (R() - 0.5) * 3, (R() - 0.5) * 3); } c.restore(); X += c.measureText(q).width * 1.12 + size * 0.05; } c.restore(); }
/** Tooth: where the wax missed. */
export function tooth(c: Pen, w: number, h: number, paper: string, n = 0.05): void { c.save(); c.fillStyle = paper; for (let i = 0; i < w * h * n * 0.12; i++) { c.globalAlpha = 0.5 * R(); c.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 2); } c.restore(); }
export const WAX = { red: '#d8372c', orange: '#ee8a22', yellow: '#f4c92a', green: '#3f9e4d', blue: '#2f6fc4', purple: '#7a4bab', brown: '#8a5a34', pink: '#ec7fa6', black: '#2a2530', skin: '#f0b98a' };
