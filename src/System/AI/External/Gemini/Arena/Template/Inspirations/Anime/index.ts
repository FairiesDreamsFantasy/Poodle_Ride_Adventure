/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const ANIME_INSPIRATION_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'insp_anime_sakura_station',
    name: 'Spring Petal Breeze Esplanade',
    category: 'Inspirations',
    subcategory: 'Anime',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Hybrid',
    dimensions: { width: 1600, height: 2600, laneCount: 3, laneWidthFeet: 16 },
    isOutdoor: true,
    material: 'Concrete',
    primarySurfaceId: 'concrete',
    themePhrase: 'Sun-dappled blossom walkway beside clear azure sky',
    surfaceType: 'sunlit station esplanade paving with scattered petals',
    acoustics: { reverbDecaySec: 0.78, helmholtzHz: 132, absorptionAlpha: 0.19, dopplerFactor: 0.96 },
    visuals: { fogDensity: 0.015, skyColor: '#4CC9F0', horizonColor: '#FFCCD5', scenery: ['blossom_tree', 'wooden_rail', 'breeze_pennant'], ambientLight: 0.96 },
    narrativeSeed: 'Nostalgic spring walkway inspired by hand-painted animation backgrounds.',
  },
];
