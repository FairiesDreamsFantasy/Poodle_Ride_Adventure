/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_SIMULATED_3D_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_sim3d_horizon_promenade',
    name: 'Horizon Perspective Promenade',
    category: 'Simple',
    subcategory: 'Simulated_3-D',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1800, height: 2400 },
    isOutdoor: true,
    material: 'Concrete',
    primarySurfaceId: 'concrete',
    themePhrase: 'Simulated 3-D foreshortened boardwalk overlooking azure cliffs',
    surfaceType: 'brushed architectural concrete walkway',
    acoustics: { reverbDecaySec: 0.88, helmholtzHz: 118, absorptionAlpha: 0.14, dopplerFactor: 0.96 },
    visuals: { fogDensity: 0.02, skyColor: '#3A86FF', horizonColor: '#FFD6A5', scenery: ['perspective_lamp', 'cypress_row', 'sun_arch'], ambientLight: 0.92 },
    narrativeSeed: 'Deep receding vanishing-point promenade crafted for dramatic poodle strides.',
  },
];
