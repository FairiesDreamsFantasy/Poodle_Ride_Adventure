/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/** Riders Entry */
import { RiderCharacter } from '@/src/types';
import { FAIRY_RIDER, registerRiderPOVLookup } from '@/src/Characters/Riders/Fairy-Rider';
import { MARY } from '@/src/Characters/Riders/Mary';
import { EDWARD } from '@/src/Characters/Riders/Edward';
import { GEORGE_BLAKE, GEORGE } from '@/src/Characters/Riders/George_Blake';
import { ANGELA_BLAKE, ANGELA } from '@/src/Characters/Riders/Angela_Blake';
import { SEAN_WHITE, SEAN } from '@/src/Characters/Riders/Sean_White';
import { SHANNON_WHITE, SHANNON } from '@/src/Characters/Riders/Shannon_White';
import { FEMMY } from '@/src/Characters/Riders/Femmy';
import { PHILIP } from '@/src/Characters/Riders/Philip';

/**
 * The 8 Babylon-Free primary riders (Fairy-Rider + 7 adopted from Opossum Ride Adventure).
 */
export const RIDER_CHARACTERS: RiderCharacter[] = [
  FAIRY_RIDER,
  MARY,
  EDWARD,
  GEORGE_BLAKE,
  ANGELA_BLAKE,
  SEAN_WHITE,
  SHANNON_WHITE,
  FEMMY,
];

/**
 * Uncategorized riders (preserved without premature re-classification).
 */
export const UNCATEGORIZED_RIDER_CHARACTERS: RiderCharacter[] = [
  PHILIP,
];

export const ALL_SELECTABLE_RIDERS: RiderCharacter[] = [
  ...RIDER_CHARACTERS,
  ...UNCATEGORIZED_RIDER_CHARACTERS,
];

export function findRiderByNameOrId(nameOrId: string): RiderCharacter | null {
  const normalized = nameOrId.trim().toLowerCase();
  if (normalized === 'george') return GEORGE_BLAKE;
  if (normalized === 'angela') return ANGELA_BLAKE;
  if (normalized === 'sean') return SEAN_WHITE;
  if (normalized === 'shannon') return SHANNON_WHITE;
  return (
    ALL_SELECTABLE_RIDERS.find(
      (r) => r.name.toLowerCase() === normalized || r.id.toLowerCase() === normalized
    ) || null
  );
}

registerRiderPOVLookup(findRiderByNameOrId);

export * from '@/src/Characters/Riders/Fairy-Rider';
export * from '@/src/Characters/Riders/Mary';
export * from '@/src/Characters/Riders/Edward';
export * from '@/src/Characters/Riders/George_Blake';
export * from '@/src/Characters/Riders/Angela_Blake';
export * from '@/src/Characters/Riders/Sean_White';
export * from '@/src/Characters/Riders/Shannon_White';
export * from '@/src/Characters/Riders/Femmy';
export * from '@/src/Characters/Riders/Philip';
export * as Priscilla from '@/src/Characters/Riders/Priscilla';
export { GEORGE, ANGELA, SEAN, SHANNON };
