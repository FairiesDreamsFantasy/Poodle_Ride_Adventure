/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export { FLOORING_REGISTRY } from './Flooring';
export * from './Flooring/Carpet';
export * from './Flooring/Rugs';
export * from './Ceiling';
export * from './Obstacles/ObstacleManager';
export * from './Obstacles/ObstacleRenderer';
export * from './Obstacles/General';
export * from './BlocksConstants';
export * from './Bricks';
export * from './Tiles';
export * from './Walls_and_Barriers';
export type { WallSegment2D } from './Walls_and_Barriers';
export * from './Doors';
export * from './Ramps';
export * from './Doorways';
export * from './Windows';
export * from './Skylights';
export * from './Lighting';
export * from './Elevators';
export * from './Stairways';
export * from './Assembly';
export * from './Python';
export {
  BUILDING_BLOCKS_CATALOG,
  getBuildingBlocksCatalog,
  getTarcistRampSpecs,
  getObstacleRegistryByArena,
} from './General';
