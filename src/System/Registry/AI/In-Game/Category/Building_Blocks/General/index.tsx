/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { RASTA_MANOR_RAMPS, CELLAR_DOORWAY_SPEC, CELLAR_ENTRANCE_SQUARE_MIRROR } from '@/src/System/Building_Blocks/General';

export const BuildingBlocksAIRegistry = {
  id: 'System_AI_Building_Blocks_Registry',
  name: 'Architectural Building Blocks AI Registry',
  modules: [
    'Tiles',
    'Lighting',
    'Skylights',
    'Windows',
    'Walls_and_Barriers',
    'Doors',
    'World',
    'Obstacles',
    'Ramps',
  ],
  ramps: RASTA_MANOR_RAMPS,
  cellarDoorway: CELLAR_DOORWAY_SPEC,
  cellarExteriorSquareMirror: CELLAR_ENTRANCE_SQUARE_MIRROR,
};

export default BuildingBlocksAIRegistry;
