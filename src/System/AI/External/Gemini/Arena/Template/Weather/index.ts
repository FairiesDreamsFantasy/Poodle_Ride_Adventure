/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../Types';

export const WEATHER_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'weather_golden_mist_clearing',
    name: 'Sunshower Rainbow Mistral Clearing',
    category: 'Weather',
    subcategory: 'Weather',
    renderStyle: 'Rainbow',
    movementMode: 'Exploratory',
    dimensions: { width: 2100, height: 1500 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'mulch',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.3,
    themePhrase: 'Refreshing warm sunshower mist through fragrant pine mulch',
    surfaceType: 'dewy pine mulch clearing under rainbow drizzle',
    acoustics: { reverbDecaySec: 0.64, helmholtzHz: 126, absorptionAlpha: 0.48, dopplerFactor: 0.97 },
    visuals: { fogDensity: 0.045, skyColor: '#3D5A80', horizonColor: '#E0FBFC', scenery: ['mist_ribbon', 'rain_puddle_mirror', 'rainbow_arc'], ambientLight: 0.87 },
    narrativeSeed: 'Atmospheric microclimate clearing alive with soft rainfall damping.',
  },
];
