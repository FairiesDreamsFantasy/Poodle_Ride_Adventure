/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_RAINBOW_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_rainbow_prism_terrace',
    name: 'Iridescent Prism Terrace',
    category: 'Simple',
    subcategory: 'Rainbow',
    renderStyle: 'Rainbow',
    movementMode: 'Exploratory',
    dimensions: { width: 2200, height: 1400 },
    isOutdoor: true,
    material: 'CeramicTile',
    primarySurfaceId: 'ceramic_tile',
    themePhrase: 'Seven-band prismatic light arc over glazed rainbow courtyard tiles',
    surfaceType: 'sun-warmed glazed prism ceramic tiles',
    acoustics: { reverbDecaySec: 1.15, helmholtzHz: 148, absorptionAlpha: 0.11, dopplerFactor: 0.95 },
    visuals: { fogDensity: 0.01, skyColor: '#2EC4B6', horizonColor: '#FFBF69', scenery: ['spectrum_arch', 'prism_pillar', 'meadow_garland'], ambientLight: 0.98 },
    narrativeSeed: 'Radiant prismatic pavilion inspired by Zion sunbeams after rain.',
  },
];
