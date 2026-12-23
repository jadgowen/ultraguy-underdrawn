// The screens: title, the story so far, the lamp, pause, options, and the page at the end. Mouse, keys or pad.
import type { Input } from '../core/input';
export interface Row { t: string; r?: string; d?: string; off?: boolean; go?: () => void; adj?: (d: number) => void }
export class Menu {
  private readonly root = document.getElementById('ui')!; private rows: Row[] = []; private btns: HTMLButtonElement[] = []; private back: (() => void) | null = null; open = false; private crawl: { t: number; n: number; done: () => void } | null = null; private readonly fade = document.createElement('div'); sel = 0; onMove: () => void = () => {};
  constructor() { this.fade.className = 'fade on'; document.body.append(this.fade); }
  black(on: boolean): void { this.fade.classList.toggle('on', on); }
  show(cls: string, head: string, rows: Row[], back: (() => void) | null = null, sel = 0): void {
    this.open = true; this.crawl = null; this.rows = rows; this.back = back; this.root.className = 'on'; this.root.innerHTML = `<div class="screen ${cls}">${head}<menu></menu></div>`; const m = this.root.querySelector('menu')!; this.btns = rows.map((r, i) => { const b = document.createElement('button'); b.innerHTML = `<div>${r.t}${r.d ? `<small>${r.d}</small>` : ''}</div>${r.r !== undefined ? `<span>${r.r}</span>` : ''}`; b.disabled = !!r.off; b.onclick = () => (r.go ? r.go() : r.adj?.(1)); b.onmouseenter = () => { this.sel = i; b.focus(); }; m.append(b); return b; }); this.sel = sel; if (this.btns[sel]?.disabled) this.step(1); this.btns[this.sel]?.focus();
  }
  private step(d: number): void { const n = this.rows.length; for (let i = 0; i < n; i++) { this.sel = (this.sel + d + n) % n; if (!this.rows[this.sel].off) break; } this.btns[this.sel]?.focus(); this.onMove(); }
  hide(): void { this.open = false; this.root.className = ''; this.root.innerHTML = ''; this.rows = []; this.back = null; this.crawl = null; }
  /** Lines, one at a time, on black. */
  story(lines: string[], done: () => void): void { this.open = true; this.rows = []; this.back = null; this.root.className = 'on'; this.root.innerHTML = `<div class="screen crawl">${lines.map((l) => `<p>${l}</p>`).join('')}<small>click, or press E</small></div>`; this.crawl = { t: 0, n: 0, done }; this.root.onclick = () => { if (this.crawl) this.crawl.t = 99; }; }
  update(i: Input, dt: number): void {
    if (!this.open) return; const c = this.crawl; if (c) { const ps = this.root.querySelectorAll('p'); if (i.pressed('ok') || i.pressed('dodge') || i.pressed('back')) c.t = 99; c.t += dt; if (c.t > (c.n === 0 ? 0.5 : 3.4)) { c.t = 0; if (c.n >= ps.length) { this.crawl = null; this.root.onclick = null; c.done(); return; } ps[c.n++].classList.add('on'); } return; }
    if (i.pressed('up')) this.step(-1); if (i.pressed('down')) this.step(1); const r = this.rows[this.sel]; if (r?.adj) { if (i.pressed('left')) r.adj(-1); if (i.pressed('right')) r.adj(1); } if (i.pressed('ok') && i.pad) this.btns[this.sel]?.click(); else if (i.pressed('use') && !i.pad) this.btns[this.sel]?.click(); if (i.pressed('back') && this.back) this.back();
  }
}
