/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Rider Disambiguation System
 * Zero-Fallback Policy: every rider is explicitly classified.
 */
export enum RiderClass {
  FAIRY = 'FAIRY',
  HUMAN = 'HUMAN',
}

export const RIDER_REGISTRY: Record<string, RiderClass> = {
  'Fairy-Rider': RiderClass.FAIRY,
  'Mary': RiderClass.HUMAN,
  'Edward': RiderClass.HUMAN,
  'George Blake': RiderClass.HUMAN,
  'George': RiderClass.HUMAN,
  'Angela Blake': RiderClass.HUMAN,
  'Angela': RiderClass.HUMAN,
  'Sean White': RiderClass.HUMAN,
  'Sean': RiderClass.HUMAN,
  'Shannon White': RiderClass.HUMAN,
  'Shannon': RiderClass.HUMAN,
  'Femmy': RiderClass.HUMAN,
  'Philip': RiderClass.HUMAN,
  'Priscilla': RiderClass.HUMAN,
};

export const BABYLON_FREE_RIDER_NAMES = [
  'Fairy-Rider',
  'Mary',
  'Edward',
  'George Blake',
  'Angela Blake',
  'Sean White',
  'Shannon White',
  'Femmy',
] as const;

export function disambiguateRider(name: string): RiderClass | null {
  return RIDER_REGISTRY[name] || null;
}

export function isBabylonFreeRider(name: string): boolean {
  return (BABYLON_FREE_RIDER_NAMES as readonly string[]).includes(name);
}
