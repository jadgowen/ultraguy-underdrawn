// What each of them leaves you when it's over.
import type { Kind, WeaponId } from '../world/kit';
export interface Prize { banner: string; item?: [string, string]; cells?: number; flask?: boolean; weapon?: WeaponId; colour?: [string, string] }
export const PRIZES: Partial<Record<Kind, Prize>> = {
  proof: { banner: 'STRUCK OUT', cells: 2, item: ['RED CARTRIDGE', 'Two more cells for the Ultra Gun. Something in the court has come unstuck.'] },
  rule: { banner: 'RULED OUT', weapon: 'rule', colour: ['YELLOW', 'The first of the three. Somewhere, a window lights.'] },
  bleed: { banner: 'BLOTTED', flask: true, item: ['A SECOND WELL', 'She had been keeping it full. One more to drink from.'], colour: ['BLUE', 'It runs through your fingers, and stays.'] },
  slate: { banner: 'WIPED CLEAN', cells: 2, item: ['BLANK CARTRIDGE', 'Two more cells. There is nothing written on them at all.'], colour: ['RED', 'Not the pen\'s red. The other kind.'] },
  doubt: { banner: 'NO MORE DOUBT' },
  first: { banner: 'DRAFT FINISHED' },
};
