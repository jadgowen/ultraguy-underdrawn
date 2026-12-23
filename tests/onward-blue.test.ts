import { expect, it } from 'vitest';
import { play } from './onward';

it('can be played from one end to the other: blue before yellow', () => { expect(play(['proof', 'bleed', 'phone', 'postmaster', 'rule', 'slate', 'king', 'dragon', 'editor', 'thaw', 'sitter', 'maestro', 'poser', 'first']).at(-1)).toBe('first'); }, 120000);
