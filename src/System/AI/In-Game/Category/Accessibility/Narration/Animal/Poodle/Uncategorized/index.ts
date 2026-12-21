/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { OLGA_OLIVIA_MOUNT_PROFILE, compileOlgaOliviaNarration } from './OlgaOlivia';

export {
  OLGA_OLIVIA_MOUNT_PROFILE,
  compileOlgaOliviaNarration,
};

export function compileUncategorizedPoodleNarration(animalName: string): string | null {
  const normalized = (animalName || '').toLowerCase().trim();
  if (
    normalized === 'olga-olivia' ||
    normalized === 'olga_olivia' ||
    normalized.includes('olga') ||
    normalized.includes('olivia')
  ) {
    return compileOlgaOliviaNarration();
  }
  return null;
}
