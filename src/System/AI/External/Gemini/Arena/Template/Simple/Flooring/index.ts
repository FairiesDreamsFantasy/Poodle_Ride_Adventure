/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_FLOORING_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_flooring_layered_atelier',
    name: 'Layered Parlor Flooring Studio',
    category: 'Simple',
    subcategory: 'Flooring',
    renderStyle: 'Flooring',
    movementMode: 'Exploratory',
    dimensions: { width: 1350, height: 1050 },
    isOutdoor: false,
    material: 'Rug',
    primarySurfaceId: 'rug',
    substrateSurfaceId: 'hardwood',
    substrateCoupling: 0.34,
    themePhrase: 'Multi-layer woven manor rugs over warm oak hardwood panels',
    surfaceType: 'woven Persian-style parlor rug over oak hardwood subfloor',
    acoustics: { reverbDecaySec: 0.62, helmholtzHz: 104, absorptionAlpha: 0.44, dopplerFactor: 0.96 },
    visuals: { fogDensity: 0.008, skyColor: '#3D2B1F', horizonColor: '#E6CCB2', scenery: ['woven_rug', 'oak_wainscoting', 'brass_sconce'], ambientLight: 0.86 },
    narrativeSeed: 'Showcase of realistic rug fiber friction coupled with hardwood resonance.',
  },
];
