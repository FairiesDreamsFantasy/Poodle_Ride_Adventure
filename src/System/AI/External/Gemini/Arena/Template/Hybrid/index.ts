/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../Types';

export const HYBRID_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'hybrid_courtyard_to_causeway',
    name: 'Garden Courtyard & Emerald Bridleway',
    category: 'Hybrid',
    subcategory: 'Hybrid',
    renderStyle: 'Hybrid',
    movementMode: 'Hybrid',
    dimensions: { width: 2200, height: 3400, laneCount: 3, laneWidthFeet: 18 },
    isOutdoor: true,
    material: 'Rug',
    primarySurfaceId: 'rug',
    substrateSurfaceId: 'ceramic_tile',
    substrateCoupling: 0.28,
    themePhrase: 'Free-roam woven rug courtyard connected to a 3-lane garden track',
    surfaceType: 'woven garden runner rug transitioning into dressed flagstone lanes',
    acoustics: { reverbDecaySec: 0.92, helmholtzHz: 118, absorptionAlpha: 0.34, dopplerFactor: 0.96 },
    visuals: { fogDensity: 0.016, skyColor: '#0077B6', horizonColor: '#F6BD60', scenery: ['hybrid_archway', 'plaza_fountain', 'bridle_banner'], ambientLight: 0.94 },
    narrativeSeed: 'Hybrid sanctuary pairing leisurely courtyard circles with structured lane stretches.',
  },
];
