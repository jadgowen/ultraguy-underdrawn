// What there is a long way down the Margin: five things, and nowhere else to get them.
import type { WeaponId } from '../world/kit';
import type { Game } from './game';
import { COATS } from './items';
import { WEAPONS } from './moves';
import type { Save } from './save';
import { TRINKETS } from './trinkets';

/** Somewhere to wear one more thing. It's kept with what you've picked up, but it isn't given back when the page turns over. */
export const TAG = 'tag';
type Has = Pick<Save, 'coats' | 'trinkets' | 'weapons' | 'items' | 'margin'>;
export type Far = { page: number; name: string; icon: string; say: string } & ({ kind: 'coat' | 'charm' | 'tag'; id: string } | { kind: 'weapon'; id: WeaponId });
export const FAR: Far[] = [
  { page: 10, kind: 'coat', id: 'margin', name: 'Biro', icon: 'coat:margin', say: 'You went ten pages down the side. There is a coat in it.' },
  { page: 20, kind: 'charm', id: 'ditto', name: TRINKETS.ditto.name, icon: 'ditto', say: '' },
  { page: 30, kind: 'weapon', id: 'obelus', name: WEAPONS.obelus.name, icon: 'obelus', say: `${WEAPONS.obelus.text}<br>It is in the bag, with the others.` },
  { page: 40, kind: 'tag', id: TAG, name: 'Treasury Tag', icon: 'tag', say: 'Green string, with a bar at each end. You can wear one more thing at once, from now on.' },
  { page: 50, kind: 'coat', id: 'high', name: 'Highlighter', icon: 'coat:high', say: COATS.high.text },
];
const shelf = (s: Has, f: Far): string[] => (f.kind === 'coat' ? s.coats : f.kind === 'charm' ? s.trinkets : f.kind === 'weapon' ? s.weapons : s.items);
export const got = (s: Has, f: Far): boolean => shelf(s, f).includes(f.id);
/** Got that far, and hasn't had it: it doesn't matter which run it was. */
export const due = (s: Has): Far[] => FAR.filter((f) => s.margin >= f.page && !got(s, f));
/** Something to say, and how long to leave it before saying it. */
export interface Beat { t: number; go: () => void }
/** Hands over whatever's owing. It's all his straight away: what comes back is only the saying so, for the Margin to get through before it brings anybody else on. */
export function reward(g: Game): Beat[] {
  const s = g.save, l: Beat[] = []; for (const f of due(s)) {
    let say = f.say; if (f.kind === 'charm') { const on = s.worn.length < g.slots; s.trinkets.push(f.id); if (on) s.worn.push(f.id); say = `${TRINKETS[f.id].text}<br>${on ? 'You are wearing it.' : 'It is in the bag.'}`; } else shelf(s, f).push(f.id);
    if (f.page === 50) l.push({ t: 3.5, go: () => { g.audio.toll(0.8); g.hud.banner('THE BOTTOM OF THE PAGE', 'gold'); } }, { t: 4.5, go: () => { g.hud.item('P.T.O.', 'Down in the corner, very small, in her writing. So there is another side to it, and it goes on.', 'note'); g.audio.scratch(); } });
    l.push({ t: l.length ? 5 : 3, go: () => { g.hud.item(f.name.toUpperCase(), say, f.icon); g.audio.play('powerUp', 0.6, 0.9); } });
  } if (l.length) l.push({ t: 3, go: () => {} }); return l;
}
