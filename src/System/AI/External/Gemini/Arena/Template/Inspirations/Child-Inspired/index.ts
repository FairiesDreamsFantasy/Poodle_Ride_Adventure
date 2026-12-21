/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const CHILD_INSPIRED_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'insp_child_inspired_chalk_playground',
    name: 'Rainbow Sidewalk Chalk Piazza',
    category: 'Inspirations',
    subcategory: 'Child-Inspired',
    renderStyle: 'Rainbow',
    movementMode: 'Exploratory',
    dimensions: { width: 1400, height: 1400 },
    isOutdoor: true,
    material: 'Concrete',
    primarySurfaceId: 'concrete',
    themePhrase: 'Playful hopscotch piazza with pastel chalk murals',
    surfaceType: 'sun-baked smooth concrete courtyard with woven play mats',
    acoustics: { reverbDecaySec: 0.65, helmholtzHz: 152, absorptionAlpha: 0.21, dopplerFactor: 0.97 },
    visuals: { fogDensity: 0.01, skyColor: '#56CFE1', horizonColor: '#FFD166', scenery: ['chalk_hopscotch', 'pinwheel_post', 'garden_bench'], ambientLight: 0.98 },
    narrativeSeed: 'Cheerful neighborhood courtyard full of bright pastel imagination.',
  },
];
