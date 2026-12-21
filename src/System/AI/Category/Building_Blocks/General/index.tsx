/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  getBuildingBlocksCatalog,
  getTarcistRampSpecs,
  getObstacleRegistryByArena,
  BuildingBlocksCatalog,
} from '@/src/System/Building_Blocks/General';
import {
  manageDoorProximityAI,
  calculateDoorSpatialPan,
  getWorldAreaBoundsAI,
  checkWorldBoundaryCollisionAI,
  evaluateObstacleProximityAI,
  isPositionBlockedByObstacleAI,
  evaluateTarcistRampAI,
  ObstacleSpatialAIReport,
  TarcistRampAIStatus,
  WorldBounds,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/General';

export interface StructuralEnvironmentAnalysis {
  area: string;
  level: 'Floor' | 'Sky' | 'Cellar';
  worldBounds: WorldBounds;
  rampStatus: TarcistRampAIStatus;
  obstaclesReport: ObstacleSpatialAIReport;
  catalogSummary: {
    obstaclesCount: number;
    tilesCount: number;
    bricksCount: number;
    cellarWarpDepthFeet: number;
    skyRampWidthFeet: number;
  };
  safetyAdvisory: string;
}

/**
 * Primary System AI Evaluator for Architectural Building Blocks.
 * Combines world bounds, deepened 50ft Cellar & 19.5ft Sky Tarcist ramps,
 * obstacle & exterior mirror proximity, and door proximity AI.
 */
export const analyzeStructuralEnvironmentAI = (
  state: GameState,
  alertRadiusFeet: number = 40
): StructuralEnvironmentAnalysis => {
  const level = (state.level || 'Floor') as 'Floor' | 'Sky' | 'Cellar';
  const worldBounds = getWorldAreaBoundsAI(state.area);
  const rampStatus = evaluateTarcistRampAI(state);
  const obstaclesReport = evaluateObstacleProximityAI(state, alertRadiusFeet);
  const catalog: BuildingBlocksCatalog = getBuildingBlocksCatalog();

  let safetyAdvisory = 'Architectural clearance nominal.';
  if (obstaclesReport.isNearCellarExteriorMirror && obstaclesReport.mirrorDistanceFeet !== null) {
    safetyAdvisory = `Near Cellar Ramp exterior 20x20 square mirror on blue and black triangular wall (${obstaclesReport.mirrorDistanceFeet}ft away at X20 Y1340-1360).`;
  } else if (rampStatus.inTarcistWarpZone) {
    safetyAdvisory = rampStatus.guidanceCue;
  } else if (obstaclesReport.nearestObstacle && obstaclesReport.nearestObstacle.distanceFeet <= 10) {
    safetyAdvisory = `Close to ${obstaclesReport.nearestObstacle.obstacle.id} (${obstaclesReport.nearestObstacle.distanceFeet}ft ${obstaclesReport.nearestObstacle.relativeDirection}).`;
  }

  return {
    area: state.area,
    level,
    worldBounds,
    rampStatus,
    obstaclesReport,
    catalogSummary: {
      obstaclesCount: catalog.obstaclesCount,
      tilesCount: catalog.tilesCount,
      bricksCount: catalog.bricksCount,
      cellarWarpDepthFeet: catalog.ramps.CellarRamp.depthFeet,
      skyRampWidthFeet: catalog.ramps.SkyRamp.widthFeet,
    },
    safetyAdvisory,
  };
};

export {
  getBuildingBlocksCatalog,
  getTarcistRampSpecs,
  getObstacleRegistryByArena,
  manageDoorProximityAI,
  calculateDoorSpatialPan,
  getWorldAreaBoundsAI,
  checkWorldBoundaryCollisionAI,
  evaluateObstacleProximityAI,
  isPositionBlockedByObstacleAI,
  evaluateTarcistRampAI,
};
