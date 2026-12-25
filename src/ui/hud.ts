// What's written over the picture while you play.
import { told } from '../world/lost';
import * as THREE from 'three';
import type { Enemy } from '../game/enemy';
import type { Game } from '../game/game';
import { key } from '../core/pads';
import { ARTS, GRIPS } from '../game/moves';
import { Compass } from './compass';
import { icon } from './icons';
const el = (cls: string, html = '', p?: HTMLElement): HTMLElement => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; p?.append(e); return e; };
const bar = (cls: string) => `<div class="bar ${cls}"><i class="ghost"></i><i class="fill"></i><i class="hatch"></i></div>`;
const V = new THREE.Vector3();
export class Hud {
  opts = { shake: 1, flash: 1, compass: 1 }; private readonly compass: Compass; isPale = false; private readonly root = document.getElementById('hud')!; private readonly q = <T extends HTMLElement>(s: string): T => this.root.querySelector<T>(s)!;
  private bossE: [string, string | undefined] | null = null; private bossGhost = 1; private readonly ebs: { e: HTMLElement; f: HTMLElement; p: HTMLElement }[] = []; private pages: string[] = []; private who = ''; reading = false; private readT = 0; private shown = 0; private readonly cache = new Map<HTMLElement, string>();
  constructor() {
    this.root.innerHTML = `<div class="bars">${bar('hp')}${bar('stam')}${bar('ultra')}<div class="buffs"></div></div><div class="gots"></div><div class="meet"></div><div class="kit"><div class="slot f"><span>${icon('flask')}</span><u></u><b></b></div><div class="slot c"><span>${icon('cells')}</span><u></u><b></b></div><div class="slot i"><span></span><u></u><b></b></div><div class="wpn"><span></span><p></p><small></small></div></div><div class="left"></div><div class="ink"><em></em><span></span><small>ink</small></div><div class="boss"><div class="lives"></div><p></p>${bar('')}<div class="post"><i></i></div><div class="mate"><p></p>${bar('')}<div class="post"><i></i></div></div></div><div class="tally"></div><canvas class="compass"></canvas><div class="dot"></div><div class="prompt"></div><div class="say"></div><div class="area"></div><div class="banner"></div><div class="item"></div><div class="news"></div><div class="paper"></div>`;
    this.compass = new Compass(this.q<HTMLCanvasElement>('.compass')); for (let i = 0; i < 6; i++) { const e = el('eb', bar('') + '<div class="post"><i></i></div>', this.root); this.ebs.push({ e, f: e.querySelector('.fill')!, p: e.querySelector('.post i')! }); }
  }
  show(on: boolean): void { this.root.classList.toggle('on', on); }
  private once(sel: string, html: string, cls = ''): void { const e = this.q(sel); e.className = sel.slice(1) + ' ' + cls; e.innerHTML = html; void e.offsetWidth; e.classList.add('go'); }
  pale(on: boolean): void { this.isPale = on; this.root.classList.toggle('pale', on); }
  /** Black at the top, black at the bottom, and who it is. */
  /** The bars; and whoever it is, once you're to know. */ meet(n: string, t: string, on = !!n): void { const was = this.root.classList.contains('cine'); this.root.classList.toggle('cine', on); if (on && !was) this.q('.meet').innerHTML = '<i></i><i></i>'; if (n) this.q('.meet').insertAdjacentHTML('beforeend', `<div><b>${n}</b><u></u><span>${t}</span></div>`); }
  banner(t: string, cls: string): void { this.once('.banner', t, cls); }
  area(t: string, fresh = false): void { this.once('.area', `${t}${fresh ? `<small>${key('map')}drawn on the map</small>` : ''}`); }
  /** What a toy says, in what it says it in. */ private burst: HTMLElement | null = null; private burstT = 0;
  /** How many in a row. */ private tally: HTMLElement | null = null; private tallyT = 0;
  count(n: number): void { const e = (this.tally ??= el('streak', '', this.root)); e.innerHTML = `<b>${n}</b><i>IN A ROW</i>`; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); clearTimeout(this.tallyT); this.tallyT = window.setTimeout(() => e.classList.remove('go'), 2200); }
  /** What's left of the breath you came in with: ten of them. Under nought, and it isn't wanted. */
  air(k: number): void { if (k < 0 && !this.lungs) return; const e = (this.lungs ??= el('air', '<i></i>'.repeat(10), this.root)), n = k < 0 ? -1 : Math.ceil(k * 10); if (n === this.lungN) return; this.lungN = n; e.classList.toggle('on', k >= 0); e.classList.toggle('low', n <= 3); [...e.children].forEach((q, i) => q.classList.toggle('gone', i >= n)); }
  /** Custard, mostly. */
  pie(): void { const e = (this.custard ??= el('pie', '<i></i><i></i><i></i><i></i><i></i>', this.root)); e.classList.remove('go'); void e.offsetWidth; [...e.children].forEach((q, i) => { const s = (q as HTMLElement).style; s.left = `${12 + i * 16 + Math.random() * 12}%`; s.top = `${8 + Math.random() * 46}%`; s.setProperty('--s', `${(0.7 + Math.random() * 0.8).toFixed(2)}`); s.setProperty('--r', `${Math.floor(Math.random() * 360)}deg`); }); e.classList.add('go'); }
  private lungs: HTMLElement | null = null; private lungN = -2; private custard: HTMLElement | null = null;
  quip(t: string): void { const e = (this.burst ??= el('quip', '', this.root)); e.innerHTML = `<b>${told(t)}</b>`; e.classList.remove('go'); void e.offsetWidth; e.style.setProperty('--a', `${(Math.random() * 6 - 3).toFixed(1)}deg`); e.classList.add('go'); clearTimeout(this.burstT); this.burstT = window.setTimeout(() => e.classList.remove('go'), 1700); }
  /** Four pips, and which of them it is. */ private pips: HTMLElement | null = null; private pip = 0; private pipT = 0;
  beat(one: boolean): void { const e = (this.pips ??= el('beat', '<i></i><i></i><i></i><i></i>', this.root)); this.pip = one ? 0 : (this.pip + 1) % 4; [...e.children].forEach((c, i) => (c.className = i === this.pip ? 'on' : '')); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); clearTimeout(this.pipT); this.pipT = window.setTimeout(() => e.classList.remove('go'), 1500); }
  say(t: string): void { this.once('.say', t); }
  /** What you've got, and what it's a picture of: the same one that's in the bag. */
  item(t: string, d: string, ic?: string): void { this.once('.item', `${ic ? icon(ic) : ''}<div><h4>${t}</h4><p>${d}</p></div>`, ic ? 'pic' : ''); }
  /** Where there is to go. */
  news(t: string, l: { name: string; where: string; side?: boolean }[], brief = false): void { this.once('.news', `<h4>${t}</h4>${l.map((c) => `<div><b>${c.name}</b>${c.side ? '<i>if you like</i>' : ''}<p>${c.where}</p></div>`).join('')}${brief ? '' : `<small>${key('way')}follow the footprints</small>`}`, brief ? 'brief' : ''); }
  /** Something small, picked up. */
  got(id: string, name: string, n: number): void { const e = el('got', `${icon(id)}<span>${name}</span>${n > 1 ? `<b>${n}</b>` : ''}`, this.q('.gots')); setTimeout(() => e.remove(), 3600); }
  gain(n: number): void { this.once('.ink em', `+${n}`); this.q('.ink > *').className = 'go'; }
  noStam(): void { const e = this.q('.stam'); e.classList.remove('dry'); void e.offsetWidth; e.classList.add('dry'); }
  private mateGhost = 1;
  /** And the other one. */
  mate(name: string | null, title?: string): void { this.q('.boss').classList.toggle('two', !!name); if (name) { this.q('.mate p').innerHTML = `${name}<span>${title ?? ''}</span>`; this.mateGhost = 1; } }
  /** How many more of him there are after this one. */
  lives(n: number): void { this.q('.lives').innerHTML = '<i></i>'.repeat(Math.max(0, n)); if (this.up > 1) this.bossGhost = 1; }
  /** Seconds since he got up again: the bar goes right down before it fills. */ private up = 9; /** One of two has gone: which row, how long it has been empty, and what to put there after. */ private gone: { mate: boolean; t: number; then: () => void } | null = null;
  again(): void { this.up = 0; }
  fell(mate: boolean, then: () => void): void { this.gone = { mate, t: 0, then }; }
  boss(name: string | null, title?: string): void { this.up = 9; this.gone = null; this.lives(0); this.bossE = name ? [name, title] : null; if (!name) this.mate(null); this.q('.boss').classList.toggle('on', !!name); if (name) { this.q('.boss p').innerHTML = `${name}<span>${title ?? ''}</span>`; this.bossGhost = 1; } }
  popup(at: THREE.Vector3, t: string, big: boolean): void { V.copy(at).project(this.cam!); if (V.z > 1) return; const e = el('pop' + (big ? ' big' : ''), t, this.root); e.style.left = `${(V.x * 0.5 + 0.5) * innerWidth + (Math.random() - 0.5) * 40}px`; e.style.top = `${(-V.y * 0.5 + 0.5) * innerHeight - 40}px`; setTimeout(() => e.remove(), 800); }
  private cam: THREE.Camera | null = null;
  note(t: string): void { this.talk('A note, in his hand', [t]); }
  note2(t: string): void { this.talk('', [t]); }
  talk(who: string, pages: string[]): void { this.who = who; this.pages = [...pages]; this.reading = true; this.readT = 0; this.page(); }
  private page(): void { const e = this.q('.paper'); this.shown = 0; e.innerHTML = (this.who ? `<h4>${this.who}</h4>` : '') + this.pages[0] + `<small>${this.pages.length > 1 ? 'more' : 'close'}</small>`; e.classList.add('on'); }
  /** True while it's holding the button. */
  read(pressed: boolean, away: boolean, dt: number): boolean { if (!this.reading) return false; this.readT += dt; this.shown += dt; if (away) { this.close(); return false; } if (pressed && this.shown > 0.15) { this.pages.shift(); if (this.pages.length) this.page(); else this.close(); return true; } return true; }
  close(): void { this.reading = false; this.q('.paper').classList.remove('on'); }
  private text(e: HTMLElement, t: string): void { if (this.cache.get(e) !== t) { this.cache.set(e, t); e.innerHTML = t; } }
  private leftWas = '';
  update(g: Game, dt: number): void {
    { const q = g.inBoss || g.margin || g.trial ? null : g.rooms.here, t = !q ? '' : q.n ? `<b>${q.n}</b> ${q.done ? 'about' : q.n === 1 ? 'left in here' : 'in here'}` : q.done ? 'quiet' : ''; if (t !== this.leftWas) { this.leftWas = t; const e = this.q('.left'); if (t) { e.innerHTML = t; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); } e.classList.toggle('on', !!t); } }
    this.cam = g.cam; const p = g.player; this.compass.update(g, dt, !!this.opts.compass); const sc = (s: string, k: number) => { this.q(s).style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; };
    this.q('.hp').style.width = `${p.maxHp * 2.7}px`; this.q('.stam').style.width = `${p.maxStam * 2.1}px`; sc('.hp .fill', p.hp / p.maxHp); sc('.hp .ghost', p.ghost / p.maxHp); sc('.stam .fill', p.stam / p.maxStam); sc('.ultra .fill', p.ultra); this.q('.ultra').classList.toggle('full', p.ultra >= 1); const many = g.save.weapons.length > 1; this.text(this.q('.wpn span'), icon(g.save.weapon)); this.text(this.q('.wpn p'), many || p.ultra >= 1 ? p.wp.name : ''); this.text(this.q('.wpn small'), `${many ? `${GRIPS[p.wp.grip].name.toLowerCase()} &nbsp;${key('swap')}change ` : ''}${p.ultra >= 1 ? `${key('art')}${ARTS[g.save.weapon].name.toLowerCase()}` : ''}`);
    this.q('.tally').classList.toggle('on', !!g.margin); if (g.margin) this.text(this.q('.tally'), g.margin.tally);
    this.text(this.q('.f b'), `${p.flasks}`); this.text(this.q('.c b'), `${p.cells}`); this.text(this.q('.f u'), key('heal', 's')); this.text(this.q('.c u'), key('shoot', 's')); this.q('.f').classList.toggle('none', !p.flasks); this.q('.c').classList.toggle('none', !p.cells || !p.armed); this.text(this.q('.ink span'), g.save.ink.toLocaleString('en'));
    const id = g.save.quick, n0 = g.save.bag[id] ?? 0; this.text(this.q('.i span'), n0 ? icon(id) : ''); this.text(this.q('.i b'), n0 ? `${n0}` : ''); this.text(this.q('.i u'), key('item', 's')); this.q('.i').classList.toggle('none', !n0); this.text(this.q('.buffs'), Object.entries(p.buffs).filter(([, t]) => t > 0).map(([k, t]) => `<span>${icon(k)}${Math.ceil(t)}</span>`).join(''));
    const pr = this.q('.prompt'); const crit = g.playing && p.state === 'free' ? g.critTarget() : null; const u = !this.reading && g.playing ? (crit ? { label: crit.state === 'broken' ? 'Finish it' : 'From behind' } : g.use) : null; pr.classList.toggle('on', !!u); if (u) this.text(pr, `${key(crit ? 'cut' : 'use')}${u.label}`);
    const dot = this.q('.dot'); if (g.lock) { g.lock.head(V).project(g.cam); dot.style.display = V.z < 1 ? 'block' : 'none'; dot.style.left = `${(V.x * 0.5 + 0.5) * innerWidth}px`; dot.style.top = `${(-V.y * 0.5 + 0.5) * innerHeight}px`; } else dot.style.display = 'none';
    let n = 0; for (const e of g.enemies as Enemy[]) { if (n >= this.ebs.length) break; if (!e.alive || e.d.boss || (e.showBar <= 0 && g.lock !== e) || e.dist() > 24) continue; V.set(e.b.x, e.root.position.y + e.d.h * 1.08 + 0.25, e.b.z).project(g.cam); if (V.z > 1) continue; const b = this.ebs[n++]; b.e.style.display = 'block'; b.e.style.left = `${(V.x * 0.5 + 0.5) * innerWidth}px`; b.e.style.top = `${(-V.y * 0.5 + 0.5) * innerHeight}px`; b.f.style.transform = `scaleX(${Math.max(0, e.hp / e.maxHp)})`; b.p.style.width = `${Math.min(100, (e.post / e.maxPost) * 100)}%`; b.e.classList.toggle('inked', !!e.s.elite); } for (; n < this.ebs.length; n++) this.ebs[n].e.style.display = 'none';
    if (this.gone && (this.gone.t += dt) > 1) this.gone.then(); this.up += dt;
    if (this.bossE) { /* Nobody there, and his name's still up: he's just been beaten, and it ought to say so. */
      const q = this.gone, row = (sel: string, e: Enemy | null, was: number): number => { const full = e ? Math.max(0, e.hp / e.maxHp) : 0, k = sel === '.boss' && e ? full * Math.max(0, Math.min(1, (this.up - 0.45) / 0.6)) : full, gh = k > 0 || this.up < 1.05 ? Math.max(k, was - dt * (this.up < 1.05 ? 1.6 : 0.12)) : Math.max(0, was - dt * 1.4); sc(`${sel} .fill`, k); sc(`${sel} .ghost`, gh); this.q(`${sel} .post i`).style.width = `${e ? Math.min(100, (e.post / e.d.post) * 100) : 0}%`; return gh; };
      this.bossGhost = row('.boss', q && !q.mate ? null : g.boss, this.bossGhost); if (q || g.mate) this.mateGhost = row('.mate', !q ? g.mate : q.mate ? null : g.boss, this.mateGhost);
    }
  }
}
