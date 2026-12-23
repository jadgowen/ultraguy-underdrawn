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
};
export const CORNERS = 4;
/** The rest of what the dog's got: once each. */
export const WARES: { id: string; name: string; text: string; price: number }[] = [
  { id: 'dog-well', name: 'Inkwell', text: 'One more to drink from.', price: 2200 },
  { id: 'dog-stone', name: 'Whetstone', text: 'Every cut does more.', price: 1800 },
  { id: 'dog-cells', name: 'Spare cells', text: 'Two more shots in the Ultra Gun.', price: 1000 },
];
