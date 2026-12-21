/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../Types';

export const EXPLORATORY_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'exploratory_manor_rotunda_hall',
    name: 'Cedar & Ceramic Free-Roam Atrium',
    category: 'Exploratory',
    subcategory: 'Exploratory',
    renderStyle: '3-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1600, height: 1200 },
    isOutdoor: false,
    material: 'CeramicTile',
    primarySurfaceId: 'ceramic_tile',
    substrateSurfaceId: 'stone',
    substrateCoupling: 0.14,
    themePhrase: 'Full 360-degree exploratory manor hall inspired by Rasta-Manor',
    surfaceType: 'sunlit ceramic manor tile over dressed stone subfloor',
    acoustics: { reverbDecaySec: 1.55, helmholtzHz: 88, absorptionAlpha: 0.1, dopplerFactor: 0.95 },
    visuals: { fogDensity: 0.01, skyColor: '#264653', horizonColor: '#E9C46A', scenery: ['grand_archway', 'carpet_island', 'chandelier'], ambientLight: 0.9 },
    narrativeSeed: 'Open exploratory hall celebrating free navigation in every direction.',
  },
  {
    id: 'exploratory_grand_pasture',
    name: 'Clover & Limestone Open Pasture',
    category: 'Exploratory',
    subcategory: 'Exploratory',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Exploratory',
    dimensions: { width: 2400, height: 1800 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.25,
    themePhrase: 'Wide open free-roam meadow with shaded oak glades',
    surfaceType: 'deep spring pasture turf',
    acoustics: { reverbDecaySec: 0.4, helmholtzHz: 150, absorptionAlpha: 0.45, dopplerFactor: 0.98 },
    visuals: { fogDensity: 0.015, skyColor: '#48CAE4', horizonColor: '#D8F3DC', scenery: ['ancient_oak', 'limestone_gate', 'daisy_patch'], ambientLight: 0.96 },
    narrativeSeed: 'Expansive unobstructed meadow for joyous exploration at every gait.',
  },
];
