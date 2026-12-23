import '@fontsource/im-fell-english/latin.css'; import '@fontsource/im-fell-english/latin-italic.css'; import '@fontsource/im-fell-english-sc/latin.css'; import './style.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Audio } from './core/audio';
import { Input } from './core/input';
import { Game } from './game/game';
import { levelCost } from './game/moves';
import type { Stats } from './game/player';
import { freshSave, nextCycle, readSave, writeSave } from './game/save';
import { Post } from './render/post';
import { bakeHero } from './rig/humanoid';
import { TRINKETS, WARES } from './game/trinkets';
import { dogSays } from './game/words';
import { Hud } from './ui/hud';
import { lamps } from './world/level';
import { Menu, type Row } from './ui/menu';

const canvas = document.getElementById('view') as HTMLCanvasElement;
const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; // post does its own
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, 0.1, 400); const post = new Post(r, scene, cam), hud = new Hud(), menu = new Menu(), input = new Input(canvas), audio = new Audio();
const OPT = 'ultraguy-underdrawn.settings'; const opt = { look: 5, sfx: 8, music: 7, shake: 1, flash: 1, detail: 2 }; try { Object.assign(opt, JSON.parse(localStorage.getItem(OPT) ?? '{}')); } catch { /* defaults */ }
let auto = 1; const size = (): void => { const w = innerWidth, h = innerHeight, k = Math.min(devicePixelRatio, [1, 1.35, 1.75][opt.detail]) * auto; r.setPixelRatio(1); r.setSize(Math.round(w * k), Math.round(h * k), false); post.size(Math.round(w * k), Math.round(h * k)); cam.aspect = w / h; cam.updateProjectionMatrix(); };
const apply = (): void => { input.sens = opt.look / 5; audio.vSfx = opt.sfx / 10; audio.vMus = opt.music / 10; audio.levels(); hud.opts.shake = opt.shake; hud.opts.flash = opt.flash; size(); try { localStorage.setItem(OPT, JSON.stringify(opt)); } catch { /* fine */ } }; addEventListener('resize', size);

let g: Game; let title = true, paused = false, titleT = 0; menu.onMove = () => audio.play('select', 0.25);
const play = (): void => { menu.hide(); title = paused = false; g.playing = true; hud.show(true); input.lock(); };
const KEYS = `<div class="keys"><b></b><i>Keys</i><i>Pad</i>${[['Move, look', 'WASD, mouse', 'sticks'], ['Cut; hold for a heavy cut', 'left click (J, K)', 'RB; RT'], ['Guard', 'right click (L)', 'LB'], ['Ultra Gun', 'F', 'LT'], ['Dodge', 'Space', 'B'], ['Run', 'Shift', 'hold B'], ['Drink', 'R', 'X'], ['Let the Ultra meter go', 'G', 'Y'], ['Change weapon', 'X, wheel', 'd-pad right'], ['Lock on', 'Q, middle click', 'R3'], ['Use, read, talk', 'E', 'A']].map(([a, b, c]) => `<b>${a}</b><span>${b}</span><span>${c}</span>`).join('')}</div>`;
const HOW = `<p>Guard at the very last moment and it costs you nothing. Shoot them <i>as they swing</i>, or wear them down, and they drop to their knees: cut to finish it. Hit back quickly and you win back some of what you just lost. <i>Red can't be guarded.</i></p>`;
const controls = (back: () => void): void => menu.show('dim', `<h2>Controls</h2>${KEYS}${HOW}`, [{ t: 'Back', go: back }], back);
const options = (back: () => void, sel = 0): void => { const num = (k: 'look' | 'sfx' | 'music', t: string, n: number): Row => ({ t, r: `◂ ${opt[k]} ▸`, adj: (d) => { opt[k] = Math.max(0, Math.min(10, opt[k] + d)) || (k === 'look' ? 1 : 0); apply(); options(back, n); } }); menu.show('dim', '<h2>Options</h2>', [num('look', 'Look speed', 0), num('sfx', 'Sound', 1), num('music', 'Music', 2), { t: 'Screen shake', r: ['off', 'on'][opt.shake], adj: () => { opt.shake = 1 - opt.shake; apply(); options(back, 3); } }, { t: 'Red flash when hurt', r: ['off', 'on'][opt.flash], adj: () => { opt.flash = 1 - opt.flash; apply(); options(back, 4); } }, { t: 'Detail', r: `◂ ${['low', 'medium', 'high'][opt.detail]} ▸`, adj: (d) => { opt.detail = (opt.detail + d + 3) % 3; auto = 1; apply(); options(back, 5); } }, { t: 'Back', go: back }], back, sel); };
const pause = (): void => { if (title || menu.open || g.player.dead) return; paused = true; g.playing = false; hud.show(false); input.unlock(); menu.show('dim', '<h2>Paused</h2>', [{ t: 'Go on', go: play }, { t: 'Controls', go: () => { controls(() => { menu.hide(); pause(); }); } }, { t: 'Options', go: () => options(() => { menu.hide(); pause(); }) }, { t: 'Back to the title', d: "What you've done is kept. You'll start from the last lamp.", go: () => { g.persist(); menu.black(true); setTimeout(() => { g.reset(true); titleScreen(); }, 900); } }], play); };
input.onPointer = (l) => { if (!l && g?.playing && !input.pad) pause(); }; canvas.addEventListener('click', () => { audio.start(); if (g?.playing && !input.locked) input.lock(); });

