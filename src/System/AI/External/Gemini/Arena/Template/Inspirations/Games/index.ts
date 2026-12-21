/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const GAMES_INSPIRATION_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'insp_games_classic_arcade_track',
    name: 'Emerald Ribbon Time-Trial Course',
    category: 'Inspirations',
    subcategory: 'Games',
    renderStyle: 'Pixelated',
    movementMode: 'Path',
    dimensions: { width: 48, height: 4800, laneCount: 3, laneWidthFeet: 16 },
    isOutdoor: true,
    material: 'CeramicTile',
    primarySurfaceId: 'ceramic_tile',
    themePhrase: 'Classic retro three-lane checkered courtyard sprint',
    surfaceType: 'checkered terracotta & emerald glazed track tiles',
    acoustics: { reverbDecaySec: 0.74, helmholtzHz: 162, absorptionAlpha: 0.15, dopplerFactor: 0.97 },
    visuals: { fogDensity: 0.01, skyColor: '#0077B6', horizonColor: '#90E0EF', scenery: ['checkered_gate', 'palm_post', 'ribbon_marker'], ambientLight: 0.97 },
    narrativeSeed: 'Tactile three-lane course honoring classic arcade adventure rides.',
  },
];
