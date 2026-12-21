/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Accessibility/Radar/index.tsx
 *
 * In-Game Spatial Radar Scanner.
 * Uses SpatialHashGrid and deterministic quickSort to report nearby
 * obstacles, collectible coins, and track boundaries/lanes within range.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import {
  CourseGraphEngine,
  LANE_WIDTH_FEET,
  clampLaneIndex,
  laneToLabel,
  laneToNumber,
  type PathLaneIndex,
} from '@/src/System/Engine/Computer_Science/Course_Graph';
import { SortingAndSearching } from '@/src/System/Engine/Computer_Science/Algorithms';
import { SpatialHashGrid } from '@/src/System/Engine/Computer_Science/Data_Structures';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { evaluateObstacleProximityAI } from '@/src/System/AI/In-Game/Category/Building_Blocks/Obstacles/General';
import { SmartArenaRamDisk } from '@/src/System/AI/External/Gemini/Smart_Arenas/RamDisk';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';
import { RaycastingEngine } from '@/src/System/Engine/Mathematics/Geometry/Raycasting';

import {
  CELLAR_DOOR_Y,
  CELLAR_EXTERIOR_MIRROR_X,
  CELLAR_EXTERIOR_MIRROR_Y_MIN,
  CELLAR_EXTERIOR_MIRROR_Y_MAX,
  CELLAR_B1_WARP_Y_MAX,
  FOYER_FLOOR_WARP_Y_MIN,
  FOYER_FLOOR_WARP_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';

export type RadarHorizon = 'Immediate' | 'Near' | 'Mid-Range' | 'Far';

export interface RadarDetection {
  id: string;
  kind: 'Obstacle' | 'Coin' | 'Boundary' | 'Milestone';
  label: string;
  x: number;
  y: number;
  distanceFeet: number;
  bearingDeg: number;
  horizon: RadarHorizon;
  lane?: PathLaneIndex;
  etaSeconds: number | null;
}

export interface RadarScanReport {
  area: string;
  riderX: number;
  riderY: number;
  activeLane: PathLaneIndex | null;
  detections: RadarDetection[];
  summaryText: string;
}

function classifyHorizon(distanceFeet: number): RadarHorizon {
  if (distanceFeet <= 25) return 'Immediate';
  if (distanceFeet <= 100) return 'Near';
  if (distanceFeet <= 350) return 'Mid-Range';
  return 'Far';
}

function bearingBetween(dx: number, dy: number): number {
  const rad = Math.atan2(dx, dy);
  return ((Math.round((rad * 180) / Math.PI) % 360) + 360) % 360;
}

export class InGameRadarScanner {
  public static projectTrajectory(
    state: GameState,
    secondsAhead: number = 2
  ): { x: number; y: number; distanceFeet: number } {
    const rad = (state.rotation * Math.PI) / 180;
    const speed = Math.max(0, state.speed || state.targetSpeed || 0);
    const distanceFeet = speed * secondsAhead;
    return {
      x: state.gridX + Math.sin(rad) * distanceFeet,
      y: state.gridY + Math.cos(rad) * distanceFeet,
      distanceFeet,
    };
  }

  public static scan(state: GameState, rangeFeet: number = 500): RadarScanReport {
    const { area, gridX, gridY, speed, obstacles, coins } = state;
    const seg = CourseGraphEngine.getSegment(area);
    const isTrack = CourseGraphEngine.isTrackSegment(area);
    const activeLane: PathLaneIndex | null = isTrack ? clampLaneIndex(state.currentLane ?? 0) : null;
    const safeSpeed = speed > 0.1 ? speed : null;

    const spatialGrid = new SpatialHashGrid<RadarDetection>(Math.max(50, Math.round(rangeFeet / 5)));

    // 1. Index collectible coins in current area
    const hasSpine = CourseGraphEngine.hasDistanceSpine(area);
    const riderS = state.pathDistanceFeet ?? 0;
    for (const coin of coins || []) {
      if (coin.area !== area || coin.collected) continue;
      let dist: number;
      let coinLane: PathLaneIndex | undefined;
      let dx = coin.x - gridX;
      let dy = coin.y - gridY;

      if (hasSpine && typeof (coin as any).pathDistanceFeet === 'number') {
        dist = Math.abs((coin as any).pathDistanceFeet - riderS);
        coinLane = typeof (coin as any).lane === 'number' ? clampLaneIndex((coin as any).lane) : undefined;
      } else {
        dist = Math.hypot(dx, dy);
        if (seg && seg.isTrackSegment && !hasSpine) {
          const center = seg.dynamicCenterline
            ? seg.dynamicCenterline(seg.axis === 'X' ? coin.x : coin.y)
            : seg.centerCoord;
          const offset = seg.axis === 'X' ? center - coin.y : coin.x - center;
          coinLane = clampLaneIndex(Math.round(offset / LANE_WIDTH_FEET));
        }
      }
      if (dist > rangeFeet) continue;

      const detection: RadarDetection = {
        id: coin.id,
        kind: 'Coin',
        label: `Coin (${coin.value} pts${coinLane !== undefined ? `, ${laneToLabel(coinLane)}` : ''})`,
        x: coin.x,
        y: coin.y,
        distanceFeet: Math.round(dist),
        bearingDeg: bearingBetween(dx, dy),
        horizon: classifyHorizon(dist),
        lane: coinLane,
        etaSeconds: safeSpeed ? Number((dist / safeSpeed).toFixed(1)) : null,
      };
      spatialGrid.insert(detection);
    }

    // 2. Index active course obstacles ahead
    if (CourseGraphEngine.hasDistanceSpine(area)) {
      const s = state.pathDistanceFeet ?? 0;
      for (const obs of obstacles || []) {
        if (obs.isJumped) continue;
        const dist = Math.abs(obs.distance - s);
        if (dist > rangeFeet) continue;
        const obsPose = CourseGraphEngine.advanceAlongPath(area, obs.distance, 0, activeLane ?? 0).pose;
        const dx = obsPose.x - gridX;
        const dy = obsPose.y - gridY;
        const detection: RadarDetection = {
          id: obs.id || `obs-${obs.distance}`,
          kind: 'Obstacle',
          label: `${obs.type || 'Obstacle'} ahead (${Math.round(dist)}ft along track)`,
          x: obsPose.x,
          y: obsPose.y,
          distanceFeet: Math.round(dist),
          bearingDeg: bearingBetween(dx, dy),
          horizon: classifyHorizon(dist),
          etaSeconds: safeSpeed ? Number((dist / safeSpeed).toFixed(1)) : null,
        };
        spatialGrid.insert(detection);
      }
    } else {
      for (const obs of obstacles || []) {
        if (obs.isJumped) continue;
        const obsX = seg?.axis === 'X' ? obs.distance : gridX;
        const obsY = seg?.axis === 'X' ? gridY : obs.distance;
        const dx = obsX - gridX;
        const dy = obsY - gridY;
        const dist = Math.hypot(dx, dy);
        if (dist > rangeFeet) continue;

        const detection: RadarDetection = {
          id: obs.id || `obs-${obs.distance}`,
          kind: 'Obstacle',
          label: `${obs.type || 'Obstacle'} ahead`,
          x: obsX,
          y: obsY,
          distanceFeet: Math.round(dist),
          bearingDeg: bearingBetween(dx, dy),
          horizon: classifyHorizon(dist),
          etaSeconds: safeSpeed ? Number((dist / safeSpeed).toFixed(1)) : null,
        };
        spatialGrid.insert(detection);
      }
    }

    // 2b. Index architectural obstacles & Tarcist landmarks via Building_Blocks AI
    const obstacleAI = evaluateObstacleProximityAI(state, rangeFeet);
    for (const det of obstacleAI.nearbyObstacles) {
      const cx = (det.obstacle.xMin + det.obstacle.xMax) / 2;
      const cy = (det.obstacle.yMin + det.obstacle.yMax) / 2;
      spatialGrid.insert({
        id: `bb-${det.obstacle.id}`,
        kind: 'Obstacle',
        label:
          det.obstacle.id === 'cellar_entrance_square_mirror'
            ? 'Cellar Entrance Exterior 20x20 Square Mirror on Blue/Black Triangular Wall (X20, Y1340-1360)'
            : `${det.obstacle.id.replace(/_/g, ' ')} (${det.relativeDirection})`,
        x: cx,
        y: cy,
        distanceFeet: Math.round(det.distanceFeet),
        bearingDeg: bearingBetween(cx - gridX, cy - gridY),
        horizon: classifyHorizon(det.distanceFeet),
        etaSeconds: safeSpeed ? Number((det.distanceFeet / safeSpeed).toFixed(1)) : null,
      });
    }

    if (area === 'Foyer' && (!state.level || state.level === 'Floor')) {
      const landmarks = [
        { id: 'foyer-cellar-door', label: 'Cellar Ramp Entrance Doorway (16ft, 50ft Tarcist ahead)', x: 10, y: CELLAR_DOOR_Y },
        {
          id: 'foyer-cellar-mirror',
          label: 'Exterior 20x20 Square Mirror on Blue/Black Triangular Cellar Ramp Wall',
          x: CELLAR_EXTERIOR_MIRROR_X,
          y: (CELLAR_EXTERIOR_MIRROR_Y_MIN + CELLAR_EXTERIOR_MIRROR_Y_MAX) / 2,
        },
        {
          id: 'foyer-sky-ramp',
          label: 'Sky Ramp 19.5ft Tarcist Entrance',
          x: 10,
          y: (FOYER_FLOOR_WARP_Y_MIN + FOYER_FLOOR_WARP_Y_MAX) / 2,
        },
      ];
      for (const lm of landmarks) {
        const d = Math.hypot(lm.x - gridX, lm.y - gridY);
        if (d <= rangeFeet) {
          spatialGrid.insert({
            id: lm.id,
            kind: 'Milestone',
            label: lm.label,
            x: lm.x,
            y: lm.y,
            distanceFeet: Math.round(d),
            bearingDeg: bearingBetween(lm.x - gridX, lm.y - gridY),
            horizon: classifyHorizon(d),
            etaSeconds: safeSpeed ? Number((d / safeSpeed).toFixed(1)) : null,
          });
        }
      }
    } else if (area === 'Cellar') {
      const d = Math.hypot(10 - gridX, CELLAR_B1_WARP_Y_MAX - gridY);
      if (d <= rangeFeet) {
        spatialGrid.insert({
          id: 'cellar-ramp-exit',
          kind: 'Milestone',
          label: 'Indigo Cellar Ramp Landing (50ft Tarcist to Floor Foyer)',
          x: 10,
          y: CELLAR_B1_WARP_Y_MAX,
          distanceFeet: Math.round(d),
          bearingDeg: bearingBetween(10 - gridX, CELLAR_B1_WARP_Y_MAX - gridY),
          horizon: classifyHorizon(d),
          etaSeconds: safeSpeed ? Number((d / safeSpeed).toFixed(1)) : null,
        });
      }
    }

    // 2c. Index Smart Arena hotspots, doorways, and sector portals in AI-Generated areas
    if (area === 'AIGeneratedLevel' || area.startsWith('ai_gen_')) {
      const activeArena = SmartArenaRamDisk.getActiveArena();
      const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(area, activeArena);
      if (geom) {
        for (const arch of geom.doorways) {
          const ax = (arch.x1 + arch.x2) * 0.5;
          const ay = (arch.y1 + arch.y2) * 0.5;
          const d = Math.hypot(ax - gridX, ay - gridY);
          if (d <= rangeFeet) {
            spatialGrid.insert({
              id: arch.id,
              kind: 'Milestone',
              label: arch.label,
              x: ax,
              y: ay,
              distanceFeet: Math.round(d),
              bearingDeg: bearingBetween(ax - gridX, ay - gridY),
              horizon: classifyHorizon(d),
              etaSeconds: safeSpeed ? Number((d / safeSpeed).toFixed(1)) : null,
            });
          }
        }
        for (const portal of geom.portals) {
          const px = (portal.x1 + portal.x2) * 0.5;
          const py = (portal.y1 + portal.y2) * 0.5;
          const d = Math.hypot(px - gridX, py - gridY);
          if (d <= rangeFeet) {
            spatialGrid.insert({
              id: portal.id,
              kind: 'Milestone',
              label: portal.label,
              x: px,
              y: py,
              distanceFeet: Math.round(d),
              bearingDeg: bearingBetween(px - gridX, py - gridY),
              horizon: classifyHorizon(d),
              etaSeconds: safeSpeed ? Number((d / safeSpeed).toFixed(1)) : null,
            });
          }
        }
      }
      for (const spot of activeArena?.hotspots || []) {
        const dx = spot.x - gridX;
        const dy = spot.y - gridY;
        const d = Math.hypot(dx, dy);
        if (d <= rangeFeet) {
          spatialGrid.insert({
            id: `ai-hotspot-${spot.x}-${spot.y}-${spot.type}`,
            kind: 'Milestone',
            label: `${spot.type.replace(/_/g, ' ')} hotspot`,
            x: spot.x,
            y: spot.y,
            distanceFeet: Math.round(d),
            bearingDeg: bearingBetween(dx, dy),
            horizon: classifyHorizon(d),
            etaSeconds: safeSpeed ? Number((d / safeSpeed).toFixed(1)) : null,
          });
        }
      }
    }

    const nearby = spatialGrid.queryRadius(gridX, gridY, rangeFeet);

    // 3. Add track endpoint milestone or arena wall proximity via RaycastingEngine
    if (CourseGraphEngine.hasDistanceSpine(area)) {
      const trackLen = CourseGraphEngine.getTrackLengthFeet(area) ?? PlaceResolverGeneralEngine.getDimensions(area).height;
      const s = state.pathDistanceFeet ?? 0;
      const rem = Math.max(0, trackLen - s);
      const endPose = CourseGraphEngine.advanceAlongPath(area, trackLen, 0, 0).pose;
      nearby.push({
        id: `${area}-goal`,
        kind: 'Milestone',
        label: `${seg?.name || area} Goal Gate`,
        x: endPose.x,
        y: endPose.y,
        distanceFeet: Math.round(rem),
        bearingDeg: Math.round(endPose.bearingDeg),
        horizon: classifyHorizon(rem),
        lane: activeLane ?? 0,
        etaSeconds: safeSpeed ? Number((rem / safeSpeed).toFixed(1)) : null,
      });
    } else if (seg && seg.isTrackSegment) {
      const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY, state.pathDistanceFeet);
      if (progress) {
        const goalX = seg.axis === 'X' ? (seg.goalZoneStart ?? gridX) : seg.centerCoord;
        const goalY = seg.axis === 'X' ? seg.centerCoord : (seg.goalZoneStart ?? gridY);
        nearby.push({
          id: `${area}-goal`,
          kind: 'Milestone',
          label: `${seg.name} end gate`,
          x: goalX,
          y: goalY,
          distanceFeet: Math.round(progress.remainingFeet),
          bearingDeg: seg.bearingDeg,
          horizon: classifyHorizon(progress.remainingFeet),
          lane: activeLane ?? 0,
          etaSeconds: safeSpeed ? Number((progress.remainingFeet / safeSpeed).toFixed(1)) : null,
        });
      }
    } else {
      const dims = PlaceResolverGeneralEngine.getDimensions(area);
      const dirVec = RaycastingEngine.computeHeadingUnitVector(state.rotation, state.direction);
      const boundsHit = RaycastingEngine.intersectRayBounds2D(
        { origin: { x: gridX, y: gridY }, direction: dirVec },
        dims.width,
        dims.height
      );
      const minWallDist = boundsHit.hit ? boundsHit.distance : dims.width;
      const wallLabel = boundsHit.wallEdge ? `${boundsHit.wallEdge} perimeter wall` : `${state.direction} boundary`;

      nearby.push({
        id: `${area}-forward-wall`,
        kind: 'Boundary',
        label: wallLabel,
        x: boundsHit.point?.x ?? gridX + dirVec.x * minWallDist,
        y: boundsHit.point?.y ?? gridY + dirVec.y * minWallDist,
        distanceFeet: Math.round(minWallDist),
        bearingDeg: ((Math.round(state.rotation) % 360) + 360) % 360,
        horizon: classifyHorizon(minWallDist),
        etaSeconds: safeSpeed ? Number((minWallDist / safeSpeed).toFixed(1)) : null,
      });
    }

    const detections = SortingAndSearching.quickSort(nearby, (a, b) => a.distanceFeet - b.distanceFeet);

    const lanePart =
      activeLane !== null
        ? ` Active lane: Lane ${laneToNumber(activeLane)} of 3 (${laneToLabel(activeLane)}, 5 feet wide).`
        : '';

    const topItems = detections
      .slice(0, 3)
      .map((d) => `${d.label} at ${d.distanceFeet} feet (${d.horizon})`)
      .join('; ');

    const summaryText =
      detections.length > 0
        ? `Radar scan in ${area}:${lanePart} Nearest: ${topItems}.`
        : `Radar scan in ${area}:${lanePart} Path clear within ${rangeFeet} feet.`;

    return {
      area,
      riderX: Math.round(gridX),
      riderY: Math.round(gridY),
      activeLane,
      detections,
      summaryText,
    };
  }
}