const INTRO = ['Nobody draws a hero right the first time.', 'There are tries. There are always tries. They are crossed out, and turned over, and drawn on top of, and nobody speaks of them again.', 'But a page has two sides.', 'UltraGuy went through it on a Tuesday. He was looking for something he had dropped.'];
const begin = (fresh: boolean): void => { audio.start(); const go = (): void => { menu.black(true); menu.hide(); setTimeout(() => { g.reset(true); play(); menu.black(false); if (!g.save.lamp) { g.player.act('wake', 3.4); hud.area('The Landing'); setTimeout(() => hud.item('YOU FELL THROUGH THE PAGE', input.pad ? 'Left stick to move, right to look. RB cuts.' : 'WASD to move, the mouse to look. Click to cut. Follow the lines in the sky.'), 4200); } }, 700); }; if (fresh) { g.save = freshSave(); writeSave(g.save); menu.black(false); menu.story(INTRO, go); } else go(); };
const titleScreen = (): void => {
  title = true; paused = false; g.playing = false; hud.show(false); hud.close(); audio.music(''); menu.black(false); const s = readSave(); const rows: Row[] = []; if (s) rows.push({ t: s.downed.includes('first') ? 'Go back down' : 'Continue', r: `drawn ${s.lv} ${s.lv === 1 ? 'time' : 'times'}, rubbed out ${s.deaths}`, go: () => begin(false) }); rows.push({ t: 'Begin', d: s ? 'Starts over. What you have now is rubbed out.' : undefined, go: () => { if (s) menu.show('title', LOGO, [{ t: 'Keep it', go: titleScreen }, { t: 'Rub it out and begin', go: () => begin(true) }], titleScreen); else begin(true); } }, { t: 'Controls', go: () => controls(titleScreen) }, { t: 'Options', go: () => options(titleScreen) });
  const phone = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches; menu.show('title', LOGO + (phone ? '<p>This one needs a keyboard and mouse, or a game pad.</p>' : ''), rows);
};
const LOGO = '<h1>UltraGuy<b>Underdrawn</b></h1><p>Beneath every finished picture is the one that was drawn first.</p>';
const proper = (t: string): string => t.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase());
/** The lamp: rest, and be drawn a little better. */
const lamp = (sel = 0): void => {
  hud.show(false); input.unlock(); const s = g.save, c = levelCost(s.lv), p = g.player; const row = (k: keyof Stats, t: string, d: string): Row => ({ t, d, r: `${s.stats[k]}`, off: s.ink < c, go: () => { if (s.ink < c) return; s.ink -= c; s.lv++; s.stats[k]++; p.refill(); g.persist(); audio.scratch(); audio.play('powerUp', 0.35, 1.2); lamp(['line', 'weight', 'edge', 'charge'].indexOf(k)); } });
  menu.show('side', `<h2 class="cap">${proper(lamps.find((l) => l.id === s.lamp)?.name ?? '')}</h2><p>${s.ink.toLocaleString('en')} ink. To be drawn better: <b style="font-weight:400;color:${s.ink >= c ? '#ffc873' : '#d9301f'}">${c.toLocaleString('en')}</b>.</p>`, [row('line', 'Line', `Life ${p.maxHp}, then ${p.maxHp + 11}`), row('weight', 'Weight', `Stamina ${p.maxStam}, then ${p.maxStam + 7}`), row('edge', 'Edge', 'The blade cuts deeper'), row('charge', 'Charge', 'The Ultra Gun hits harder; a cell more every second time'), ...(s.trinkets.length ? [{ t: 'What you are wearing', r: `${s.worn.length} of 2`, go: () => wear() }] : []), ...(s.lit.length > 1 ? [{ t: 'To another lamp', go: () => travel() }] : []), { t: 'Get up', go: () => { menu.hide(); hud.show(true); g.stand(); input.lock(); } }], () => { menu.hide(); hud.show(true); g.stand(); input.lock(); }, sel);
};
const wear = (sel = 0): void => { const s = g.save; menu.show('side', '<h2>What you are wearing</h2><p>Two at a time.</p>', [...s.trinkets.map((id, i) => { const on = s.worn.includes(id); return { t: TRINKETS[id].name, d: TRINKETS[id].text, r: on ? 'on' : '', go: () => { if (on) s.worn = s.worn.filter((q) => q !== id); else { if (s.worn.length > 1) s.worn.shift(); s.worn.push(id); } g.persist(); audio.play('select', 0.4, on ? 0.7 : 1.1); wear(i); } }; }), { t: 'Back', go: () => lamp() }], () => lamp(), sel); };
/** The dog's pockets. */
const shop = (sel = 0): void => {
  hud.show(false); input.unlock(); const s = g.save; const out = (): void => { menu.hide(); hud.show(true); play(); }; const buy = (price: number, i: number, f: () => void) => () => { if (s.ink < price) return; s.ink -= price; f(); audio.play('pickup', 0.6, 0.8); g.persist(); shop(i); };
  const goods = [...Object.entries(TRINKETS).filter(([id, t]) => t.price && !s.trinkets.includes(id)).map(([id, t]) => ({ name: t.name, text: t.text, price: t.price!, f: () => g.gotTrinket(id) })), ...WARES.filter((w) => !s.items.includes(w.id)).map((w) => ({ ...w, f: () => { s.items.push(w.id); if (w.id === 'dog-well') { s.flasks++; g.player.flasks++; } if (w.id === 'dog-stone') s.shards++; if (w.id === 'dog-cells') { s.cells += 2; g.player.cells += 2; } } }))];
  menu.show('side', `<h2>Dog-Ear</h2><p>${goods.length ? dogSays(g.told) : 'You have had everything I had. I am just a dog now.'}<br><i>${s.ink.toLocaleString('en')} ink.</i></p>`, [...goods.map((q, i) => ({ t: q.name, d: q.text, r: q.price.toLocaleString('en'), off: s.ink < q.price, go: buy(q.price, i, q.f) })), { t: 'That will do', go: out }], out, Math.min(sel, goods.length));
};
const travel = (): void => { const s = g.save; menu.show('side', '<h2>To another lamp</h2>', [...lamps.filter((l) => s.lit.includes(l.id) && l.id !== s.lamp).map((l) => ({ t: proper(l.name), go: () => { menu.black(true); menu.hide(); setTimeout(() => { g.warp(l.id); play(); menu.black(false); }, 700); } })), { t: 'Stay', go: () => lamp() }], () => lamp()); };
const ending = (): void => { hud.show(false); input.unlock(); const s = g.save; menu.story(['There is a line at the bottom of the page, for a name.', 'He thinks about whose it ought to be. Not his. Not the one who left.', 'He writes: <i>The First Draft.</i> And under it, smaller: <i>finished.</i>', `Then he looks for a way back up. The lamps are all still on.`], () => menu.show('dim', `<h2>Thank you for playing</h2><p>Rubbed out ${s.deaths} ${s.deaths === 1 ? 'time' : 'times'}. Drawn ${s.lv}. Swings turned at the last moment: ${g.stats.perfect} this sitting.</p>`, [{ t: 'Turn the page over', d: `Again from the top, as strong as you are. They'll be worse. (Page ${s.cycle + 2})`, go: () => { g.save = nextCycle(s); writeSave(g.save); menu.black(true); menu.hide(); setTimeout(() => { g.reset(true); play(); menu.black(false); g.player.act('wake', 3.4); }, 900); } }, { t: 'Stay down here a while', go: () => { g.ended = false; play(); } }, { t: 'Title', go: () => { g.reset(true); titleScreen(); } }])); };

