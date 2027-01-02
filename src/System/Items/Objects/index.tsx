/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Furniture';
export * from './Kitchen_Equipment';
export * from './Appliances';
export * from './Recreation';
export * from './Rugs';
export * from './Toys';
export * from './Wind_Chimes';
export * from './Umbrellas';
export * from './Essentials';
export * from './Doors_and_Windows';

export const WorldObjects = {
  bookcase: 'Bookcase',
  table: 'Table',
  book: 'Book',
  tapestry: 'Tapestry',
  receptionDesk: 'Staff Reception Desk',
  arcadeCabinet: 'Retro Neon Arcade Cabinet',
  washingMachine: 'Commercial Front-Loading Washing Machine',
  rastaMedallionRug: 'Circular Rasta Medallion Rug',
  prayerRug: 'Quiet Nook Meditation Prayer Rug',
} as const;
