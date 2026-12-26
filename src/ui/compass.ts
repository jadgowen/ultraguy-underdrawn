// A strip of the horizon along the top: which way he's looking, and which way everything else is.
import type { Game } from '../game/game';
import { bearing, sheetAt } from '../game/atlas';
import { fogs, lamps, TURN } from '../world/level';

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)), W = 520, H = 62, SPAN = 1.45, D = Math.PI / 180;
/** The marks that go on the map and the compass both. */
export function mark(x: CanvasRenderingContext2D, k: 'lamp' | 'ink' | 'next' | 'beaten' | 'shut' | 'open' | 'way' | 'corner', px: number, py: number, s: number): void {
  x.save(); x.translate(px, py); x.scale(s, s); x.lineWidth = 1.5; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#1a1420'; x.beginPath();
  if (k === 'lamp') { x.fillStyle = '#ffc24a'; x.moveTo(-7, 2); x.lineTo(-3, -6); x.lineTo(3, -6); x.lineTo(7, 2); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, 2); x.lineTo(0, 7); x.moveTo(-4, 7); x.lineTo(4, 7); x.stroke(); }
  else if (k === 'ink') { x.fillStyle = '#f28c28'; x.moveTo(0, -8); x.bezierCurveTo(2, -3, 6, -1, 6, 3); x.arc(0, 3, 6, 0, Math.PI); x.bezierCurveTo(-6, -1, -2, -3, 0, -8); x.fill(); x.stroke(); }
  else if (k === 'next') { x.fillStyle = '#ff9a30'; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 3.4 : 9; x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } x.closePath(); x.fill(); x.stroke(); }
  else if (k === 'beaten') { x.strokeStyle = '#c22a18'; x.lineWidth = 2.6; x.moveTo(-6, -6); x.quadraticCurveTo(0, 1, 7, 6); x.moveTo(6, -7); x.quadraticCurveTo(1, 0, -6, 7); x.stroke(); }
  else if (k === 'shut' || k === 'open') { x.fillStyle = k === 'open' ? '#ff9a30' : '#8c7a62'; x.moveTo(-5, 6); x.lineTo(-5, -2); x.arc(0, -2, 5, Math.PI, 0); x.lineTo(5, 6); x.closePath(); x.fill(); x.stroke(); if (k === 'shut') { x.beginPath(); x.moveTo(-5, 1); x.lineTo(5, 1); x.stroke(); } }
  else if (k === 'corner') { x.fillStyle = '#fff6de'; x.moveTo(-7, -7); x.lineTo(8, -7); x.lineTo(4, -3); x.lineTo(3, 1); x.lineTo(-1, 2); x.lineTo(-3, 6); x.lineTo(-7, 8); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#c22a18'; x.beginPath(); x.moveTo(-4, -3.5); x.lineTo(2, -3.5); x.moveTo(-4, -0.5); x.lineTo(-1, -0.5); x.stroke(); }
  else { x.fillStyle = '#5a7fa8'; x.rect(-6, -5, 12, 10); x.fill(); x.stroke(); x.beginPath(); x.rect(-3, -2, 6, 4); x.stroke(); }
  x.restore();
}
export class Compass {
  private readonly x: CanvasRenderingContext2D; private k = 0; private last = '';
  constructor(private readonly el: HTMLCanvasElement) { const r = Math.min(2, devicePixelRatio || 1); el.width = W * r; el.height = H * r; this.x = el.getContext('2d')!; this.x.scale(r, r); }
  update(g: Game, dt: number, on: boolean): void {
    const show = on && !g.inBoss && !g.trial && !g.boss; this.k += ((show ? 1 : 0) - this.k) * Math.min(1, dt * 5); this.el.style.opacity = this.k.toFixed(2); if (this.k < 0.02) return;
    const b = g.player.b, s = g.save, me = sheetAt(b.x, b.z), c = g.guide.next, to = c && bearing(c, b.x, b.z, s.open), sig = [g.camYaw.toFixed(3), b.x.toFixed(1), b.z.toFixed(1), c?.k, s.lit.length, s.open.length, s.stain?.x, s.items.length, g.hud.isPale].join(); if (sig === this.last) return; this.last = sig;
    const x = this.x, ink = g.hud.isPale ? '#1a1420' : '#e6dabd', back = g.hud.isPale ? '#f4ead0cc' : '#0b0912cc'; x.clearRect(0, 0, W, H); x.textAlign = 'center'; const at = (a: number): number => W / 2 - (wrap(a - g.camYaw) / SPAN) * (W / 2), dim = (px: number): number => Math.max(0, Math.min(1, (W / 2 - Math.abs(px - W / 2)) / 70));
    const text = (t: string, px: number, py: number, f: string, a: number): void => { x.globalAlpha = a; x.font = f; x.strokeStyle = back; x.lineWidth = 3.5; x.strokeText(t, px, py); x.fillStyle = ink; x.fillText(t, px, py); };
    x.strokeStyle = ink; for (let i = 0; i < 24; i++) { const a = wrap(i * 15 * D); if (Math.abs(wrap(a - g.camYaw)) > SPAN) continue; const px = at(a), n = i % 6 === 0 ? -1 : i % 3 === 0 ? 9 : 5; x.globalAlpha = dim(px) * 0.8; if (n > 0) { x.lineWidth = 3; x.strokeStyle = back; x.beginPath(); x.moveTo(px, 26); x.lineTo(px + 0.6, 26 - n); x.stroke(); x.lineWidth = 1.3; x.strokeStyle = ink; x.stroke(); } }
    const g0 = x.createLinearGradient(0, 0, W, 0); g0.addColorStop(0, '#0000'); g0.addColorStop(0.25, ink); g0.addColorStop(0.75, ink); g0.addColorStop(1, '#0000'); x.globalAlpha = 0.75; x.fillStyle = g0; x.fillRect(0, 27, W, 1.4);
    // facing along the lines, what's on your right is where x runs out: so that's east
    for (const [t, a] of [['N', 0], ['E', -90], ['S', 180], ['W', 90]] as const) { const r = a * D; if (Math.abs(wrap(r - g.camYaw)) < SPAN) text(t, at(r), 23, "24px 'IM Fell English SC', serif", dim(at(r))); }
    const pin = (k: Parameters<typeof mark>[1], tx: number, tz: number, size: number, edge = false): number => { const a = Math.atan2(tx - b.x, tz - b.z); let px = at(a); const off = Math.abs(wrap(a - g.camYaw)) > SPAN * 0.93; if (off && !edge) return -1; if (off) px = wrap(a - g.camYaw) > 0 ? 20 : W - 20; x.globalAlpha = edge ? 1 : dim(px); mark(x, k, px, 40, size); return px; };
    let lit: { x: number; z: number } | null = null, ld = 1e9; for (const l of lamps) if (s.lit.includes(l.id) && sheetAt(l.x, l.z) === me) { const d = Math.hypot(l.x - b.x, l.z - b.z); if (d < ld) { ld = d; lit = l; } } if (lit && ld > 3) pin('lamp', lit.x, lit.z, 0.85);
    if (s.stain && sheetAt(s.stain.x, s.stain.z) === me) pin('ink', s.stain.x, s.stain.z, 0.95, true);
    for (const c of g.marked) if (sheetAt(c.x, c.z) === me) { const px = pin('corner', c.x, c.z, 1), d = Math.round(Math.hypot(c.x - b.x, c.z - b.z)); if (px >= 0) text(`${d}`, px, 60, "14px 'IM Fell English', serif", dim(px) * 0.9); }
    if (to) { const px = pin('next', to[0], to[2], 1, true), d = Math.round(Math.hypot(to[0] - b.x, to[2] - b.z)); if (px >= 0) text(`${d}`, px, 60, "14px 'IM Fell English', serif", 0.9); }
    x.globalAlpha = 0.95; x.fillStyle = '#ff9a30'; x.beginPath(); x.moveTo(W / 2 - 5, 0); x.lineTo(W / 2 + 5, 0); x.lineTo(W / 2, 6); x.fill(); x.globalAlpha = 1;
  }
}
/** Where the end of each of them is, to be crossed off. */
export const ends = (): { k: string; x: number; z: number }[] => [...fogs.map((f) => ({ k: f.k as string, x: f.to[0] + Math.sin(f.yaw) * 8, z: f.to[2] + Math.cos(f.yaw) * 8 })), { k: 'proof', x: 0, z: 62 }, { k: 'doubt', x: TURN.to[0], z: TURN.to[2] + 8 }];
