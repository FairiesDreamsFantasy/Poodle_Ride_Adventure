/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_2D_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_2d_courtyard',
    name: 'Planar Sunlit Courtyard',
    category: 'Simple',
    subcategory: '2-D',
    renderStyle: '2-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1500, height: 1100 },
    isOutdoor: true,
    material: 'Stone',
    primarySurfaceId: 'cobblestone',
    themePhrase: 'Crisp top-down 2-D limestone courtyard with gentle garden borders',
    surfaceType: 'dressed flat courtyard flagstones',
    acoustics: { reverbDecaySec: 0.72, helmholtzHz: 138, absorptionAlpha: 0.16, dopplerFactor: 0.97 },
    visuals: { fogDensity: 0.015, skyColor: '#69B3E7', horizonColor: '#F4DFB6', scenery: ['stone_fountain', 'poodle_topiary', 'terracotta_planter'], ambientLight: 0.94 },
    narrativeSeed: 'Clean overhead 2-D pavilion where footsteps ring brightly on stone.',
  },
];
