/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_SKY_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_sky_cloud_deck',
    name: 'Nimbus Cloudtop Deck',
    category: 'Simple',
    subcategory: 'Sky',
    renderStyle: 'Sky',
    movementMode: 'Exploratory',
    dimensions: { width: 2600, height: 1400 },
    isOutdoor: true,
    material: 'Carpet',
    primarySurfaceId: 'carpet',
    substrateSurfaceId: 'slate',
    substrateCoupling: 0.16,
    themePhrase: 'High-altitude sunlit cirrus terrace with crisp wind chimes',
    surfaceType: 'soft woven sky-turf runner over slate struts',
    acoustics: { reverbDecaySec: 0.48, helmholtzHz: 196, absorptionAlpha: 0.36, dopplerFactor: 0.99 },
    visuals: { fogDensity: 0.032, skyColor: '#48CAE4', horizonColor: '#CAF0F8', scenery: ['cloud_terrace', 'wind_chime_mast', 'sun_dial'], ambientLight: 1.0 },
    narrativeSeed: 'Breezy sky sanctuary floating cleanly above sunlit cloud banks.',
  },
];
