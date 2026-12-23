import { expect, it } from 'vitest';
import { play } from './onward';

it('can be played from one end to the other: everybody, as soon as they turn up', () => { expect(play(['proof', 'rule', 'sitter', 'maestro', 'poser', 'p2', 'goldfish', 'teacher', 'cut', 'eight', 'bleed', 'tween', 'phone', 'postmaster', 'punch', 'weather', 'monday', 'slate', 'king', 'dragon', 'editor', 'thaw', 'dad', 'hands', 'chair', 'house', 'voice', 'blimp', 'lamp', 'first', 'doubt']).at(-1)).toBe('doubt'); }, 300000);
