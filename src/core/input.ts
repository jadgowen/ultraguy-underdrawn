// Keyboard, mouse and pad, read as the same set of actions. The pad's laid out the way these games always are.
import { held, kindOf } from './pads';
export type Act = 'attack' | 'heavy' | 'dodge' | 'guard' | 'shoot' | 'heal' | 'use' | 'lock' | 'pause' | 'sprint' | 'up' | 'down' | 'ok' | 'back' | 'left' | 'right' | 'swap' | 'art' | 'item' | 'next' | 'bag' | 'jump' | 'way' | 'map';
const KEYS: Record<string, Act[]> = { Space: ['dodge'], ShiftLeft: ['sprint'], ShiftRight: ['sprint'], KeyF: ['shoot'], KeyR: ['heal'], KeyE: ['use', 'ok'], KeyQ: ['lock'], Tab: ['lock'], Escape: ['pause', 'back'], ArrowUp: ['up'], ArrowDown: ['down'], ArrowLeft: ['left'], ArrowRight: ['right'], KeyW: ['up'], KeyS: ['down'], KeyA: ['left'], KeyD: ['right'], Enter: ['ok'], KeyJ: ['attack'], KeyK: ['heavy'], KeyL: ['guard'], KeyG: ['art'], KeyV: ['art'], KeyX: ['swap'], KeyC: ['jump'], AltLeft: ['jump'], KeyT: ['item'], KeyZ: ['next'], KeyI: ['bag'], KeyB: ['bag'], KeyN: ['way'], KeyH: ['way'], KeyM: ['map'] };
const PAD: [number, Act[]][] = [[0, ['use', 'ok', 'jump']], [1, ['dodge', 'sprint', 'back']], [2, ['heal']], [3, ['art']], [4, ['guard']], [5, ['attack']], [6, ['shoot']], [7, ['heavy']], [11, ['lock']], [10, ['map']], [9, ['pause']], [8, ['bag']], [12, ['up', 'item']], [13, ['down', 'way']], [14, ['left', 'next']], [15, ['right', 'swap']]];

/** When, in seconds; the big slow motor, and the small quick one, 0 to 1; and how many milliseconds. */
export type Buzz = readonly [number, number, number, number];
export class Input {
  moveX = 0; moveY = 0; lookX = 0; lookY = 0; flick = 0;
  get pad(): boolean { return held.on; } set pad(on: boolean) { held.on = on; }
  private readonly down = new Set<Act>(); private readonly hit = new Set<Act>(); private readonly since = new Map<Act, number>();
  private readonly codes = new Set<string>(); private mx = 0; private my = 0; private flicked = false; private readonly padDown = new Set<number>(); private readonly kb = new Map<Act, number>(); private time = 0;
  private wheelT = 0; sens = 1; locked = false; onPointer: (locked: boolean) => void = () => {};
  /** For tests: fakes held actions. */
  readonly fake = new Set<Act>(); fakeMove: [number, number] | null = null;
  constructor(private readonly el: HTMLElement) {
    addEventListener('keydown', (e) => { if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'AltLeft'].includes(e.code)) e.preventDefault(); if (e.repeat) return; this.pad = false; this.codes.add(e.code); for (const a of KEYS[e.code] ?? []) this.press(a); });
    addEventListener('keyup', (e) => { if (!this.codes.delete(e.code)) return; for (const a of KEYS[e.code] ?? []) this.release(a); });
    el.addEventListener('mousedown', (e) => { if (!this.locked) return; this.pad = false; const a = this.btn(e.button); if (a) this.press(a); });
    addEventListener('mouseup', (e) => { const a = this.btn(e.button); if (a && (this.kb.get(a) ?? 0) > 0) this.release(a); });
    addEventListener('mousemove', (e) => { if (this.locked) { this.mx += e.movementX; this.my += e.movementY; } });
    addEventListener('wheel', (e) => { const n = performance.now(); if (this.locked && Math.abs(e.deltaY) > 8 && n - this.wheelT > 380) { this.wheelT = n; this.tap('swap'); } }, { passive: true });
    addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('blur', () => { this.codes.clear(); this.down.clear(); this.kb.clear(); });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === el; this.onPointer(this.locked); });
  }
  private btn(b: number): Act | null { return b === 0 ? 'attack' : b === 2 ? 'guard' : b === 1 ? 'lock' : b === 3 ? 'shoot' : b === 4 ? 'jump' : null; }
  private press(a: Act): void { this.kb.set(a, (this.kb.get(a) ?? 0) + 1); if (!this.down.has(a)) { this.hit.add(a); this.since.set(a, this.time); } this.down.add(a); }
  private release(a: Act): void { const n = Math.max(0, (this.kb.get(a) ?? 0) - 1); this.kb.set(a, n); if (!n) this.down.delete(a); }
  lock(): void { try { const p = this.el.requestPointerLock() as unknown as Promise<void> | undefined; p?.catch?.(() => {}); } catch { /* some browsers won't; the arrow keys still turn the camera */ } }
  unlock(): void { if (document.pointerLockElement) document.exitPointerLock(); }
  held(a: Act): boolean { return this.down.has(a) || this.fake.has(a); }
  pressed(a: Act): boolean { return this.hit.has(a); }
  heldFor(a: Act): number { return this.held(a) ? this.time - (this.since.get(a) ?? this.time) : 0; }
  tap(a: Act): void { this.hit.add(a); }
