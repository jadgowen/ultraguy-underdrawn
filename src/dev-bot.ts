// Dev only: a bot that fights, for balance. __ug.agg('first', 'good', 4, 6)
import type { Game } from './game/game';
import type { Input } from './core/input';
import type { Kind } from './world/layout';
export function bot(g: () => Game, input: Input) {
  const sim = (s: number): void => { for (let t = 0; t < s; t += 1 / 60) { input.poll(1 / 60); g().frame(1 / 60); input.flush(); } };
  const arena = (k: Kind, mode: 'mash' | 'good' | 'shoot' | 'idle', secs = 150, lv = 1) => {
    const G = g(), p = G.player; Object.assign(G.save, { items: [], ink: 0, proof: false, first: false, stain: null, stats: { line: lv, weight: lv, edge: lv, charge: lv } }); G.reset(true); const e = G.enemies.find((q) => q.s.k === k)!; for (const o of G.enemies) if (o !== e) o.dispose(); G.enemies = [e]; p.free(); p.refill();
    if (k === 'first') { p.put(0, 9, 110, 0); G.inBoss = true; } else { p.put(0, 3, 38, 0); e.b.x = 0; e.b.z = 44; e.b.y = 3; Object.assign(e, { s: { ...e.s, x: 0, y: 3, z: 44 } }); } e.yaw = Math.PI; G.playing = true; e.wake(); input.fake.clear();
    const st = { t: 0, hits: 0, taken: 0, perfect: G.stats.perfect, breaks: 0 }; let last = p.hp, ls = ''; const near = e.b.r + 1.6;
    while (st.t < secs && e.alive && !p.dead) {
      G.lock = e; const d = e.dist(), at = e.state === 'attack' && e.move ? e.move : null, left = at ? at.hit - e.t : 9; input.fake.delete('guard'); input.fakeMove = [0, 0]; if (e.state === 'broken' && ls !== 'broken') st.breaks++; ls = e.state;
      if (p.state === 'free' || p.state === 'attack') {
        if (e.state === 'broken') { if (d > near) input.fakeMove = [0, 1]; else if (e.t > 0.3) input.tap('attack'); }
        else if (mode === 'mash') { if (d > near) input.fakeMove = [0, 1]; else input.tap('attack'); }
        else if (mode !== 'idle') { if (at && left < 0.4 && left > 0 && d < 9) { if (mode === 'shoot' && p.cells > 0 && left > 0.2) input.tap('shoot'); else if (at.red || at.special) { if (left < 0.2) { input.fakeMove = [1, 0]; input.tap('dodge'); } } else if (left < 0.11) input.fake.add('guard'); } else if (at && left <= 0 && left > -0.12 && p.guarding) input.fake.add('guard'); else if (p.hp < p.maxHp * 0.45 && p.flasks && !at) input.tap('heal'); else if (d > near) input.fakeMove = [0, 1]; else if ((!at || left < -0.1) && p.stam > 30) input.tap('attack'); }
      }
      if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; sim(1 / 60); st.t += 1 / 60;
    }
    st.perfect = G.stats.perfect - st.perfect; input.fakeMove = null; input.fake.clear(); return { win: e.alive ? 0 : 1, ...st, flasks: p.flasks, ehp: Math.max(0, e.hp) };
  };
  return { sim, arena, agg: (k: Kind, m: 'mash' | 'good' | 'shoot' | 'idle', n = 4, lv = 1): string => { const r = Array.from({ length: n }, () => arena(k, m, 150, lv)); return `${k} ${m}: ` + (Object.keys(r[0]) as (keyof (typeof r)[0])[]).map((q) => `${q} ${(r.reduce((s, x) => s + x[q], 0) / n).toFixed(1)}`).join(', '); } };
}
