/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../Types';

export const POPULAR_CULTURE_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'popculture_retro_synth_boardwalk',
    name: 'Midnight Neon Vinyl Boardwalk',
    category: 'Popular_Culture',
    subcategory: 'Popular_Culture',
    renderStyle: 'Rainbow',
    movementMode: 'Exploratory',
    dimensions: { width: 1920, height: 1280 },
    isOutdoor: true,
    material: 'Hardwood',
    primarySurfaceId: 'hardwood',
    themePhrase: 'Golden-era sound-system plaza with warm oak stage boardwalk',
    surfaceType: 'seasoned teak & oak acoustic boardwalk planks',
    acoustics: { reverbDecaySec: 0.96, helmholtzHz: 96, absorptionAlpha: 0.22, dopplerFactor: 0.96 },
    visuals: { fogDensity: 0.02, skyColor: '#10002B', horizonColor: '#E0AAFF', scenery: ['vinyl_pavilion', 'equalizer_arch', 'string_lights'], ambientLight: 0.89 },
    narrativeSeed: 'Musical boardwalk tribute blending classic turntable rhythms with oak timbre.',
  },
];