const trueEnding = (): void => { hud.show(false); input.unlock(); audio.music('memories', 2); const s = g.save; menu.story(['It was never a monster. It was only a thought he had, every time, at the end of the day.', 'It said: <i>not good enough.</i> And he believed it, and picked up the red pen.', 'UltraGuy finds a corner that is still blank. He is not much of an artist. He draws a small square robot, with its arms on the wrong way round.', 'He looks at it for a while. He does not cross it out.', 'Up above, somebody switches on a lamp, and sits down, and starts again.'], () => menu.show('dim', `<h2>The other side</h2><p>You found all of it. Rubbed out ${s.deaths} ${s.deaths === 1 ? 'time' : 'times'}; drawn ${s.lv}.<br><i>Thank you for going all the way down.</i></p>`, [{ t: 'Begin again', d: `As strong as you are. They'll be worse. (Page ${s.cycle + 2})`, go: () => { g.save = nextCycle(s); writeSave(g.save); menu.black(true); menu.hide(); setTimeout(() => { g.reset(true); g.ended = false; play(); menu.black(false); g.player.act('wake', 3.4); }, 900); } }, { t: 'Go back to the lamp', go: () => { menu.black(true); menu.hide(); setTimeout(() => { g.reset(true); g.ended = false; play(); menu.black(false); }, 900); } }, { t: 'Title', go: () => { g.reset(true); titleScreen(); } }])); };

