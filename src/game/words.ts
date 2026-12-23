// What the people down here say. Who says what depends on how far you've got.
export interface Told { colours: number; first: boolean; doubt: boolean; corners: number; met9: number }
export const dogFirst = ['Woof. You were expecting that, so now it is out of the way.', 'I am Dog-Ear. I am where somebody stopped reading. They always mean to come back.', 'I find things. You have ink. Let us look in each other\'s pockets.'];
export const dogSays = (t: Told): string => t.doubt ? 'Somebody has turned my page back. I can feel the crease going. It is quite nice.' : t.first ? 'He got finished, then. I had money on it. Well. I had a button on it.' : ['Everything is for sale except the ear.', 'Yellow! You could sell that. You will not, but you could.', 'Two of them. You smell like a paintbox.', 'All three. Take something strong up those steps with you.'][t.colours];
/** The ninth try at somebody. He got as far as the hands. */
export function nineSays(t: Told): string[] {
  if (t.doubt) return ['It is quiet. I had not noticed there was a noise until it stopped.', 'I have been thinking I might have a go at the hands myself.'];
  if (t.first) return ['He looks well, with the colour in him.', 'I used to think being finished was the end of it. He says it is only when you get to start.', t.corners >= 4 ? 'You have all four corners. The page they came off is over there, by the pillar. You do not have to. You know that.' : `There is a page over by the pillar with its corners torn off. ${t.corners === 3 ? 'You have three of them.' : 'I gave you one of them. There are three more. The terrace, the Bindery and the Wash each have somewhere nobody looks.'}`];
  return [
    ['You are not going to hit me? Most things here hit.', 'I am Number Nine. He got as far as the hands, and then the telephone rang.', 'I have not been crossed out. I have not been anything. It is quieter.', 'If you find out where the colours went, I should like to see one.'],
    ['Is that one? Hold it up. Oh.', 'I came down here to look at the water. I thought it would be louder.', 'When the bell goes, get up on something. And do not let her touch you. It does not come off, and you do not stay where you were put.'],
    ['They were people, the crumbs. I counted forty, and then I found one with a number on it, and I stopped.', 'He built this for mistakes. Then he ran out of mistakes.', 'The big one will take the floor from under you. Look for the red, and be standing somewhere else.'],
    ['All three. I can see what colour the steps are.', 'Here. I have had this since the beginning. It was under my hand when he stopped. It is a corner, off a page. I think there are four.', 'I do not think you ought to put them back. I think you will, though.'],
  ][t.colours];
}
export const nineAt = (t: Told): [number, number, number, number] => t.first ? [-4.5, 9, 116, 0.6] : ([[38.8, 3, 24.4, -2.5], [26, 3, 0.5, 1.8], [98.4, 9, 71.5, -1.9], [-3.6, 9, 95.6, 2.6]] as [number, number, number, number][])[t.colours];
