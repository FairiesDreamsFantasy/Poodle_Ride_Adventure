/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  ArenaObstacle,
  CELLAR_ENTRANCE_SQUARE_MIRROR,
  getObstaclesForArena,
} from '@/src/System/Building_Blocks/Obstacles/General';

export interface ObstacleProximityDetection {
  obstacle: ArenaObstacle;
  distanceFeet: number;
  isWithinAlertRadius: boolean;
  relativeDirection: 'North' | 'South' | 'East' | 'West' | 'Adjacent';
}

export interface ObstacleSpatialAIReport {
  area: string;
  level: 'Floor' | 'Sky' | 'Cellar';
  totalAreaObstacles: number;
  nearestObstacle: ObstacleProximityDetection | null;
  nearbyObstacles: ObstacleProximityDetection[];
  isNearCellarExteriorMirror: boolean;
  mirrorDistanceFeet: number | null;
  mirrorDescription: string | null;
}

const computePointToBoxDistance = (x: number, y: number, obs: ArenaObstacle): number => {
  const dx = x < obs.xMin ? obs.xMin - x : x > obs.xMax ? x - obs.xMax : 0;
  const dy = y < obs.yMin ? obs.yMin - y : y > obs.yMax ? y - obs.yMax : 0;
  return Number(Math.hypot(dx, dy).toFixed(2));
};

const computeBearingLabel = (
  x: number,
  y: number,
  obs: ArenaObstacle
): 'North' | 'South' | 'East' | 'West' | 'Adjacent' => {
  const cx = (obs.xMin + obs.xMax) / 2;
  const cy = (obs.yMin + obs.yMax) / 2;
  const dx = cx - x;
  const dy = cy - y;
  if (Math.hypot(dx, dy) < 1.5) return 'Adjacent';
  if (Math.abs(dy) >= Math.abs(dx)) {
    return dy >= 0 ? 'North' : 'South';
  }
  return dx >= 0 ? 'East' : 'West';
};

export const evaluateObstacleProximityAI = (
  state: GameState,
  alertRadiusFeet: number = 40
): ObstacleSpatialAIReport => {
  const level = (state.level || 'Floor') as 'Floor' | 'Sky' | 'Cellar';
  const areaObstacles = getObstaclesForArena(state.area, level);

  const detections: ObstacleProximityDetection[] = areaObstacles
    .map((obs) => {
      const distanceFeet = computePointToBoxDistance(state.gridX, state.gridY, obs);
      return {
        obstacle: obs,
        distanceFeet,
        isWithinAlertRadius: distanceFeet <= alertRadiusFeet,
        relativeDirection: computeBearingLabel(state.gridX, state.gridY, obs),
      };
    })
    .sort((a, b) => a.distanceFeet - b.distanceFeet);

  const nearbyObstacles = detections.filter((d) => d.isWithinAlertRadius);
  const nearestObstacle = detections[0] || null;

  let isNearCellarExteriorMirror = false;
  let mirrorDistanceFeet: number | null = null;
  let mirrorDescription: string | null = null;

  if (state.area === 'Foyer' && level === 'Floor') {
    const mirrorObs: ArenaObstacle = {
      id: CELLAR_ENTRANCE_SQUARE_MIRROR.id,
      area: 'Foyer',
      level: 'Floor',
      xMin: CELLAR_ENTRANCE_SQUARE_MIRROR.x,
      xMax: CELLAR_ENTRANCE_SQUARE_MIRROR.x,
      yMin: CELLAR_ENTRANCE_SQUARE_MIRROR.yMin,
      yMax: CELLAR_ENTRANCE_SQUARE_MIRROR.yMax,
      description: CELLAR_ENTRANCE_SQUARE_MIRROR.description,
      isWall: true,
    };
    mirrorDistanceFeet = computePointToBoxDistance(state.gridX, state.gridY, mirrorObs);
    if (mirrorDistanceFeet <= alertRadiusFeet) {
      isNearCellarExteriorMirror = true;
      mirrorDescription = CELLAR_ENTRANCE_SQUARE_MIRROR.description;
    }
  }

  return {
    area: state.area,
    level,
    totalAreaObstacles: areaObstacles.length,
    nearestObstacle,
    nearbyObstacles,
    isNearCellarExteriorMirror,
    mirrorDistanceFeet,
    mirrorDescription,
  };
};

export const isPositionBlockedByObstacleAI = (
  area: string,
  level: 'Floor' | 'Sky' | 'Cellar',
  nextX: number,
  nextY: number
): ArenaObstacle | null => {
  const obstacles = getObstaclesForArena(area, level);
  for (const obs of obstacles) {
    if (obs.isWall) {
      if (obs.xMin === obs.xMax && Math.abs(nextX - obs.xMin) <= 0.5 && nextY >= obs.yMin && nextY <= obs.yMax) {
        return obs;
      }
      if (obs.yMin === obs.yMax && Math.abs(nextY - obs.yMin) <= 0.5 && nextX >= obs.xMin && nextX <= obs.xMax) {
        return obs;
      }
    } else if (nextX >= obs.xMin && nextX <= obs.xMax && nextY >= obs.yMin && nextY <= obs.yMax) {
      return obs;
    }
  }
  return null;
};