let last = 0, slow = 0, frames = 0;
const catchHint = document.createElement('div'); catchHint.className = 'catch'; catchHint.textContent = 'Click to look around'; document.body.append(catchHint);
function tick(dt: number): void {
  catchHint.classList.toggle('on', !!g?.playing && !input.locked && !input.pad && !menu.open);
  input.poll(dt); if (input.pressed('pause') && g.playing) { if (hud.reading) hud.close(); else pause(); input.flush(); return; }
  if (hud.reading && g.playing) { const moved = g.player.state !== 'free' || g.moveLen > 0.9; if (hud.read(input.pressed('use'), moved && hud.reading && g.moveLen > 0.9, dt) && input.pressed('use')) { input.flush(); } }
  menu.update(input, dt); if (!paused) g.frame(dt); if (title) { titleT += dt; const a = Math.sin(titleT * 0.05) * 0.12; cam.position.set(-4.5 + Math.sin(titleT * 0.07) * 1.2, 5.4, 52); cam.lookAt(6 + a * 20, 12, 98); }
  post.render(dt); input.flush();
}
async function boot(): Promise<void> {
  size(); bakeHero(await new GLTFLoader().loadAsync('./models/hero.glb')); g = new Game(scene, cam, input, audio, hud, post, readSave() ?? freshSave()); g.onRest = () => lamp(); g.onEnding = ending; g.onTrueEnding = trueEnding; g.onShop = () => shop(); apply(); await document.fonts.ready; r.compile(scene, cam);
  if (import.meta.env.DEV) Object.assign(window, { __ug: { ...(await import('./debug')).sheets(() => g, cam, post, canvas), ...(await import('./dev-bot')).bot(() => g, input), g, input, menu, hud, tick, audio, THREE, r, begin, cam, post, play, run: (s: number) => { for (let t = 0; t < s; t += 1 / 60) { input.poll(1 / 60); g.frame(1 / 60); input.flush(); } post.render(0); } } });
  titleScreen(); requestAnimationFrame(loop);
}
function loop(now: number): void {
  requestAnimationFrame(loop); if ((window as unknown as { __hold?: boolean }).__hold) { last = now; return; } const raw = (now - last) / 1000; last = now; const dt = Math.min(0.05, raw || 0.016); tick(dt);
  // too slow for this machine: fewer pixels, not fewer frames
  if (!document.hidden && raw < 0.3) { frames++; slow += raw; if (frames === 90) { if (slow / 90 > 1 / 42 && auto > 0.5) { auto *= 0.82; size(); } frames = 0; slow = 0; } }
}
boot().catch((e) => { document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;display:grid;place-items:center;font-size:22px;z-index:9">This needs WebGL 2, and it would not start here.</div>'); console.error(e); });
