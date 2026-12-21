/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { CRAFTED_POODLES } from './Crafted';
import { CLASSIC_POODLES } from './Classic';
import { UNCATEGORIZED_POODLES } from './Uncategorized';
import { RegisteredPoodle } from './General';

export * from './General';
export * from './Crafted';
export * from './Classic';
export * from './Uncategorized';

export const POODLES: RegisteredPoodle[] = [
  ...CRAFTED_POODLES,
  ...CLASSIC_POODLES,
  ...UNCATEGORIZED_POODLES,
];
