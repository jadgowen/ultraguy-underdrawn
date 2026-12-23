// The screens: title, the story so far, the lamp, pause, options, and the page at the end. Mouse, keys or pad.
import type { Input } from '../core/input';
export interface Row { t: string; r?: string; d?: string; off?: boolean; go?: () => void; adj?: (d: number) => void }
/** One square of the bag. `alt` is the other button. */
export interface Cell { icon: string; name: string; text: string; n?: string; on?: boolean; dim?: boolean; hint?: string; go?: () => void; alt?: { t: string; go: () => void } }
export interface Grid { title: string; tabs: string[]; tab: number; go: (t: number) => void; cells: Cell[]; sel: number; side: string; empty: string; back: () => void; foot: string }
export class Menu {
  private g: Grid | null = null; private padWas = false;
  private readonly root = document.getElementById('ui')!; private rows: Row[] = []; private btns: HTMLButtonElement[] = []; private back: (() => void) | null = null; open = false; private crawl: { t: number; n: number; done: () => void } | null = null; private readonly fade = document.createElement('div'); sel = 0; onMove: () => void = () => {};
  constructor() { this.fade.className = 'fade on'; document.body.append(this.fade); }
  black(on: boolean): void { this.fade.classList.toggle('on', on); }
  show(cls: string, head: string, rows: Row[], back: (() => void) | null = null, sel = 0): void {
    this.open = true; this.g = null; this.crawl = null; this.rows = rows; this.back = back; this.root.className = 'on'; this.root.innerHTML = `<div class="screen ${cls}">${head}<menu></menu></div>`; const m = this.root.querySelector('menu')!; this.btns = rows.map((r, i) => { const b = document.createElement('button'); b.innerHTML = `<div>${r.t}${r.d ? `<small>${r.d}</small>` : ''}</div>${r.r !== undefined ? `<span>${r.r}</span>` : ''}`; b.disabled = !!r.off; b.onclick = () => (r.go ? r.go() : r.adj?.(1)); b.onmouseenter = () => { this.sel = i; b.focus(); }; m.append(b); return b; }); this.sel = sel; if (this.btns[sel]?.disabled) this.step(1); this.btns[this.sel]?.focus();
  }
  /** Squares on the left, and what they are on the right. */
  grid(g: Grid): void {
    this.open = true; this.crawl = null; this.rows = []; this.back = g.back; this.g = g; this.root.className = 'on'; this.root.innerHTML = `<div class="screen bag"><nav><kbd></kbd>${g.tabs.map((t, i) => `<button class="${i === g.tab ? 'on' : ''}">${t}</button>`).join('')}<kbd></kbd><em>${g.foot}</em></nav><div class="in"><section>${g.title}${g.side ? `<div class="side">${g.side}</div>` : ''}<div class="cells"></div>${g.cells.length ? '' : `<p>${g.empty}</p>`}</section><aside></aside></div></div>`;
    this.root.querySelectorAll<HTMLButtonElement>('nav button').forEach((b, i) => (b.onclick = () => { this.onMove(); g.go(i); })); const box = this.root.querySelector('.cells')!;
    this.btns = g.cells.map((c, i) => { const b = document.createElement('button'); b.className = `${c.on ? 'on ' : ''}${c.dim ? 'dim' : ''}`; b.setAttribute('aria-label', c.name); b.innerHTML = `${c.icon}${c.n ? `<b>${c.n}</b>` : ''}`; b.onclick = () => { this.pick(i); c.go?.(); }; b.onmouseenter = () => this.pick(i); box.append(b); return b; }); this.sel = -1; this.keys(); this.pick(Math.max(0, Math.min(g.sel, g.cells.length - 1)), false);
  }
  private keys(): void { const k = this.root.querySelectorAll('nav kbd'); if (k.length) { k[0].textContent = this.padWas ? 'LB' : 'Q'; k[1].textContent = this.padWas ? 'RB' : 'E'; } }
  private pick(i: number, say = true): void {
    const g = this.g, c = g?.cells[i]; if (!g || !c || i === this.sel) return; this.sel = i; this.btns.forEach((b, j) => b.classList.toggle('sel', j === i)); this.btns[i].focus({ preventScroll: true }); this.btns[i].scrollIntoView({ block: 'nearest' }); if (say) this.onMove(); const a = this.root.querySelector('aside')!; const p = this.padWas;
    a.innerHTML = `<div class="pic">${c.icon}</div><h3>${c.name}</h3><div class="txt">${c.text}</div>${c.go && c.hint ? `<button><kbd>${p ? 'A' : 'Enter'}</kbd>${c.hint}</button>` : c.hint ? `<small>${c.hint}</small>` : ''}${c.alt ? `<button><kbd>${p ? 'X' : 'R'}</kbd>${c.alt.t}</button>` : ''}`; const bs = a.querySelectorAll('button'); let k = 0; if (c.go && c.hint) bs[k++].onclick = c.go; if (c.alt) bs[k].onclick = c.alt.go;
  }
  private gridKeys(i: Input): void {
    const g = this.g!; if (i.pad !== this.padWas) { this.padWas = i.pad; const s = this.sel; this.keys(); this.sel = -1; this.pick(s, false); } const prev = i.pressed(i.pad ? 'guard' : 'lock'), next = i.pressed(i.pad ? 'attack' : 'use'); if (prev || next) { this.onMove(); g.go((g.tab + (next ? 1 : -1) + g.tabs.length) % g.tabs.length); return; }
    if (i.pressed('back') || i.pressed('bag')) { g.back(); return; } if (!g.cells.length) return; const top = this.btns[0].offsetTop, cols = Math.max(1, this.btns.filter((b) => b.offsetTop === top).length), n = g.cells.length, at = this.sel; let to = at; if (i.pressed('left')) to--; if (i.pressed('right')) to++; if (i.pressed('up')) to -= cols; if (i.pressed('down')) to = Math.floor(at / cols) < Math.floor((n - 1) / cols) ? Math.min(n - 1, at + cols) : at; if (to !== at && to >= 0 && to < n) { this.pick(to); return; }
    const c = g.cells[at]; if (i.pressed('ok') && i.pad) { if (c.go) { this.onMove(); c.go(); } } else if (i.pressed('heal') && c.alt) c.alt.go();
  }
  private step(d: number): void { const n = this.rows.length; for (let i = 0; i < n; i++) { this.sel = (this.sel + d + n) % n; if (!this.rows[this.sel].off) break; } this.btns[this.sel]?.focus(); this.onMove(); }
  hide(): void { this.open = false; this.root.className = ''; this.root.innerHTML = ''; this.rows = []; this.back = null; this.crawl = null; this.g = null; }
  /** Lines, one at a time, on black. */
  story(lines: string[], done: () => void): void { this.open = true; this.g = null; this.rows = []; this.back = null; this.root.className = 'on'; this.root.innerHTML = `<div class="screen crawl">${lines.map((l) => `<p>${l}</p>`).join('')}<small>click, or press E</small></div>`; this.crawl = { t: 0, n: 0, done }; this.root.onclick = () => { if (this.crawl) this.crawl.t = 99; }; }
  update(i: Input, dt: number): void {
    if (!this.open) return; const c = this.crawl; if (c) { const ps = this.root.querySelectorAll('p'); if (i.pressed('ok') || i.pressed('dodge') || i.pressed('back')) c.t = 99; c.t += dt; if (c.t > (c.n === 0 ? 0.5 : 3.4)) { c.t = 0; if (c.n >= ps.length) { this.crawl = null; this.root.onclick = null; c.done(); return; } ps[c.n++].classList.add('on'); } return; }
    if (this.g) { this.gridKeys(i); return; }
    if (i.pressed('up')) this.step(-1); if (i.pressed('down')) this.step(1); const r = this.rows[this.sel]; if (r?.adj) { if (i.pressed('left')) r.adj(-1); if (i.pressed('right')) r.adj(1); } if (i.pressed('ok') && i.pad) this.btns[this.sel]?.click(); else if (i.pressed('use') && !i.pad) this.btns[this.sel]?.click(); if (i.pressed('back') && this.back) this.back();
  }
}
