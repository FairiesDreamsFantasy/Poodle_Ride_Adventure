/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_HYBRID_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_hybrid_pavilion_lane',
    name: 'Garden Plaza & Promenade Lane',
    category: 'Simple',
    subcategory: 'Hybrid',
    renderStyle: 'Hybrid',
    movementMode: 'Hybrid',
    dimensions: { width: 1800, height: 2800, laneCount: 3, laneWidthFeet: 16 },
    isOutdoor: true,
    material: 'Hardwood',
    primarySurfaceId: 'hardwood',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.22,
    themePhrase: 'Hybrid open atrium opening directly onto a cedar 3-lane track',
    surfaceType: 'sealed cedar plank deck over earth terraces',
    acoustics: { reverbDecaySec: 0.85, helmholtzHz: 112, absorptionAlpha: 0.25, dopplerFactor: 0.96 },
    visuals: { fogDensity: 0.018, skyColor: '#4EA8DE', horizonColor: '#FFE5D9', scenery: ['cedar_archway', 'lantern_lane', 'plaza_trellis'], ambientLight: 0.92 },
    narrativeSeed: 'Seamless transition between free-roam plaza exploration and swift lane runs.',
  },
];
