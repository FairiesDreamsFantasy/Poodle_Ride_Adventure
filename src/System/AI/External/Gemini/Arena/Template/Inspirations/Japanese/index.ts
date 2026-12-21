/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const JAPANESE_INSPIRATION_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'insp_japanese_tatami_engawa',
    name: 'Hinoki & Tatami Kyoto Veranda',
    category: 'Inspirations',
    subcategory: 'Japanese',
    renderStyle: '2-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1440, height: 960 },
    isOutdoor: false,
    material: 'Rug',
    primarySurfaceId: 'tatami',
    substrateSurfaceId: 'hardwood',
    substrateCoupling: 0.3,
    themePhrase: 'Woven rush tatami gallery opening onto serene moss stone garden',
    surfaceType: 'woven igusa rush tatami over hinoki cypress framing',
    acoustics: { reverbDecaySec: 0.68, helmholtzHz: 115, absorptionAlpha: 0.42, dopplerFactor: 0.96 },
    visuals: { fogDensity: 0.012, skyColor: '#2D6A4F', horizonColor: '#D8F3DC', scenery: ['shoji_screen', 'paper_lantern', 'koi_pond_edge'], ambientLight: 0.88 },
    narrativeSeed: 'Tranquil wooden gallery honoring warm tatami acoustic resonance.',
  },
];
