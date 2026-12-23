import { expect, it } from 'vitest';
import { play } from './onward';

it('can be played from one end to the other: the short way', () => { expect(play(['proof', 'rule', 'bleed', 'slate', 'first', 'doubt']).at(-1)).toBe('doubt'); }, 120000);
