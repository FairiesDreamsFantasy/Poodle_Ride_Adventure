/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './Types';
export * from './Simple';
export * from './Fiction';
export * from './Inspirations';
export * from './Garden';
export * from './Urban';
export * from './Weather';
export * from './Sky';
export * from './Exploratory';
export * from './Hybrid';
export * from './Path';
export * from './Popular_Culture';

import {
  ArenaTemplateArchetype,
  SkyTemplateProfile,
  TemplateMovementMode,
  TemplateRenderStyle,
} from './Types';
import { SIMPLE_TEMPLATES } from './Simple';
import { FICTION_TEMPLATES } from './Fiction';
import { INSPIRATION_TEMPLATES } from './Inspirations';
import { GARDEN_TEMPLATES } from './Garden';
import { URBAN_TEMPLATES } from './Urban';
import { WEATHER_TEMPLATES } from './Weather';
import { SKY_TEMPLATES, SKY_PROFILES } from './Sky';
import { EXPLORATORY_TEMPLATES } from './Exploratory';
import { HYBRID_TEMPLATES } from './Hybrid';
import { PATH_TEMPLATES } from './Path';
import { POPULAR_CULTURE_TEMPLATES } from './Popular_Culture';

export const ALL_ARENA_TEMPLATES: ArenaTemplateArchetype[] = [
  ...SIMPLE_TEMPLATES,
  ...FICTION_TEMPLATES,
  ...INSPIRATION_TEMPLATES,
  ...GARDEN_TEMPLATES,
  ...URBAN_TEMPLATES,
  ...WEATHER_TEMPLATES,
  ...SKY_TEMPLATES,
  ...EXPLORATORY_TEMPLATES,
  ...HYBRID_TEMPLATES,
  ...PATH_TEMPLATES,
  ...POPULAR_CULTURE_TEMPLATES,
];

export class ArenaTemplateRegistry {
  public static getAll(): ArenaTemplateArchetype[] {
    return ALL_ARENA_TEMPLATES;
  }

  public static getByCategory(category: string): ArenaTemplateArchetype[] {
    const q = category.trim().toLowerCase();
    return ALL_ARENA_TEMPLATES.filter((t) => t.category.toLowerCase() === q);
  }

  public static getByMovementMode(mode: TemplateMovementMode): ArenaTemplateArchetype[] {
    return ALL_ARENA_TEMPLATES.filter((t) => t.movementMode === mode);
  }

  public static getByRenderStyle(style: TemplateRenderStyle): ArenaTemplateArchetype[] {
    return ALL_ARENA_TEMPLATES.filter((t) => t.renderStyle === style);
  }

  public static getById(id: string): ArenaTemplateArchetype | undefined {
    return ALL_ARENA_TEMPLATES.find((t) => t.id === id);
  }

  public static sampleArchetype(seedNumber: number): ArenaTemplateArchetype {
    const idx = Math.abs(Math.floor(seedNumber)) % ALL_ARENA_TEMPLATES.length;
    return ALL_ARENA_TEMPLATES[idx];
  }

  public static sampleSky(seedNumber: number): SkyTemplateProfile {
    const idx = Math.abs(Math.floor(seedNumber)) % SKY_PROFILES.length;
    return SKY_PROFILES[idx];
  }
}