/** How hard it shakes: 0 for not at all. */ buzz = 1; private named = ''; private readonly felt: { at: number; b: Buzz }[] = []; private till = 0; private loud = 0;
  /** One knock. It won't talk over a bigger one that's still going. */
  rumble(s: number, ms: number): void { if (this.felt.length || (this.time < this.till && s < this.loud)) return; this.shake(s, s * 0.7, ms); }
  /** A run of them, felt one after another: he's finishing somebody. Whatever was going stops for it. */
  feel(l: readonly Buzz[]): void { this.felt.length = 0; for (const b of l) this.felt.push({ at: this.time + b[0], b }); this.felt.sort((a, b) => a.at - b.at); this.throb(); }
  private throb(): void { while (this.felt.length && this.time >= this.felt[0].at) { const [, s, w, ms] = this.felt.shift()!.b; this.shake(s, w, ms); } }
  private shake(s: number, w: number, ms: number): void {
    if (!this.pad || !this.buzz) return; this.till = this.time + ms / 1000; this.loud = Math.max(s, w); const k = (v: number): number => Math.min(1, v * this.buzz), p = this.mine() as unknown as { vibrationActuator?: { playEffect?(t: string, o: object): Promise<unknown> } } | undefined;
    try { void p?.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: k(s), weakMagnitude: k(w) })?.catch(() => {}); } catch { /* not every pad can */ }
  }
  private mine(): Gamepad | undefined { return [...(navigator.getGamepads?.() ?? [])].find((g): g is Gamepad => !!g?.connected && g.mapping === 'standard'); }
  /** Once a frame, before anything reads it. */
  poll(dt: number): void {
    this.time += dt; this.throb(); const k = (c: string) => (this.codes.has(c) ? 1 : 0);
    let x = k('KeyD') - k('KeyA'), y = k('KeyW') - k('KeyS'); this.lookX = this.mx * 0.0023 * this.sens + (k('ArrowRight') - k('ArrowLeft')) * dt * 2.4; this.lookY = this.my * 0.0021 * this.sens + (k('ArrowDown') - k('ArrowUp')) * dt * 1.6; this.flick = 0;
    if (Math.abs(this.mx) > 60) this.flick = Math.sign(this.mx); this.mx = this.my = 0;
    const p = this.mine();
    held.seen = !!p; if (p) {
      if (p.id !== this.named) { this.named = p.id; held.found = kindOf(p.id); }
      const dz = (v: number) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84); const [a, b, c, d] = p.axes.map(dz); if (a || b || c || d) this.pad = true;
      if (a || b) { x = a; y = -b; } this.lookX += c * Math.abs(c) * dt * 3.4 * this.sens; this.lookY += d * Math.abs(d) * dt * 2.3 * this.sens; if (Math.abs(c) > 0.6) { if (!this.flicked) this.flick = Math.sign(c); this.flicked = true; } else this.flicked = false;
      for (const [i, as] of PAD) { const on = p.buttons[i]?.value > 0.35, was = this.padDown.has(i); if (on && !was) { this.pad = true; this.padDown.add(i); as.forEach((q) => this.press(q)); } else if (!on && was) { this.padDown.delete(i); as.forEach((q) => this.release(q)); } }
    }
    if (this.fakeMove) [x, y] = this.fakeMove; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.moveX = x; this.moveY = y;
  }
  /** Once a frame, after everything has. */
  flush(): void { this.hit.clear(); }
}
