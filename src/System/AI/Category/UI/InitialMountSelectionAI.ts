/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import type { RegisteredPoodle } from '@/src/System/Registry/UI/Animal_Selection';

export type MountSpecies = 'Poodle' | 'OtherAnimal' | 'CustomCreature';
export type MountSelectionTab = 'Crafted' | 'Classic' | 'Uncategorized' | 'Custom';

export interface MountSelectionDescriptor {
  id: string;
  name: string;
  species: MountSpecies;
  category: 'Crafted' | 'Classic' | 'Uncategorized' | 'Custom';
  description: string;
  detailedNarration: string;
  color: string;
  shoulderHeightLabel: string;
  lengthLabel: string;
  noseStyle: string;
  barkProfile: 'BOW' | 'Classic_A' | 'NonElegant';
  gallopCadence: string;
  babylonFree: boolean;
}

export const MOUNT_SELECTION_PAGE_SIZE = 12;

export function buildMountBarkRequest(mount: Pick<MountSelectionDescriptor, 'name' | 'category' | 'barkProfile'>): {
  canPlayElegantBark: boolean;
  canPlayOrdinaryBark: boolean;
  animalKey: string;
  barkType: 'BOW' | 'Classic_A' | 'NonElegant';
} {
  if (mount.barkProfile === 'NonElegant') {
    return {
      canPlayElegantBark: false,
      canPlayOrdinaryBark: mount.name === 'Olga-Olivia',
      animalKey: mount.name,
      barkType: 'NonElegant',
    };
  }
  if (mount.category === 'Classic') {
    return {
      canPlayElegantBark: true,
      canPlayOrdinaryBark: false,
      animalKey: 'Classic White Poodle',
      barkType: 'Classic_A',
    };
  }
  return {
    canPlayElegantBark: true,
    canPlayOrdinaryBark: false,
    animalKey: mount.name,
    barkType: 'BOW',
  };
}

export function filterMountsByTab(
  mounts: MountSelectionDescriptor[],
  tab: MountSelectionTab,
  existingPoodles?: RegisteredPoodle[]
): MountSelectionDescriptor[] {
  if (tab === 'Custom') {
    return mounts.filter((m) => m.category === 'Custom' || m.species !== 'Poodle');
  }
  const filtered = mounts.filter((m) => m.category === tab);
  if (filtered.length > 0 || !existingPoodles) return filtered;
  return [];
}
