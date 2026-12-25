// Sound: the UltraGuy games' own effects and music, with steel, wind and pencil made up here as they're needed.
const FILES = ['hit', 'hurt', 'die', 'enemyDie', 'door', 'pickup', 'checkpoint', 'crumble', 'deflect', 'chargeShot', 'weakHit', 'whoosh', 'select', 'land', 'splash', 'explode', 'pip_chirp', 'pip_trill', 'glitch', 'crush', 'titanCrush', 'bodyFall', 'quake', 'powerUp', 'zap', 'punchBlock'] as const;
export type Sfx = (typeof FILES)[number];
/** How each place sounds: how big it is (seconds of echo, and how much), the wind in it, and what goes on just out of sight. */
type Bit = 'pencil' | 'page' | 'drip' | 'creak' | 'clank' | 'pump' | 'tick' | 'far' | 'spark' | 'sigh' | 'rub' | 'gull' | 'box';
export const BEDS: Record<string, { len: number; wet: number; wind: number; low: number; hum?: number; bits: [Bit, number, number][] }> = {
  tank: { len: 2.6, wet: 0.5, wind: 0.02, low: 1, hum: 0.05, bits: [['pump', 1.4, 0.1], ['box', 9, 0.05], ['creak', 14, 0.05]] }, funnies: { len: 0.7, wet: 0.14, wind: 0.02, low: 0.4, bits: [['page', 4, 0.1], ['tick', 1.2, 0.03], ['box', 10, 0.05]] }, chalk: { len: 1.5, wet: 0.24, wind: 0.02, low: 0.5, bits: [['pencil', 3.4, 0.1], ['tick', 1, 0.05], ['creak', 12, 0.06], ['far', 21, 0.05]] }, telly: { len: 0.8, wet: 0.12, wind: 0.01, low: 0.6, hum: 0.08, bits: [['spark', 5, 0.05], ['clank', 15, 0.04], ['far', 17, 0.05]] }, paste: { len: 0.7, wet: 0.12, wind: 0.01, low: 0.4, hum: 0.07, bits: [['page', 3.4, 0.09], ['clank', 13, 0.04], ['tick', 1, 0.03]] }, mantel: { len: 1.3, wet: 0.2, wind: 0.05, low: 0.9, bits: [['tick', 1, 0.08], ['spark', 3.2, 0.05], ['creak', 11, 0.05], ['sigh', 23, 0.04]] }, games: { len: 0.8, wet: 0.13, wind: 0.05, low: 0.5, bits: [['box', 2.6, 0.08], ['tick', 1.1, 0.03], ['page', 7, 0.07], ['far', 19, 0.05]] }, radio: { len: 1.4, wet: 0.24, wind: 0.01, low: 0.9, hum: 0.11, bits: [['spark', 2.8, 0.06], ['sigh', 9, 0.06], ['tick', 1, 0.04], ['far', 13, 0.07]] }, parade: { len: 1.8, wet: 0.24, wind: 0.16, low: 0.8, bits: [['far', 5, 0.08], ['clank', 9, 0.04], ['sigh', 8, 0.07], ['creak', 13, 0.05]] }, office: { len: 0.9, wet: 0.15, wind: 0.02, low: 0.4, hum: 0.1, bits: [['tick', 1, 0.05], ['clank', 2.6, 0.03], ['page', 6, 0.07], ['far', 17, 0.05]] }, lights: { len: 1.1, wet: 0.16, wind: 0.05, low: 0.8, bits: [['creak', 7, 0.07], ['tick', 1.1, 0.03], ['box', 13, 0.05], ['sigh', 19, 0.05]] }, fridge: { len: 1, wet: 0.16, wind: 0.05, low: 0.5, hum: 0.09, bits: [['box', 8, 0.06], ['page', 7, 0.07], ['clank', 19, 0.03]] },
  arcade: { len: 0.9, wet: 0.2, wind: 0.01, low: 0.7, hum: 0.05, bits: [['tick', 0.5, 0.03], ['box', 11, 0.05], ['clank', 17, 0.03]] }, post: { len: 2.2, wet: 0.26, wind: 0.08, low: 0.7, bits: [['page', 2.4, 0.13], ['pump', 5, 0.08], ['creak', 13, 0.07], ['tick', 1, 0.03]] }, globe: { len: 1.8, wet: 0.24, wind: 0.24, low: 0.3, bits: [['box', 9, 0.06], ['sigh', 17, 0.05]] },
  hub: { len: 2.4, wet: 0.22, wind: 0.2, low: 1, bits: [['pencil', 13, 0.1], ['creak', 21, 0.05], ['page', 9, 0.07]] }, bindery: { len: 1.5, wet: 0.2, wind: 0.05, low: 0.8, bits: [['page', 5, 0.14], ['creak', 9, 0.1], ['pencil', 26, 0.06]] },
  wash: { len: 3.4, wet: 0.36, wind: 0.09, low: 0.9, bits: [['drip', 1.1, 0.16], ['drip', 2.7, 0.1], ['sigh', 23, 0.06]] }, mill: { len: 2.1, wet: 0.26, wind: 0.07, low: 1.3, hum: 0.02, bits: [['pump', 1.7, 0.2], ['clank', 6, 0.05], ['rub', 5, 0.12]] },
  gallery: { len: 2.9, wet: 0.34, wind: 0.03, low: 0.5, bits: [['tick', 1, 0.05], ['creak', 13, 0.08]] }, picture: { len: 0.6, wet: 0.05, wind: 0.3, low: 0.1, bits: [['gull', 8, 0.05]] },
  hours: { len: 3.2, wet: 0.3, wind: 0.035, low: 1.1, bits: [['tick', 1, 0.09], ['creak', 17, 0.09], ['sigh', 19, 0.07]] }, flip: { len: 0.7, wet: 0.1, wind: 0.09, low: 0.2, bits: [['page', 1.6, 0.16], ['pencil', 9, 0.1]] },
  wires: { len: 2, wet: 0.24, wind: 0.04, low: 0.7, hum: 0.05, bits: [['far', 15, 0.05], ['spark', 4, 0.09], ['sigh', 21, 0.06]] }, eight: { len: 2.6, wet: 0.32, wind: 0.05, low: 1.2, bits: [['rub', 3.4, 0.2], ['sigh', 9, 0.1]] },
  popup: { len: 1.3, wet: 0.2, wind: 0.05, low: 0.35, bits: [['box', 12, 0.075], ['page', 4.5, 0.13], ['creak', 14, 0.05]] },
  toys: { len: 0.7, wet: 0.12, wind: 0.02, low: 0.3, bits: [['creak', 9, 0.09], ['box', 15, 0.07], ['tick', 1, 0.03]] }, cuts: { len: 1.5, wet: 0.24, wind: 0.02, low: 0.8, hum: 0.05, bits: [['tick', 0.5, 0.035], ['page', 7, 0.08], ['creak', 13, 0.06]] },
  score: { len: 2.7, wet: 0.38, wind: 0.02, low: 0.45, bits: [['page', 9, 0.08], ['creak', 11, 0.07], ['pencil', 14, 0.06]] }, edge: { len: 0.8, wet: 0.08, wind: 0.34, low: 0.3, bits: [['gull', 7, 0.05], ['page', 6, 0.1], ['creak', 8, 0.08]] },
  margin: { len: 0.9, wet: 0.12, wind: 0.1, low: 0.4, bits: [['pencil', 3.5, 0.13], ['tick', 1, 0.04], ['page', 11, 0.09]] }, verso: { len: 4.2, wet: 0.45, wind: 0.11, low: 0.5, bits: [['pencil', 17, 0.09], ['sigh', 11, 0.09]] },
};
/** What's underfoot. */
export type Floor = 'stone' | 'wood' | 'paper' | 'soft' | 'wet' | 'grit' | 'snow' | 'hard';
/** So that each of them's about as loud as the next: over the wind, and under everything else. */
const LOUD: Record<Floor, number> = { stone: 1.12, wood: 0.66, paper: 1.6, soft: 1.35, wet: 1.75, grit: 1.7, snow: 2.3, hard: 1.1 };
/** What he finished them with, as far as an ear's concerned. */
export type Make = 'blade' | 'blunt' | 'wet';
export class Audio {
  /** The music and the weather go through this, so they can be got out of the way. */ private under!: GainNode; private hall!: AudioNode; private crush!: WaveShaperNode;
  private ctx: AudioContext | null = null; private sfx!: GainNode; private mus!: GainNode; private amb!: GainNode; private readonly buf = new Map<string, AudioBuffer>(); private noise!: AudioBuffer;
  private cur: { name: string; src: AudioBufferSourceNode; g: GainNode } | null = null; private want = ''; private wind!: BiquadFilterNode;
  vSfx = 0.8; vMus = 0.7;
  private dull!: BiquadFilterNode; private room!: ConvolverNode; private wet!: GainNode; private windG!: GainNode; private lowG!: GainNode; private humG!: GainNode; private place = ''; private readonly due: number[] = []; private side = 0; private away = 1; private beat = 0; private tock = false; private heard = 20000;
  start(): void {
    if (this.ctx) { void this.ctx.resume(); return; } const c = (this.ctx = new AudioContext()); const lim = c.createDynamicsCompressor(); lim.connect(c.destination); this.dull = c.createBiquadFilter(); this.dull.type = 'lowpass'; this.dull.frequency.value = 20000; this.dull.Q.value = 0.4; this.dull.connect(lim); this.room = c.createConvolver(); this.wet = c.createGain(); this.wet.gain.value = 0.2; this.room.connect(this.wet).connect(this.dull); const mk = (to: AudioNode = this.dull) => { const g = c.createGain(); g.connect(to); return g; }; this.sfx = mk(); this.under = mk(); this.mus = mk(this.under); this.amb = mk(this.under); this.sfx.connect(this.room); this.cathedral(c); this.levels();
    this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const f of FILES) void this.load(f); void this.load('boss1'); void this.load('boss2'); for (const f of ['boss3', 'boss4', 'boss5', 'boss6', 'boss7', 'boss8']) void this.load(f); void this.load('memories');
    // the wind under the page, and a very low note
    const n = c.createBufferSource(); n.buffer = this.noise; n.loop = true; this.wind = c.createBiquadFilter(); this.wind.type = 'bandpass'; this.wind.frequency.value = 260; this.wind.Q.value = 1.4; const g = (this.windG = c.createGain()); g.gain.value = 0.16; n.connect(this.wind).connect(g).connect(this.amb); n.start(); const l = c.createOscillator(); l.frequency.value = 0.07; const lg = c.createGain(); lg.gain.value = 130; l.connect(lg).connect(this.wind.frequency); l.start();
    this.lowG = c.createGain(); this.lowG.connect(this.amb); this.humG = c.createGain(); this.humG.gain.value = 0; this.humG.connect(this.amb); for (const [f, v] of [[50, 0.6], [100, 1], [200, 0.35], [301, 0.12]]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const q = c.createGain(); q.gain.value = v; o.connect(q).connect(this.humG); o.start(); }
    for (const [f, v] of [[41, 0.1], [61.6, 0.045], [82.9, 0.03]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const q = c.createGain(); q.gain.value = v; const w = c.createOscillator(); w.frequency.value = 0.03 + f / 2000; const wg = c.createGain(); wg.gain.value = v * 0.6; w.connect(wg).connect(q.gain); w.start(); o.connect(q).connect(this.lowG); o.start(); }
    const p = this.place || 'hub'; this.place = ''; this.go(p);
  }
  /** Somewhere else: a different room, and different things going on in it. */
  go(id: string): void {
    if (id === this.place) return; this.place = id; const c = this.ctx, b = BEDS[id] ?? BEDS.hub; if (!c) return; const t = c.currentTime, n = Math.floor(c.sampleRate * b.len), ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * (0.75 - 0.6 * k); d[i] = i < 260 ? 0 : lp * (1 - k) ** 3; } }
    this.room.buffer = ir; for (const [g, v] of [[this.wet.gain, b.wet], [this.windG.gain, b.wind], [this.lowG.gain, b.low], [this.humG.gain, b.hum ?? 0]] as const) g.setTargetAtTime(v, t, 0.9); this.due.length = 0; b.bits.forEach((q, i) => (this.due[i] = t + 1 + Math.random() * q[1]));
  }
  /** Once a frame. low: how near he is to being rubbed out. far: how far away everything sounds, 0 to 1. */
  tend(low: boolean, far: number): void {
    const c = this.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime, f = 20000 * Math.pow(0.035, Math.max(far, low ? 0.32 : 0)); if (Math.abs(f - this.heard) > 60) { this.heard = f; this.dull.frequency.setTargetAtTime(f, t, 0.12); }
    if (low && t > this.beat) { this.beat = t + 0.95; this.knock(58, 0.5); setTimeout(() => this.knock(50, 0.34), 210); }
    const b = BEDS[this.place] ?? BEDS.hub; b.bits.forEach(([k, every, v], i) => { if (t < (this.due[i] ?? 0)) return; const even = k === 'tick' || k === 'pump'; this.due[i] = t + (even ? every : every * (0.35 + Math.random() * 1.3)); this.side = even ? 0.35 : Math.random() * 1.5 - 0.75; this.bit(k, v); this.side = 0; });
  }
  private knock(f: number, v: number): void { const c = this.ctx!; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g).connect(this.sfx); o.start(t); o.stop(t + 0.22); }
  tone(f0: number, f1: number, dur: number, v: number, type: OscillatorType = 'sine', at = 0): void { const c = this.ctx; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.02, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(this.out()); o.start(t); o.stop(t + dur + 0.02); }
  /** How far through it the musical box has got. */ private tune = 0;
  private bit(k: Bit, v: number): void {
    const r = Math.random; switch (k) {
      case 'pencil': { const n = 3 + Math.floor(r() * 5), p = 0.8 + r() * 0.5; for (let i = 0; i < n; i++) this.hiss(2700 * p, (i % 2 ? 3300 : 2100) * p, 0.1 + r() * 0.09, v, 3.5, i * 0.14 + r() * 0.03); break; }
      case 'page': for (let i = 0; i < 3; i++) this.hiss(1500 + r() * 900, 3600, 0.11, v * (1 - i * 0.25), 0.9, i * 0.07); break;
      case 'drip': { const f = 700 + r() * 900; this.tone(f, f * 1.9, 0.07, v); this.tone(f * 1.4, f * 2.4, 0.05, v * 0.35, 'sine', 0.09); break; }
      case 'creak': { const f = 70 + r() * 60; for (let i = 0; i < 9; i++) this.hiss(f * 9, f * 8, 0.035, v * 1.6 * Math.sin(((i + 1) / 10) * Math.PI), 9, i * (0.055 + 0.012 * Math.sin(i))); break; }
      case 'clank': this.clang(v, 0.32 + r() * 0.12); break; case 'pump': this.tone(74, 40, 0.24, v); this.hiss(500, 190, 0.5, v * 0.3, 0.8, 0.26); break;
      case 'tick': this.tock = !this.tock; this.hiss(this.tock ? 2700 : 2100, 1500, 0.025, v, 5); this.tone(this.tock ? 900 : 700, 500, 0.03, v * 0.4, 'triangle'); break;
      case 'far': this.ring(v, 0.9, 0.94); setTimeout(() => this.ring(v * 0.9, 0.9, 0.94), 1500); break; case 'spark': for (let i = 0; i < 4; i++) this.hiss(5200, 3000, 0.02 + r() * 0.03, v, 1, r() * 0.25); break;
      case 'sigh': this.hiss(420, 260, 1.9, v, 5); this.hiss(980, 640, 1.7, v * 0.5, 7, 0.1); break; case 'rub': for (let i = 0; i < 5; i++) this.hiss(i % 2 ? 640 : 900, i % 2 ? 900 : 600, 0.12, v, 1.1, i * 0.13); break;
      case 'box': { const l = [0, 4, 7, 12, 11, 7, 4, 2, 5, 9, 7, 4], n = 4 + Math.floor(r() * 5), at = this.tune; this.tune += n; for (let i = 0; i < n; i++) { const f = 1046 * 2 ** (l[(at + i) % l.length] / 12) * (1 + (r() - 0.5) * 0.006), w = i * 0.29 + (i === n - 1 ? 0.22 : 0); this.tone(f, f * 0.998, 1.1, v, 'sine', w); this.tone(f * 3.01, f * 3, 0.24, v * 0.3, 'sine', w); } break; }
      case 'gull': for (let i = 0; i < 3; i++) this.tone(1500 + r() * 200, 900, 0.22, v, 'triangle', i * 0.29); break;
    }
  }
  /** Until near() is called, everything's heard from there: how far to the right (-1 to 1), and how many metres off. */
  from(side: number, d: number): void { this.side = side * Math.min(1, d / 5) * 0.75; this.away = d < 7 ? 1 : 1 / (1 + (d - 7) / 8); }
  near(): void { this.side = 0; this.away = 1; }
  private out(): AudioNode { if (!this.side && this.away === 1) return this.sfx; const c = this.ctx!, p = c.createStereoPanner(), g = c.createGain(); p.pan.value = this.side; g.gain.value = this.away; g.connect(p).connect(this.sfx); return g; }
  levels(): void { if (!this.ctx) return; this.sfx.gain.value = this.vSfx * 0.8; this.mus.gain.value = this.vMus * 0.5; this.amb.gain.value = this.vSfx * 0.7; }
  private async load(n: string): Promise<void> { try { const r = await fetch(`./audio/${n}.mp3`); if (!r.ok) return; this.buf.set(n, await this.ctx!.decodeAudioData(await r.arrayBuffer())); if (this.want === n) { this.want = ''; this.music(n); } } catch { /* silent */ } }
  play(n: Sfx, v = 1, rate = 1): void { const b = this.buf.get(n), c = this.ctx; if (!b || !c) return; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (0.95 + Math.random() * 0.1); const g = c.createGain(); g.gain.value = v; s.connect(g).connect(this.out()); s.start(); }
  hiss(f0: number, f1: number, dur: number, v: number, q = 1.2, at = 0): void { const c = this.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(this.out()); s.start(t, Math.random() * 2, dur + 0.05); }
  /** One, two, three, four. */
  count(v: number, one: boolean): void { this.hiss(one ? 3100 : 2300, 1500, 0.03, v, 5); this.tone(one ? 1180 : 820, one ? 900 : 640, 0.045, v * 0.7, 'triangle'); if (v > 0.15) this.tone(one ? 98 : 73, one ? 60 : 50, 0.12, v * 1.2); }
  /** A string, so many semitones up from the one in the middle. */
  pluck(v: number, n: number): void { const f = 220 * 2 ** (n / 12); this.tone(f, f, 0.9, v * 0.4, 'triangle'); this.tone(f * 2, f * 2, 0.4, v * 0.16); this.tone(f * 3.01, f * 3, 0.18, v * 0.08); this.hiss(f * 6, f * 3, 0.02, v * 0.3, 2); }
  /** Somebody saying something, on a string, through a hole the size of a sixpence. */
  squawk(v: number, k = 1): void { for (let i = 0; i < 7; i++) { const f = (330 + Math.random() * 260) * k; this.tone(f, f * (0.8 + Math.random() * 0.5), 0.085, v * 0.2, 'square', i * 0.095); this.tone(f * 2.4, f * 2, 0.05, v * 0.08, 'sawtooth', i * 0.095); } this.hiss(1900, 1500, 0.7, v * 0.16, 3); }
  /** Five keys at once, with an elbow. */
  chord(v: number, odd: number): void { for (const n of odd ? [-14, -7, -2, 1, 5] : [-12, -5, 0, 3, 7]) this.pluck(v * 0.6, n); }
  /** The wind, or a fire: so long, and so loud. In, or out. */
  gust(d: number, v: number, inn = false): void { this.hiss(inn ? 380 : 900, inn ? 1500 : 260, d, v, 0.8); this.hiss(inn ? 180 : 420, inn ? 500 : 140, d, v * 0.7, 1.3, 0.04); }
  swish(p = 1): void { this.hiss(900 * p, 2600 * p, 0.2, 0.5); }
  /** Boots, on whatever it is. */
  step(v = 1, on: Floor = 'stone'): void {
    const p = 0.92 + Math.random() * 0.16; switch (on) {
      case 'wood': this.tone(190 * p, 92, 0.09, 0.2 * v); this.hiss(520 * p, 210, 0.06, 0.12 * v, 1); break; case 'paper': this.hiss(1900 * p, 3300, 0.06, 0.09 * v, 0.7); this.hiss(600, 240, 0.06, 0.1 * v, 0.8, 0.02); break;
      case 'soft': this.hiss(330 * p, 150, 0.09, 0.15 * v, 0.7); break; case 'wet': this.hiss(1500 * p, 420, 0.15, 0.17 * v, 0.8); this.tone(420 * p, 900, 0.06, 0.05 * v, 'sine', 0.04); break;
      case 'grit': this.hiss(3000 * p, 1100, 0.05, 0.1 * v, 0.7); this.hiss(2300 * p, 800, 0.07, 0.1 * v, 0.7, 0.05); break; default: this.hiss(700 * p, 240, 0.07, 0.15 * v, 0.8); this.tone(120 * p, 60, 0.05, 0.13 * v); }
  }
  /** His own, going along: the heel, and then the rest of it. Never quite the same twice, and one foot's a bit lower than the other. */
  tread(v: number, on: Floor, left: boolean): void {
    if (!this.ctx) return; const r = Math.random, p = (left ? 0.95 : 1.04) * (0.94 + r() * 0.12), k = v * LOUD[on] * (0.85 + r() * 0.3), at = 0.045 + r() * 0.015, low = (f: number, d: number, g: number, w = 0) => this.tone(f * p, f * 0.55 * p, d, g * k, 'sine', w), sc = (f0: number, f1: number, d: number, g: number, q: number, w = 0) => this.hiss(f0 * p, f1 * p, d, g * k, q, w); this.side = left ? -0.09 : 0.09;
    switch (on) {
      case 'wood': low(165, 0.1, 0.34); low(310, 0.05, 0.1); sc(900, 380, 0.045, 0.3, 1.1); low(210, 0.06, 0.1, at); break;
      case 'paper': low(105, 0.07, 0.2); sc(1700, 2900, 0.07, 0.24, 0.7); sc(2600, 1500, 0.06, 0.13, 0.8, at); break;
      case 'soft': low(88, 0.1, 0.32); sc(420, 190, 0.1, 0.42, 0.7); break;
      case 'wet': low(110, 0.08, 0.2); sc(1300, 480, 0.13, 0.34, 0.8); this.tone(430 * p, 880 * p, 0.06, 0.07 * k, 'sine', at); sc(2600, 1400, 0.08, 0.1, 0.8, at); break;
      case 'grit': low(100, 0.07, 0.2); for (let i = 0; i < 4; i++) sc(2700 - i * 260, 1200, 0.03 + r() * 0.02, 0.2 - i * 0.03, 0.9, i * 0.022 + r() * 0.01); break;
      case 'snow': low(92, 0.09, 0.2); for (let i = 0; i < 5; i++) sc(1150 + r() * 500, 700, 0.04, 0.22 - i * 0.025, 1.8, i * 0.024); break;
      case 'hard': low(150, 0.06, 0.24); sc(2100, 1300, 0.03, 0.24, 1.6); this.tone(1240 * p, 1100 * p, 0.05, 0.025 * k, 'triangle'); sc(1700, 1000, 0.025, 0.1, 1.6, at); break;
      default: low(118, 0.085, 0.34); sc(760, 280, 0.06, 0.36, 0.8); sc(1500, 800, 0.035, 0.12, 0.9, at);
    } this.side = 0;
  }
  scratch(): void { for (let i = 0; i < 3; i++) setTimeout(() => this.hiss(3200, 2300, 0.09, 0.3, 3), i * 85); }
  /** Steel on steel: a handful of partials that don't agree. */
  clang(v = 1, p = 1): void { const c = this.ctx; if (!c) return; const t = c.currentTime, to = this.out(); for (const [f, a, d] of [[1240, 0.3, 0.9], [1873, 0.22, 0.7], [2790, 0.2, 0.5], [3631, 0.14, 0.35], [5170, 0.1, 0.22]]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f * p * (0.99 + Math.random() * 0.02); const g = c.createGain(); g.gain.setValueAtTime(a * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d); } this.hiss(5000, 1800, 0.09, 0.8 * v, 0.7); }
  /** A telephone: two small bells, and a hammer that can't make up its mind. */
  ring(v = 1, dur = 0.5, p = 1): void { const c = this.ctx; if (!c) return; const t = c.currentTime, g = c.createGain(), tr = c.createOscillator(), tg = c.createGain(); tr.type = 'square'; tr.frequency.value = 23; tg.gain.value = 0.42; g.gain.setValueAtTime(0, t); tr.connect(tg).connect(g.gain); const o2 = c.createGain(); o2.gain.setValueAtTime(0.0001, t); o2.gain.exponentialRampToValueAtTime(0.3 * v, t + 0.02); o2.gain.setValueAtTime(0.3 * v, t + dur); o2.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.7); for (const [f, a] of [[1318, 0.5], [1661, 0.45], [2637, 0.2], [3480, 0.14], [4210, 0.07]]) { const o = c.createOscillator(); o.frequency.value = f * p; const q = c.createGain(); q.gain.value = a; o.connect(q); q.connect(g); const st = c.createGain(); st.gain.value = 0.35; q.connect(st); st.connect(o2); o.start(t); o.stop(t + dur + 0.75); } g.connect(o2); o2.connect(this.out()); tr.start(t); tr.stop(t + dur); }
  thud(v = 1): void { const c = this.ctx; if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.22); g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); o.connect(g).connect(this.out()); o.start(t); o.stop(t + 0.34); }
  /** Wherever he is, the end of somebody sounds as if it were somewhere much bigger. And the low part's pushed hard enough to be heard out of a laptop. */
  private cathedral(c: BaseAudioContext): void {
    const n = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * (0.5 - 0.42 * k); d[i] = i < c.sampleRate * 0.022 ? 0 : lp * (1 - k) ** 2.6; } }
    const h = c.createConvolver(), hp = c.createBiquadFilter(); h.buffer = ir; /* no mud */ hp.type = 'highpass'; hp.frequency.value = 130; this.hall = hp; hp.connect(h); const g = c.createGain(); g.gain.value = 0.42; h.connect(g).connect(this.sfx); const s = new Float32Array(513); for (let i = 0; i < 513; i++) s[i] = Math.tanh((i / 256 - 1) * 3.2) * 0.8; this.crush = c.createWaveShaper(); this.crush.curve = s; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; this.crush.connect(lp); lp.connect(this.sfx); lp.connect(this.hall);
  }
  /** Somebody going, one way or another. */
  leave(k: 'rub' | 'run' | 'ball' | 'burn' | 'thin' | 'stroke' | 'bounce' | 'soak', v = 1): void {
    const r = Math.random; switch (k) {
      case 'rub': break; case 'stroke': { const p = 0.9 + r() * 0.2; for (let i = 0; i < 3; i++) this.hiss((i % 2 ? 1000 : 720) * p, (i % 2 ? 700 : 1080) * p, 0.1, 0.34 * v, 1.3, i * 0.065); this.tone(330 * p, 410 * p, 0.09, 0.03, 'triangle', 0.05); break; }
      case 'run': this.hiss(1100, 180, 1.1, 0.34 * v, 0.9); for (let i = 0; i < 7; i++) { const f = 240 + r() * 420; this.tone(f, f * 1.8, 0.07, 0.09 * v, 'sine', 0.2 + i * 0.13 + r() * 0.08); } break;
      case 'ball': for (let i = 0; i < 9; i++) this.hiss(2200 + r() * 2600, 1300 + r() * 1500, 0.03 + r() * 0.05, (0.3 + r() * 0.3) * v, 1.1, i * 0.045 + r() * 0.03); break;
      case 'bounce': this.hiss(1500 + r() * 500, 700, 0.05, 0.35 * v, 0.9); this.tone(210, 120, 0.06, 0.12 * v); break; case 'soak': this.hiss(700, 200, 0.7, 0.2 * v, 0.8); break;
      case 'burn': this.hiss(500, 1700, 1, 0.22 * v, 0.7); for (let i = 0; i < 9; i++) this.hiss(4200, 2400, 0.018, 0.3 * v, 1, 0.08 + i * 0.1 + r() * 0.08); break;
      case 'thin': for (let i = 0; i < 6; i++) this.hiss((i % 2 ? 3300 : 2300), (i % 2 ? 2300 : 3400), 0.12, (0.26 - i * 0.035) * v, 3.4, i * 0.15); this.tone(880, 1320, 0.9, 0.025 * v, 'sine', 0.1); break;
    }
  }
  /** Everything else drops to this, for so long, and then comes back up. */
  hush(to: number, hold: number, back = 0.8): void { const c = this.ctx; if (!c) return; const g = this.under.gain, t = c.currentTime; const now = g.value; g.cancelScheduledValues(t); g.setValueAtTime(now, t); g.setTargetAtTime(to, t, 0.03); g.setTargetAtTime(1, t + hold, back / 3); }
  private low(f0: number, f1: number, drop: number, dur: number, v: number, at = 0): void { const c = this.ctx!, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + drop); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(this.crush); o.start(t); o.stop(t + dur + 0.02); }
  /** Noise with the front still on it: a crack, where hiss() is a breath. */
  private crack(f: number, dur: number, v: number, at = 0, type: BiquadFilterType = 'highpass', to = f): void { const c = this.ctx!, t = c.currentTime + at, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; q.type = type; q.Q.value = 0.7; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(q).connect(g); g.connect(this.sfx); g.connect(this.hall); s.start(t, Math.random() * 2, dur + 0.02); }
  /** He's got them. The room goes quiet, and there's a bit of steel. */
  seize(): void { if (!this.ctx) return; this.hush(0.22, 1.1); this.low(120, 48, 0.09, 0.22, 0.5); this.crack(3400, 0.16, 0.22, 0, 'bandpass', 7600); for (const [f, v] of [[2210, 0.06], [3307, 0.045]]) this.tone(f, f * 1.03, 0.5, v, 'triangle'); }
  /** All the air going out of the room, for this long. It stops dead. */
  draw(d: number): void {
    const c = this.ctx; if (!c) return; const t = c.currentTime, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), og = c.createGain(); s.buffer = this.noise; q.type = 'bandpass'; q.Q.value = 0.9; q.frequency.setValueAtTime(240, t); q.frequency.exponentialRampToValueAtTime(2600, t + d); g.gain.setValueAtTime(0.004, t); g.gain.exponentialRampToValueAtTime(0.5, t + d); g.gain.linearRampToValueAtTime(0, t + d + 0.012); s.connect(q).connect(g).connect(this.sfx); s.start(t, Math.random(), d + 0.03);
    o.frequency.setValueAtTime(58, t); o.frequency.exponentialRampToValueAtTime(116, t + d); og.gain.setValueAtTime(0.004, t); og.gain.exponentialRampToValueAtTime(0.4, t + d); og.gain.linearRampToValueAtTime(0, t + d + 0.012); o.connect(og).connect(this.sfx); o.start(t); o.stop(t + d + 0.03); this.hush(0.12, d + 0.7, 1.4);
  }
  /** One of the small ones on the way there. */
  bite(m: Make, v = 1): void { if (!this.ctx) return; const p = 0.9 + Math.random() * 0.2; this.low(150 * p, 62, 0.07, 0.16, 0.5 * v); if (m === 'wet') this.crack(1900 * p, 0.16, 0.5 * v, 0, 'bandpass', 420); else this.crack((m === 'blade' ? 2600 : 900) * p, m === 'blade' ? 0.07 : 0.05, 0.45 * v, 0, 'bandpass', m === 'blade' ? 5200 : 500); }
  /** The one they'll remember: it goes in, and then it lands. p is how big it is, over or under 1. over: and they aren't getting up. */
  riposte(m: Make, p = 1, over = false): void {
    const c = this.ctx; if (!c) return; const t = c.currentTime; this.crack(m === 'blade' ? 2400 : 1100, 0.05, 1); this.low(210 * p, 70 * p, 0.05, 0.12, 0.7);
    /* and, just after */ const at = 0.062; this.low(150 * p, 36 * p, 0.3, over ? 1.5 : 1.05, 1.5, at); this.low(74 * p, 41 * p, 0.5, 0.8, 0.6, at); this.crack(m === 'wet' ? 2200 : 3800, 0.26, 1, at, 'lowpass', 260);
    /* what it rings like: two of each, not quite together */ const ring = { blade: [[587, 0.24, 1.6], [881, 0.2, 1.4], [1571, 0.16, 1.1], [2637, 0.1, 0.8]], blunt: [[98, 0.3, 1.6], [147, 0.2, 1.3], [233, 0.24, 1], [415, 0.15, 0.7]], wet: [[110, 0.22, 1.5], [165, 0.16, 1.2], [311, 0.18, 0.9]] }[m];
    for (const [f, a, d] of ring) for (const k of [0.997, 1.004]) { const o = c.createOscillator(), g = c.createGain(); o.type = m === 'blade' ? 'triangle' : 'sine'; o.frequency.value = f * p * k; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(a, t + at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(g); g.connect(this.sfx); g.connect(this.hall); o.start(t + at); o.stop(t + at + d); }
    /* and the ink, coming down */ for (let i = 0; i < (m === 'wet' ? 11 : 7); i++) this.crack(900 + Math.random() * 1700, 0.05 + Math.random() * 0.07, (m === 'wet' ? 0.3 : 0.2) * (1 - i * 0.07), 0.12 + i * 0.045 + Math.random() * 0.03, 'bandpass', 320);
    if (over) { this.low(56, 27, 1.1, 1.9, 0.7, 0.16); for (const [f, a] of [[73.4, 0.2], [110, 0.14], [155.6, 0.09]]) this.tone(f, f * 0.985, 2.6, a, 'sine', 0.2); } this.hush(0.1, over ? 0.9 : 0.45, over ? 2 : 1.2);
  }
  /** A deep struck bell, for what's written across the screen. */
  toll(p = 1): void { const c = this.ctx; if (!c) return; const t = c.currentTime; for (const [f, a, d] of [[55, 0.5, 5], [110.4, 0.35, 4.4], [131, 0.2, 3.6], [165.9, 0.14, 3], [220.9, 0.1, 2.2], [331, 0.05, 1.4]]) { const o = c.createOscillator(); o.frequency.value = f * p; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.sfx); o.start(t); o.stop(t + d); } }
  music(n: string, fade = 1.2): void {
    const c = this.ctx; if (!c) { this.want = n; return; } if (this.want === n) return; this.want = n; const t = c.currentTime;
    if (this.cur) { const { g, src } = this.cur; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); src.stop(t + fade + 0.05); this.cur = null; }
    const b = this.buf.get(n); if (!n || !b) return; const src = c.createBufferSource(); src.buffer = b; src.loop = true; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(n === 'memories' ? 0.55 : 1, t + fade * 0.6); src.connect(g).connect(this.mus); src.start(); this.cur = { name: n, src, g };
  }
}
