/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ArenaTemplateArchetype } from '../../Types';

export const SIMPLE_3D_TEMPLATES: ArenaTemplateArchetype[] = [
  {
    id: 'simple_3d_rotunda',
    name: 'Spherical Marble Rotunda',
    category: 'Simple',
    subcategory: '3-D',
    renderStyle: '3-D',
    movementMode: 'Exploratory',
    dimensions: { width: 1600, height: 1600 },
    isOutdoor: false,
    material: 'Marble',
    primarySurfaceId: 'marble',
    substrateSurfaceId: 'ceramic_tile',
    substrateCoupling: 0.18,
    themePhrase: 'True spherical-projection marble rotunda with dome acoustics',
    surfaceType: 'polished manor marble over ceramic foundation',
    acoustics: { reverbDecaySec: 1.95, helmholtzHz: 78, absorptionAlpha: 0.08, dopplerFactor: 0.94 },
    visuals: { fogDensity: 0.012, skyColor: '#1D3557', horizonColor: '#A8DADC', scenery: ['marble_column', 'celestial_oculus', 'brass_compass'], ambientLight: 0.88 },
    narrativeSeed: 'Luminous 3-D rotunda engineered with bright dome reflections.',
  },
];
