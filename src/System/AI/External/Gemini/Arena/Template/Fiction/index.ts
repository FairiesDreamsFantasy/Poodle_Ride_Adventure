/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Science_Fiction';
export * from './Fantasy';

import { ArenaTemplateArchetype } from '../Types';
import { SCIENCE_FICTION_TEMPLATES } from './Science_Fiction';
import { FANTASY_TEMPLATES } from './Fantasy';

export const FICTION_TEMPLATES: ArenaTemplateArchetype[] = [
  ...SCIENCE_FICTION_TEMPLATES,
  ...FANTASY_TEMPLATES,
];
