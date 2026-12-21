/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { PoodleClass } from '../../Disambiguation';

/**
 * Classic Poodle Registry - General Data
 * Separates authentic Classic elegant white poodles from isolated Babylonian characters.
 */
export interface ClassicPoodleMetadata {
  name: string;
  aliases: string[];
  class: PoodleClass;
  barkType: 'CLASSIC_ELEGANT' | 'BABYLONIAN_NON_ELEGANT';
  noseStyle: 'ColdWetNoNostrils' | 'Babylonian';
  isElegant: boolean;
  allowsBowBark: boolean;
}

export const CLASSIC_POODLE_REGISTRY_LIST = [
  'Classic White Poodle',
  'White Poodle',
] as const;

export const CLASSIC_POODLE_METADATA: Record<string, ClassicPoodleMetadata> = {
  'Classic White Poodle': {
    name: 'Classic White Poodle',
    aliases: ['White Poodle', 'Classic White Poodle'],
    class: PoodleClass.CLASSIC,
    barkType: 'CLASSIC_ELEGANT',
    noseStyle: 'ColdWetNoNostrils',
    isElegant: true,
    allowsBowBark: false,
  },
  'White Poodle': {
    name: 'Classic White Poodle',
    aliases: ['White Poodle', 'Classic White Poodle'],
    class: PoodleClass.CLASSIC,
    barkType: 'CLASSIC_ELEGANT',
    noseStyle: 'ColdWetNoNostrils',
    isElegant: true,
    allowsBowBark: false,
  },
};

export function isClassicElegantPoodle(name: string): boolean {
  return name === 'Classic White Poodle' || name === 'White Poodle';
}

export function getClassicPoodleMetadata(name: string): ClassicPoodleMetadata | null {
  return CLASSIC_POODLE_METADATA[name] || null;
}
