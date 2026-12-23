// Small things to wear, two at a time. What each does is where it's used: search for wears('...').
export interface Trinket { name: string; text: string; /** What the dog wants for it, if he's the one who has it. */ price?: number }
export const TRINKETS: Record<string, Trinket> = {
  pin: { name: 'Drawing Pin', text: 'Heavy blows push you back, but do not put you on the floor.' },
  blotter: { name: 'Blotting Paper', text: 'Hitting back wins you much more of what you just lost.' },
  clip: { name: 'Paperclip', text: 'There is longer to turn a blow at the last moment.', price: 900 },
  carbon: { name: 'Carbon Paper', text: 'The Ultra meter fills half as fast again.' },
  tracing: { name: 'Tracing Paper', text: 'They have to be a good deal closer to notice you.' },
  lens: { name: 'Magnifier', text: 'The Ultra Gun hits harder, and there is longer to stop a swing with it.' },
  gold: { name: 'Gold Leaf', text: 'A quarter more ink from everybody.', price: 700 },
  sponge: { name: 'Sponge', text: 'Every drink goes a third further.', price: 1500 },
  spring: { name: 'Clock Spring', text: 'Breath comes back a quarter faster.' },
  nib: { name: 'Broken Nib', text: 'You hit a fifth harder. So does everybody else.' },
  board: { name: 'Cover Board', text: 'You are hurt a little less by everything.' },
  setsquare: { name: 'Set Square', text: 'Running cuts hit a third harder.', price: 1200 },
  thimble: { name: 'Thimble', text: 'Holding a guard costs a third less breath.' },
  feather: { name: 'Feather', text: 'Dodging costs a third less breath.', price: 1800 },
  stub: { name: 'Candle Stub', text: 'When there is not much left of you, you hit much harder.' },
  seal: { name: 'Wax Seal', text: 'The blow that would have finished you does not. Once, until you rest.', price: 3000 },
  magnet: { name: 'Magnet', text: 'Every third blow you turn at the last moment puts a cell back.' },
  cog: { name: 'Loose Cog', text: 'Their nerve goes a quarter faster.' },
  thread: { name: 'Binder\'s Thread', text: 'Finishing somebody off sews you up a little.' },
  mirror: { name: 'Hand Mirror', text: 'Finishing blows, and cuts from behind, do a third more.' },
  curl: { name: 'Curled Corner', text: 'Cuts in the air, and coming down on people, do a third more.' },
  string: { name: 'Bit of String', text: 'Getting out of the way with nothing to spare gives you all of your breath back.' },
  cord: { name: 'Curly Cord', text: 'The gun hits half as hard again.' },
  folder: { name: 'Bone Folder', text: 'Turn a blow at the last moment, and it goes back into whoever threw it.' },
  tuning: { name: 'Tuning Fork', text: 'Turn a blow at the last moment, and it rings: everybody near is worn down by it.' },
  winder: { name: 'Winding Key', text: 'Leave off for a moment, and you wind up. The next cut lands half as hard again.' },
  leader: { name: 'Leader Tape', text: 'Five, four, three, two. Land five cuts without being touched, and the fifth is worth nearly two.' },
  quarter: { name: 'The Other Coin', text: 'One cut in five does not cost you any breath at all.' },
  wax: { name: 'Sealing Wax', text: 'For six seconds after you drink, you are hurt a third less.' },
  sleigh: { name: 'Sleigh Bell', text: 'Get out of the way with nothing to spare, and a little of you comes back.' },
  cork: { name: 'Cork Lifebelt', text: 'The wind does not shift you, and falling out of a picture costs nothing.' },
  eighth: { name: 'Eighth Part', text: 'For six seconds after you drink, you cut a quarter harder.' },
  bell: { name: 'Little Bell', text: 'They turn out to have been carrying things twice as often.', price: 1000 },
};
export const CORNERS = 4;
/** The rest of what the dog's got: once each. */
export const WARES: { id: string; name: string; text: string; price: number }[] = [
  { id: 'dog-well', name: 'Inkwell', text: 'One more to drink from.', price: 2200 },
  { id: 'dog-stone', name: 'Whetstone', text: 'Every cut does more.', price: 1800 },
  { id: 'dog-cells', name: 'Spare cells', text: 'Two more shots in the Ultra Gun.', price: 1000 },
];
