/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../Types';

export const PATH_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'path_cypress_canter_straight',
    name: 'Three-Lane Cypress Promenade Track',
    category: 'Path',
    subcategory: 'Path',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Path',
    dimensions: { width: 48, height: 4800, laneCount: 3, laneWidthFeet: 16 },
    isOutdoor: true,
    material: 'Dirt',
    primarySurfaceId: 'gravel',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.32,
    themePhrase: 'Crisp three-lane cypress avenue tuned for rhythmic gallop runs',
    surfaceType: 'packed golden quartz gravel over firm bridle loam',
    acoustics: { reverbDecaySec: 0.45, helmholtzHz: 146, absorptionAlpha: 0.32, dopplerFactor: 0.97 },
    visuals: { fogDensity: 0.014, skyColor: '#1D3557', horizonColor: '#F4A261', scenery: ['cypress_avenue', 'distance_post', 'ribbon_arch'], ambientLight: 0.95 },
    narrativeSeed: 'Dedicated 3-lane track spanning 4,800 linear feet for focused pace control.',
  },
];
