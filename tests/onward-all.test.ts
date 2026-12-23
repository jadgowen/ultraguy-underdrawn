import { expect, it } from 'vitest';
import { play } from './onward';

it('can be played from one end to the other: everybody, as soon as they turn up', () => { expect(play(['proof', 'rule', 'sitter', 'maestro', 'eight', 'bleed', 'tween', 'phone', 'slate', 'king', 'dragon', 'lamp', 'first', 'doubt']).at(-1)).toBe('doubt'); }, 120000);
