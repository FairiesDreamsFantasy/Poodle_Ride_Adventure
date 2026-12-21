/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CRAFTED_POODLES, CRAFTED_POODLE_METADATA, CraftedPoodleMetadata } from '../../General';

/**
 * Crafted Poodle Disambiguation Logic
 * Strictly enforces Zero-Fallback Policy for all crafted poodles.
 */
export function isCraftedPoodle(name: string): boolean {
  return CRAFTED_POODLES.includes(name);
}

export function getCraftedPoodleType(name: string): string | null {
  if (!isCraftedPoodle(name)) return null;
  return name;
}

export function getCraftedPoodleMetadata(name: string): CraftedPoodleMetadata | null {
  return CRAFTED_POODLE_METADATA[name] || null;
}

export function resolveCraftedPoodleGallopMs(name: string): 300 | 400 | null {
  const meta = getCraftedPoodleMetadata(name);
  if (!meta) return null;
  return meta.gallopRhythm === 300 ? 300 : 400;
}
