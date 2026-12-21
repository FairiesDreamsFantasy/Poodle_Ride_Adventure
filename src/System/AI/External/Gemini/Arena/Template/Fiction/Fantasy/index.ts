/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const FANTASY_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'fiction_fantasy_emerald_clover_glade',
    name: 'Fairies Dreams Emerald Glade',
    category: 'Fiction',
    subcategory: 'Fantasy',
    renderStyle: 'Simulated_3-D',
    movementMode: 'Exploratory',
    dimensions: { width: 2400, height: 1800 },
    isOutdoor: true,
    material: 'Grass',
    primarySurfaceId: 'grass',
    substrateSurfaceId: 'soil',
    substrateCoupling: 0.26,
    themePhrase: 'Wholesome storybook crystal brook and lantern meadow',
    surfaceType: 'soft velvet emerald grass over woodland loam',
    acoustics: { reverbDecaySec: 0.55, helmholtzHz: 142, absorptionAlpha: 0.45, dopplerFactor: 0.98 },
    visuals: { fogDensity: 0.025, skyColor: '#2B9348', horizonColor: '#D8F3DC', scenery: ['crystal_lantern', 'storybook_arch', 'glowing_fern'], ambientLight: 0.92 },
    narrativeSeed: 'Peaceful enchanted storybook glade designed for gentle poodle exploration.',
  },
];
