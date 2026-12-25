import { afterEach, describe, expect, it } from 'vitest';
import { held, key, kindOf, PAD_KINDS, type PadBtn, padFace, padWord } from '../src/core/pads';

afterEach(() => { held.on = held.seen = false; held.found = 'xbox'; held.pick = 'auto'; });
describe('whose pad it is', () => {
  it('goes by what it says it is, in any of the ways browsers have of saying it', () => {
    for (const [id, k] of [['DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'ps5'], ['DualSense Edge Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0df2)', 'ps5'], ['54c-ce6-DualSense Wireless Controller', 'ps5'], ['054c-0ce6-Wireless Controller', 'ps5'], ['Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', 'ps4'], ['54c-5c4-Wireless Controller', 'ps4'], ['DUALSHOCK 4 Wireless Controller', 'ps4'],
      ['Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', 'switch'], ['57e-2009-Pro Controller', 'switch'], ['Xbox 360 Controller (XInput STANDARD GAMEPAD)', 'xbox'], ['Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', 'xbox'], ['45e-28e-Xbox 360 Wired Controller', 'xbox'], ['Something Else (STANDARD GAMEPAD Vendor: 1234 Product: 5678)', 'xbox'], ['', 'xbox']] as const) expect(kindOf(id), id).toBe(k);
  });
  it('knows what is printed on each', () => {
    expect(PAD_KINDS.map((k) => padWord('a', k))).toEqual(['A', 'Cross', 'Cross', 'B']); expect(PAD_KINDS.map((k) => padWord('rb', k))).toEqual(['RB', 'R1', 'R1', 'R']); expect(PAD_KINDS.map((k) => padWord('view', k))).toEqual(['View', 'Create', 'Share', '−']);
    for (const k of PAD_KINDS) for (const b of ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'view', 'menu', 'ls', 'rs', 'up', 'down', 'left', 'right', 'dpad', 'L', 'R'] as PadBtn[]) { expect(padWord(b, k), `${k} ${b}`).toBeTruthy(); expect(padFace(b, k).html, `${k} ${b}`).toBeTruthy(); }
  });
  it('shows keys to a keyboard, and does as it is told over what it found', () => {
    expect(key('use')).toBe('<kbd>E</kbd>'); held.on = true; expect(key('use')).toContain('>A<'); held.found = 'ps5'; expect(key('use')).toContain('title="Cross"'); expect(key('cut')).toContain('>R1<'); held.pick = 'switch'; expect(key('use')).toContain('>B<'); held.pick = 'auto'; expect(key('cut')).toContain('>R1<');
  });
});
