// What the people down here say. Who says what depends on how far you've got.
export interface Told { colours: number; /** How many of the ones who used to have them he's been to see. */ trail: number; first: boolean; doubt: boolean; corners: number; met9: number; /** Which of the three that are lying about he hasn't picked up. */ missing?: string[] }
/** Where Nine thinks each of them is. (tests/corners.test.ts holds him to it.) */
export const CORNER_AT: Record<string, string> = {
  n1: 'One is on the Terrace, up the wide steps at the end of Ruled Street. Go to the far left corner, behind some books.',
  n2: 'One is in the Bindery, at the bottom of the Spine. Do not go up the stairs. It is on the floor, in the corner by the Sewing Room wall.',
  n3: 'One is in the Wash, down in the Shallows. From the steps, it is the far left corner. The water covers it, so go when the tide is out.',
};
const whereabouts = (t: Told): string[] => { const l = (t.missing ?? []).filter((id) => CORNER_AT[id]); return l.length ? [...l.map((id) => CORNER_AT[id]), `I have marked ${l.length > 1 ? 'them' : 'it'} on your map. I have had a long time to think about where.`] : []; };
export const dogFirst = ['Woof. You were expecting that, so now it is out of the way.', 'I am Dog-Ear. I am where somebody stopped reading. They always mean to come back.', 'I find things. You have ink. Let us look in each other\'s pockets.'];
export const dogSays = (t: Told): string => t.doubt ? 'Somebody has turned my page back. I can feel the crease going. It is quite nice.' : t.first ? 'He got finished, then. I had money on it. Well. I had a button on it.' : ['Everything is for sale except the ear.', 'That is a colour! You could sell that. You will not, but you could.', 'Two of them. You smell like a paintbox.', 'All three. Take something strong up those steps with you.'][t.colours];
/** The ninth try at somebody. He got as far as the hands. */
export function nineSays(t: Told): string[] {
  if (t.doubt) return ['It is quiet. I had not noticed there was a noise until it stopped.', 'I have been thinking I might have a go at the hands myself.'];
  if (t.first) return ['He looks well, with the colour in him.', 'I used to think being finished was the end of it. He says it is only when you get to start.', t.corners >= 4 ? 'You have all four corners. The page they came off is over there, by the pillar. You do not have to. You know that.' : `There is a page over by the pillar with its corners torn off. ${t.missing?.length ? 'You have not got all of them. I think I know where they went.' : 'You have the other three. I have had this one all along. Here.'}`, ...whereabouts(t)];
  return [
    ['You are not going to hit me? Most things here hit.', 'I am Number Nine. He got as far as the hands, and then the telephone rang.', 'I have not been crossed out. I have not been anything. It is quieter.', 'If you find out where the colours went, I should like to see one.'],
    ['He did not have it? He signed it out, I expect. They all did. They thought that somebody would come and ask.', 'I came down here to look at the water. I thought it would be louder.', 'When the bell goes, get up on something. And do not let her touch you. It does not come off, and you do not stay where you were put.'],
    ['They were people, the crumbs. I counted forty, and then I found one with a number on it, and I stopped.', 'He built this for mistakes. Then he ran out of mistakes.', 'The big one will take the floor from under you. Look for the red, and be standing somewhere else.'],
    [t.colours ? 'Is that one? Hold it up. Oh.' : 'None of the three of them had one. That is not nothing. That is three places where it is not.', 'One of them went to somebody in a box. One of them went in the post. One of them has been out in the snow.', 'I would go myself. I have not got any feet. I have been meaning to mention it.'],
    ['All three. I can see what colour the steps are.', 'Here. I have had this since the beginning. It was under my hand when he stopped. It is a corner, off a page. I think there are four.', 'I do not think you ought to put them back. I think you will, though.', ...(t.colours === 3 ? whereabouts(t) : [])],
  ][nineTo(t)];
}
/** How far along he is, to go by where she's got to. */
const nineTo = (t: Told): number => t.colours === 3 ? 4 : Math.min(3, t.trail);
export const nineAt = (t: Told): [number, number, number, number] => t.first ? [-4.5, 9, 116, 0.6] : ([[38.8, 3, 24.4, -2.5], [26, 3, 0.5, 1.8], [98.4, 9, 71.5, -1.9], [7.5, 3, 41, -2.6], [-3.6, 9, 95.6, 2.6]] as [number, number, number, number][])[nineTo(t)];
/** A coat stand, with a hat on it, at the door of the Gallery. */
export const standSays = (down: boolean, met: boolean): string[] => down ? ['She has gone, then. She came past on her own two feet. I offered her the hat.', 'She said: burn it.'] : met ? ['They only move when they think nobody is looking. I have seen it. I have nothing to do but look.', 'If you must fight one, let it come right up to you. They forget themselves, up close.'] : ['Good evening. May I take your coat? No. May I take your sword? No. I ask everybody.', 'The statues are not to be touched. They have been told the same about you. It has not helped.', 'Two gentlemen left these in their pockets, and will not be needing them.'];
