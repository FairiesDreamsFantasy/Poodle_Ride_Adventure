/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SCIENCE_FICTION_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'fiction_scifi_botanical_observatory',
    name: 'Orbital Botanical Greenhouse',
    category: 'Fiction',
    subcategory: 'Science_Fiction',
    renderStyle: '3-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1700, height: 1300 },
    isOutdoor: false,
    material: 'CeramicTile',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'slate',
    substrateCoupling: 0.2,
    themePhrase: 'Wholesome crystal-dome orbital conservatory with gentle solar chimes',
    surfaceType: 'solar-ceramic walkway tiles beside soft moss planters',
    acoustics: { reverbDecaySec: 1.4, helmholtzHz: 94, absorptionAlpha: 0.14, dopplerFactor: 0.94 },
    visuals: { fogDensity: 0.015, skyColor: '#0B132B', horizonColor: '#5BC0BE', scenery: ['glass_geodesic_dome', 'hologram_flowerbed', 'star_compass'], ambientLight: 0.9 },
    narrativeSeed: 'Family-friendly retro-futuristic conservatory filled with starlight ferns.',
  },
];
