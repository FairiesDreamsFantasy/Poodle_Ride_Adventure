/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../Types';

export const GARDEN_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'garden_zion_botanical',
    name: 'Zion Terraced Herb & Blossom Sanctuary',
    category: 'Garden',
    subcategory: 'Garden',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1850, height: 1450 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.25,
    themePhrase: 'Sunlit tropical botanical garden with lavender rows and stone birdbath',
    surfaceType: 'dew-kissed prairie grass over aromatic soil',
    acoustics: { reverbDecaySec: 0.42, helmholtzHz: 158, absorptionAlpha: 0.46, dopplerFactor: 0.98 },
    visuals: { fogDensity: 0.018, skyColor: '#2D6A4F', horizonColor: '#B7E4C7', scenery: ['botanical_arch', 'wind_chimes', 'herb_terrace'], ambientLight: 0.95 },
    narrativeSeed: 'Refreshed Zion botanical sanctuary where gravel pathways border spring turf.',
  },
];
