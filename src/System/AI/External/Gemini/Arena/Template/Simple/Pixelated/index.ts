/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_PIXELATED_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_pixelated_meadow',
    name: '8-Bit Clover Pixel Paddock',
    category: 'Simple',
    subcategory: 'Pixelated',
    renderStyle: 'Pixelated',
    movementMode: 'Exploratory',
    dimensions: { width: 1280, height: 960 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'grass',
    themePhrase: 'Crisp retro pixel meadow tiles with spring dew acoustics',
    surfaceType: 'pixel-art switchgrass turf over loamy soil',
    acoustics: { reverbDecaySec: 0.38, helmholtzHz: 175, absorptionAlpha: 0.42, dopplerFactor: 0.98 },
    visuals: { fogDensity: 0.01, skyColor: '#48A9E6', horizonColor: '#A7E8BD', scenery: ['pixel_oak', 'pixel_hedgerow', 'ribbon_post'], ambientLight: 0.96 },
    narrativeSeed: 'Charming square-tile sunlit meadow built for joyful poodle trots.',
  },
];
