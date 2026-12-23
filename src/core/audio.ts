// Sound: the UltraGuy games' own effects and music, with steel, wind and pencil made up here as they're needed.
const FILES = ['hit', 'hurt', 'die', 'enemyDie', 'door', 'pickup', 'checkpoint', 'crumble', 'deflect', 'chargeShot', 'weakHit', 'whoosh', 'select', 'land', 'splash', 'explode', 'pip_chirp', 'pip_trill', 'glitch', 'crush', 'titanCrush', 'bodyFall', 'quake', 'powerUp', 'zap', 'punchBlock'] as const;
export type Sfx = (typeof FILES)[number];
export class Audio {
  private ctx: AudioContext | null = null; private sfx!: GainNode; private mus!: GainNode; private amb!: GainNode; private readonly buf = new Map<string, AudioBuffer>(); private noise!: AudioBuffer;
  private cur: { name: string; src: AudioBufferSourceNode; g: GainNode } | null = null; private want = ''; private wind!: BiquadFilterNode;
  vSfx = 0.8; vMus = 0.7;
  start(): void {
    if (this.ctx) { void this.ctx.resume(); return; } const c = (this.ctx = new AudioContext()); const lim = c.createDynamicsCompressor(); lim.connect(c.destination); const mk = () => { const g = c.createGain(); g.connect(lim); return g; }; this.sfx = mk(); this.mus = mk(); this.amb = mk(); this.levels();
    this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const f of FILES) void this.load(f); void this.load('boss1'); void this.load('boss2'); for (const f of ['boss3', 'boss4', 'boss5', 'boss6', 'boss7', 'boss8']) void this.load(f); void this.load('memories');
    // the wind under the page, and a very low note
    const n = c.createBufferSource(); n.buffer = this.noise; n.loop = true; this.wind = c.createBiquadFilter(); this.wind.type = 'bandpass'; this.wind.frequency.value = 260; this.wind.Q.value = 1.4; const g = c.createGain(); g.gain.value = 0.16; n.connect(this.wind).connect(g).connect(this.amb); n.start(); const l = c.createOscillator(); l.frequency.value = 0.07; const lg = c.createGain(); lg.gain.value = 130; l.connect(lg).connect(this.wind.frequency); l.start();
    for (const [f, v] of [[41, 0.1], [61.6, 0.045], [82.9, 0.03]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const q = c.createGain(); q.gain.value = v; const w = c.createOscillator(); w.frequency.value = 0.03 + f / 2000; const wg = c.createGain(); wg.gain.value = v * 0.6; w.connect(wg).connect(q.gain); w.start(); o.connect(q).connect(this.amb); o.start(); }
  }
  levels(): void { if (!this.ctx) return; this.sfx.gain.value = this.vSfx * 0.8; this.mus.gain.value = this.vMus * 0.5; this.amb.gain.value = this.vSfx * 0.7; }
  private async load(n: string): Promise<void> { try { const r = await fetch(`./audio/${n}.mp3`); if (!r.ok) return; this.buf.set(n, await this.ctx!.decodeAudioData(await r.arrayBuffer())); if (this.want === n) { this.want = ''; this.music(n); } } catch { /* silent */ } }
  play(n: Sfx, v = 1, rate = 1): void { const b = this.buf.get(n), c = this.ctx; if (!b || !c) return; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (0.95 + Math.random() * 0.1); const g = c.createGain(); g.gain.value = v; s.connect(g).connect(this.sfx); s.start(); }
  private hiss(f0: number, f1: number, dur: number, v: number, q = 1.2): void { const c = this.ctx; if (!c) return; const t = c.currentTime, s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(this.sfx); s.start(t, Math.random() * 2, dur + 0.05); }
  swish(p = 1): void { this.hiss(900 * p, 2600 * p, 0.2, 0.5); }
  step(v = 1): void { this.hiss(700, 240, 0.07, 0.16 * v, 0.8); }
  scratch(): void { for (let i = 0; i < 3; i++) setTimeout(() => this.hiss(3200, 2300, 0.09, 0.3, 3), i * 85); }
  /** Steel on steel: a handful of partials that don't agree. */
  clang(v = 1, p = 1): void { const c = this.ctx; if (!c) return; const t = c.currentTime; for (const [f, a, d] of [[1240, 0.3, 0.9], [1873, 0.22, 0.7], [2790, 0.2, 0.5], [3631, 0.14, 0.35], [5170, 0.1, 0.22]]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f * p * (0.99 + Math.random() * 0.02); const g = c.createGain(); g.gain.setValueAtTime(a * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.sfx); o.start(t); o.stop(t + d); } this.hiss(5000, 1800, 0.09, 0.8 * v, 0.7); }
  thud(v = 1): void { const c = this.ctx; if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.22); g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); o.connect(g).connect(this.sfx); o.start(t); o.stop(t + 0.34); }
  /** A deep struck bell, for what's written across the screen. */
  toll(p = 1): void { const c = this.ctx; if (!c) return; const t = c.currentTime; for (const [f, a, d] of [[55, 0.5, 5], [110.4, 0.35, 4.4], [131, 0.2, 3.6], [165.9, 0.14, 3], [220.9, 0.1, 2.2], [331, 0.05, 1.4]]) { const o = c.createOscillator(); o.frequency.value = f * p; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.sfx); o.start(t); o.stop(t + d); } }
  music(n: string, fade = 1.2): void {
    const c = this.ctx; if (!c) { this.want = n; return; } if (this.want === n) return; this.want = n; const t = c.currentTime;
    if (this.cur) { const { g, src } = this.cur; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); src.stop(t + fade + 0.05); this.cur = null; }
    const b = this.buf.get(n); if (!n || !b) return; const src = c.createBufferSource(); src.buffer = b; src.loop = true; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(n === 'memories' ? 0.55 : 1, t + fade * 0.6); src.connect(g).connect(this.mus); src.start(); this.cur = { name: n, src, g };
  }
}
