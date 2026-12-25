// A name that has been rubbed at until it has gone. There is nothing underneath it: nobody down here is told what anybody was called.
/** On the board, or in the air: `words` knows what to do with it. */
export const LOST = '\u2592';
/** In a note, or in somebody's mouth. */
export const lost = '<x-lost role="img" aria-label="a name, smudged out">nmwne</x-lost>';
/** Either sort of place, from the one that's written down. */
export const told = (t: string): string => t.replaceAll(LOST, lost);
