/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Anime';
export * from './Japanese';
export * from './Idrens_Literature';
export * from './Games';
export * from './Child-Inspired';
export * from './Real_World_Places';

import { ArenaTemplateArchetype } from '../Types';
import { ANIME_INSPIRATION_TEMPLATES } from './Anime';
import { JAPANESE_INSPIRATION_TEMPLATES } from './Japanese';
import { IDRENS_LITERATURE_TEMPLATES } from './Idrens_Literature';
import { GAMES_INSPIRATION_TEMPLATES } from './Games';
import { CHILD_INSPIRED_TEMPLATES } from './Child-Inspired';
import { REAL_WORLD_PLACES_INSPIRATION_TEMPLATES } from './Real_World_Places';

export const INSPIRATION_TEMPLATES: ArenaTemplateArchetype[] = [
  ...REAL_WORLD_PLACES_INSPIRATION_TEMPLATES,
  ...ANIME_INSPIRATION_TEMPLATES,
  ...JAPANESE_INSPIRATION_TEMPLATES,
  ...IDRENS_LITERATURE_TEMPLATES,
  ...GAMES_INSPIRATION_TEMPLATES,
  ...CHILD_INSPIRED_TEMPLATES,
];
