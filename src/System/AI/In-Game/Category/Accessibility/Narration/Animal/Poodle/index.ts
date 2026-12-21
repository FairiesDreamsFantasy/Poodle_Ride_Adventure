/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { compileCraftedPoodleNarration } from './Crafted';
import { compileClassicPoodleNarration } from './Classic';
import { compileUncategorizedPoodleNarration } from './Uncategorized';

export * from './Crafted';
export * from './Classic';
export * from './Uncategorized';

export function compilePoodleMountNarration(animalName: string): string | null {
  return (
    compileCraftedPoodleNarration(animalName) ??
    compileClassicPoodleNarration(animalName) ??
    compileUncategorizedPoodleNarration(animalName)
  );
}
