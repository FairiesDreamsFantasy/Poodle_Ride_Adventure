/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../Types';

export const URBAN_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'urban_cobble_boulevard',
    name: 'Heritage Limestone Square & Promenade',
    category: 'Urban',
    subcategory: 'Urban',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Hybrid',
    dimensions: { width: 1600, height: 2200, laneCount: 3, laneWidthFeet: 18 },
    isOutdoor: true,
    material: 'Concrete',
    primarySurfaceId: 'cobblestone',
    themePhrase: 'Historic sunlit cobblestone piazza with ornate streetlamps',
    surfaceType: 'weathered granite cobblestone plaza',
    acoustics: { reverbDecaySec: 1.08, helmholtzHz: 110, absorptionAlpha: 0.14, dopplerFactor: 0.95 },
    visuals: { fogDensity: 0.02, skyColor: '#457B9D', horizonColor: '#F1FAEE', scenery: ['cobble_arch', 'iron_lantern', 'flower_cart'], ambientLight: 0.9 },
    narrativeSeed: 'Crisp civic square balancing open plaza riding with clean avenue lanes.',
  },
];
