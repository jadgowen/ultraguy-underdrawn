// Dev only: contact sheets, to look at a swing frame by frame. __ug.sheet('sketch', 'slash')
import type { Game } from './game/game';
import type { PerspectiveCamera } from 'three';
import type { Post } from './render/post';
import { HERO } from './rig/anims';
export function sheets(g: () => Game, cam: PerspectiveCamera, post: Post, canvas: HTMLCanvasElement) {
  const box = document.createElement('canvas'); box.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99;display:none;background:#000'; document.body.append(box);
  const grid = (n: number, cols: number, draw: (i: number) => void, cx: number, cy: number, cz: number, dist: number, ang: number, label: (i: number) => string) => {
    const w = 1280, h = 720, rows = Math.ceil(n / cols), cw = w / cols, ch = h / rows; box.width = w; box.height = h; box.style.display = 'block'; const x = box.getContext('2d')!; x.font = '15px sans-serif'; x.fillStyle = '#ff0';
    for (let i = 0; i < n; i++) { draw(i); cam.position.set(cx + Math.sin(ang) * dist, cy + 0.5, cz + Math.cos(ang) * dist); cam.lookAt(cx, cy, cz); post.render(0); const a = cw / ch, H = canvas.height, W = Math.min(canvas.width, H * a); x.drawImage(canvas, (canvas.width - W) / 2, 0, W, H, (i % cols) * cw, Math.floor(i / cols) * ch, cw - 2, ch - 2); x.fillText(label(i), (i % cols) * cw + 6, Math.floor(i / cols) * ch + 16); } };
  return {
    off: () => { box.style.display = 'none'; },
    sheet: (kind: string, move: string, ang = 0.9, n = 10) => { const G = g(); const e = G.enemies.find((q) => q.s.k === kind)!; const m = e.d.moves.find((q) => q.name === move)!; const h = e.fig!.h; for (const o of G.enemies) o.root.visible = false; G.player.rig.h.root.visible = false; h.root.visible = true; h.root.position.set(0, 3, 40); h.root.rotation.y = 0; h.play(m.anim, 0.01); let t = 0; const s = e.d.scale; grid(n, 5, (i) => { const to = (m.end * i) / (n - 1); h.update(to - t, { speed: 0, rel: 0, run: 5 }); t = to; }, 0, 3 + 1.1 * s, 40, 4.3 * s, ang, (i) => `${move} ${((m.end * i) / (n - 1)).toFixed(2)} (hit ${m.hit.toFixed(2)})`); },
    hero: (name: keyof typeof HERO, ang = 0.9, n = 10) => { const G = g(), h = G.player.rig.h, a = HERO[name]; for (const o of G.enemies) o.root.visible = false; h.root.visible = true; h.root.position.set(0, 3, 40); h.root.rotation.y = 0; h.play(a, 0.01); let t = 0; grid(n, 5, (i) => { const to = (a.dur * i) / (n - 1); h.update(to - t, { speed: 0, rel: 0, run: 5 }); t = to; }, 0, 4, 40, 4.2, ang, (i) => `${name} ${((a.dur * i) / (n - 1)).toFixed(2)}`); },
    line: (ang = 0) => { const G = g(); const ks = ['sketch', 'quill', 'hatcher', 'eraser', 'proof', 'first', 'blot']; G.player.rig.h.root.visible = false; const es = ks.map((k) => G.enemies.find((e) => e.s.k === k)!); es.forEach((e, i) => { e.root.visible = true; e.root.position.set([5.6, 4, 2.2, -0.2, -2.7, -5.6, 7][i], 3, 40); e.root.rotation.y = 0.15; e.root.position.z = 34;  e.fig?.h.play(e.d.moves[0].anim, 0.01); e.fig?.h.stop(0.01); for (let q = 0; q < 5; q++) e.fig?.h.update(0.1, { speed: 0, rel: 0, run: 5 }); }); grid(1, 1, () => {}, 0.4, 4.6, 34, 9.5, ang, () => ''); },
  };
}
