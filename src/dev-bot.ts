// Dev only: a bot that fights, for balance. __ug.agg('first', 'good', 4, 6)
import type { Game } from './game/game';
import type { Input } from './core/input';
import { fogs, type Kind, PHONES, TURN } from './world/level';
export function bot(g: () => Game, input: Input) {
  const sim = (s: number): void => { for (let t = 0; t < s; t += 1 / 60) { input.poll(1 / 60); g().frame(1 / 60); input.flush(); } };
  const arena = (k: Kind, mode: 'mash' | 'good' | 'shoot' | 'idle', secs = 150, lv = 1) => {
    const G = g(), p = G.player; const pt = lv - 1, stage = ({ sketch: 0, proof: 1, rule: 3, bleed: 4, slate: 6, sitter: 5, tween: 5, eight: 3, phone: 6, king: 7, maestro: 6, poser: 7, dragon: 8, editor: 8, p2: 7, postmaster: 8, thaw: 9, goldfish: 9, punch: 9, dad: 10, teacher: 9, weather: 10, hands: 10, lamp: 8, first: 8, doubt: 9 } as Record<string, number>)[k] ?? 4; Object.assign(G.save, { items: [], ink: 0, downed: [], stain: null, shards: Math.min(8, stage), flasks: Math.min(6, Math.ceil(stage * 0.7)), cells: Math.min(8, stage), stats: { line: 1 + Math.round(pt * 0.27), weight: 1 + Math.round(pt * 0.12), edge: 1 + Math.round(pt * 0.28), charge: 1 + Math.round(pt * 0.1), press: 1 + Math.round(pt * 0.08), stock: 1 + Math.round(pt * 0.1), flourish: 1, pigment: 1 + Math.round(pt * 0.05) }, temper: { edge: Math.min(4, Math.floor(stage / 2)) } }); G.reset(true); const e = G.enemies.find((q) => q.s.k === k)!; for (const o of G.enemies) if (o !== e) o.dispose(); G.enemies = [e]; p.free(); p.refill();
    const f = k === 'doubt' ? TURN : fogs.find((q) => q.k === k); if (f) { p.put(f.to[0] + (e.b.x - f.to[0]) * 0.4, f.to[1], f.to[2] + (e.b.z - f.to[2]) * 0.4, 0); G.inBoss = k; } else { p.put(0, 3, 38, 0); e.b.x = 0; e.b.z = 44; e.b.y = 3; Object.assign(e, { s: { ...e.s, x: 0, y: 3, z: 44 } }); } e.yaw = Math.PI; G.playing = true; e.wake(); input.fake.clear();
    const st = { t: 0, hits: 0, taken: 0, perfect: G.stats.perfect, breaks: 0 }; let last = p.hp, ls = ''; const near = e.b.r + 1.6;
    while (st.t < secs && e.alive && !p.dead) {
      G.lock = e; const d = e.dist(), at = e.state === 'attack' && e.move ? e.move : null, left = at ? at.hit - e.t : 9; input.fake.delete('guard'); input.fakeMove = [0, 0]; if (e.state === 'broken' && ls !== 'broken') st.breaks++; ls = e.state;
      const ring = mode !== 'mash' && G.ringNear(0.9); if (mode !== 'mash' && (G.posing || ((at?.special === 'pose' || at?.special === 'turn') && left < 0.35))) { sim(1 / 60); st.t += 1 / 60; continue; }
      if (mode !== 'mash' && G.ringing && p.state === 'free') { const q = PHONES[G.ringing.i], a = Math.atan2(q[0] - p.b.x, q[1] - p.b.z); G.lock = null; G.camYaw = a; input.fakeMove = [0, 1]; if (at && left < 0.2 && left > 0) input.tap('dodge'); sim(1 / 60); st.t += 1 / 60; if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; continue; }
      if (mode !== 'mash' && (G.globe.due < 0.3 || G.telly.due < 0.17) && p.state === 'free' && p.b.grounded) input.tap('jump');
      if (mode !== 'mash' && at?.special === 'return' && left > 0) { input.fakeMove = [d < 6 ? 0.6 : 0, d < 6 ? -1 : 0]; sim(1 / 60); st.t += 1 / 60; if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; continue; }
      const rf = mode !== 'mash' ? G.coin.refuge() ?? G.pop.refuge ?? G.tank.refuge ?? G.fridge.refuge ?? G.chalk.refuge : null; if (rf && rf.left < 1.9 && p.state === 'free') { const d2 = Math.hypot(rf.x - p.b.x, rf.z - p.b.z); G.lock = null; G.camYaw = Math.atan2(rf.x - p.b.x, rf.z - p.b.z); input.fakeMove = d2 > 0.6 ? [0, 1] : [0, 0]; if (at && left < 0.11 && left > 0 && !at.red) input.fake.add('guard'); sim(1 / 60); st.t += 1 / 60; if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; continue; }
      if (mode !== 'mash' && G.underfoot < 0.16 && p.state === 'free') { input.fakeMove = [1, 0]; input.tap('dodge'); }
      if (mode !== 'mash' && G.pop.stooping && p.state === 'free') { input.fakeMove = [1, 0]; input.tap('dodge'); }
      if (mode !== 'mash' && G.pageNear(1.7) && p.state === 'free') { input.fakeMove = [0, 1]; input.tap('dodge'); }
      if (mode !== 'mash' && G.beamNear && p.state === 'free') { input.fakeMove = [1, 0]; input.tap('dodge'); }
      { const x = mode !== 'mash' && p.state === 'free' ? G.toys.dodgeX(p.b.x) : 0; if (x) { G.camYaw = 0; G.lock = null; input.fakeMove = [-x, 0]; if (at && left < 0.2 && left > 0) input.tap('dodge'); sim(1 / 60); st.t += 1 / 60; if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; continue; } }
      if (mode !== 'mash' && p.state === 'free' && G.edge.hotAt(p.b.x, p.b.z)) { input.fakeMove = [1, 0]; if (p.stam > 25) input.tap('dodge'); sim(1 / 60); st.t += 1 / 60; if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; continue; }
      { const z = mode !== 'mash' && p.state === 'free' ? G.funnies.under : 0; if (z) { G.camYaw = 0; G.lock = null; input.fakeMove = [0, z]; if (at && left < 0.2 && left > 0) input.tap('dodge'); sim(1 / 60); st.t += 1 / 60; if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; continue; } }
      if (mode !== 'mash' && d > near && p.state === 'free' && p.b.grounded && G.funnies.skinNear(1.5)) input.tap('jump');
      if (ring && p.state === 'free') input.fake.add('guard'); else if (p.state === 'free' || p.state === 'attack') {
        if (e.state === 'broken') { if (d > near) input.fakeMove = [0, 1]; else if (e.t > 0.3) input.tap('attack'); }
        else if (mode === 'mash') { if (p.ultra >= 1 && d < 4) input.tap('art'); else if (d > near) input.fakeMove = [0, 1]; else input.tap('attack'); }
        else if (mode !== 'idle') { if (at && left < 0.4 && left > 0 && d < 9) { if (mode === 'shoot' && p.cells > 0 && left > 0.2) input.tap('shoot'); else if (at.red || at.special) { if (left < 0.2) { input.fakeMove = [1, 0]; input.tap('dodge'); } } else if (left < 0.11) input.fake.add('guard'); } else if (at && left <= 0 && left > -0.12 && p.guarding) input.fake.add('guard'); else if (p.hp < p.maxHp * 0.45 && p.flasks && !at) input.tap('heal'); else if (p.ultra >= 1 && d < 4) input.tap('art'); else if (d > near) input.fakeMove = [0, 1]; else if ((!at || left < -0.1 || (at.special === 'turn' && left > 0.8)) && p.stam > 30) input.tap('attack'); }
      }
      if (p.hp < last - 0.5) { st.hits++; st.taken += last - p.hp; } last = p.hp; sim(1 / 60); st.t += 1 / 60;
    }
    st.perfect = G.stats.perfect - st.perfect; input.fakeMove = null; input.fake.clear(); return { win: e.alive ? 0 : 1, ...st, flasks: p.flasks, ehp: Math.max(0, e.hp) };
  };
  return { sim, arena, agg: (k: Kind, m: 'mash' | 'good' | 'shoot' | 'idle', n = 4, lv = 1): string => { const r = Array.from({ length: n }, () => arena(k, m, 150, lv)); return `${k} ${m}: ` + (Object.keys(r[0]) as (keyof (typeof r)[0])[]).map((q) => `${q} ${(r.reduce((s, x) => s + x[q], 0) / n).toFixed(1)}`).join(', '); } };
}
