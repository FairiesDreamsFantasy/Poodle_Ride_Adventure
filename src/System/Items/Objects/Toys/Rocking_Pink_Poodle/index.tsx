/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Canonical Rocking Pink Poodle Toy Module (Flattened & Finalized)
 */
export const ROCKING_PINK_POODLE_DIMENSIONS = {
  width: 3.5, // feet
  height: 2.8, // feet
  seatHeight: 1.5, // feet
  baseLength: 4.0, // feet
  rockingArc: 15, // degrees
} as const;

export const ROCKING_PINK_POODLE_DESCRIPTION = {
  id: 'rocking_pink_poodle',
  name: 'Rocking Pink Poodle',
  type: 'Rocker' as const,
  dimensions: ROCKING_PINK_POODLE_DIMENSIONS,
  description: 'A beautifully crafted pink poodle rocker with a plush coat and sturdy wooden base.',
} as const;

export const ROCKING_PINK_POODLE_PALETTE = {
  coatPink: '#f48fb1',
  coatHighlight: '#fce4ec',
  woodBase: '#8d5524',
  woodStroke: '#5d3412',
} as const;

export const RockingPinkPoodle = {
  ...ROCKING_PINK_POODLE_DESCRIPTION,
  palette: ROCKING_PINK_POODLE_PALETTE,
};
