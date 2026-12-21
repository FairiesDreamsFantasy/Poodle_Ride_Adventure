/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const IDRENS_LITERATURE_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'insp_idrens_storybook_hearth',
    name: 'Picture-Book Manor Library Lawn',
    category: 'Inspirations',
    subcategory: 'Idrens_Literature',
    renderStyle: '2-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1320, height: 1120 },
    isOutdoor: false,
    material: 'Carpet',
    primarySurfaceId: 'carpet',
    substrateSurfaceId: 'hardwood',
    substrateCoupling: 0.28,
    themePhrase: 'Warm bedtime story study with plush emerald reading rug',
    surfaceType: 'plush story-rug layered over antique manor oak planks',
    acoustics: { reverbDecaySec: 0.54, helmholtzHz: 102, absorptionAlpha: 0.52, dopplerFactor: 0.95 },
    visuals: { fogDensity: 0.008, skyColor: '#22333B', horizonColor: '#EAE0D5', scenery: ['tall_bookshelf', 'reading_lamp', 'quill_desk'], ambientLight: 0.85 },
    narrativeSeed: 'Beloved idren story-world built around quiet cozy reading nooks.',
  },
];
