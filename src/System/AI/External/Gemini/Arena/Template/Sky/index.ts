/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype, SkyTemplateProfile } from '../Types';

export const SKY_PROFILES: SkyTemplateProfile[] = [
  {
    id: 'sky_azure_dawn',
    name: 'Zion Azure Dawn',
    skyColor: '#2B5876',
    horizonColor: '#FFD194',
    fogDensity: 0.015,
    ambientLight: 0.94,
    timeOfDayLabel: 'Dawn',
    celestialBodies: ['rising_golden_sun', 'morning_cirrus'],
  },
  {
    id: 'sky_prism_midday',
    name: 'Caribbean Clear Midday',
    skyColor: '#0096C7',
    horizonColor: '#CAF0F8',
    fogDensity: 0.01,
    ambientLight: 1.0,
    timeOfDayLabel: 'Midday',
    celestialBodies: ['radiant_sun', 'tradewind_cumulus'],
  },
  {
    id: 'sky_amber_twilight',
    name: 'Manor Golden Dusk',
    skyColor: '#240046',
    horizonColor: '#FF9E00',
    fogDensity: 0.022,
    ambientLight: 0.82,
    timeOfDayLabel: 'Dusk',
    celestialBodies: ['amber_horizon_glow', 'evening_star'],
  },
];

export const SKY_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'sky_high_overlook_terrace',
    name: 'Blue Mountain Cloud Overlook',
    category: 'Sky',
    subcategory: 'Sky',
    renderStyle: 'Sky',
    movementMode: 'Exploratory',
    dimensions: { width: 2800, height: 1600 },
    isOutdoor: true,
    material: 'Stone',
    primarySurfaceId: 'slate',
    themePhrase: 'High panoramic slate overlook above sweeping tradewind clouds',
    surfaceType: 'wind-washed mountain slate promenade',
    acoustics: { reverbDecaySec: 0.52, helmholtzHz: 184, absorptionAlpha: 0.12, dopplerFactor: 0.99 },
    visuals: { fogDensity: 0.028, skyColor: '#0096C7', horizonColor: '#CAF0F8', scenery: ['cloud_sea', 'summit_compass', 'brass_telescope'], ambientLight: 0.98 },
    narrativeSeed: 'Exhilarating panoramic ridge with crisp high-altitude air propagation.',
  },
];
