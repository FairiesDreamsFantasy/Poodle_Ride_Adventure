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
    for (const coin of coins || []) {
      if (coin.area !== area || coin.collected) continue;
      const dx = coin.x - gridX;
      const dy = coin.y - gridY;
      const dist = Math.hypot(dx, dy);
      if (dist > rangeFeet) continue;

      let coinLane: PathLaneIndex | undefined;
      if (seg && seg.isTrackSegment) {
        const center = seg.dynamicCenterline
          ? seg.dynamicCenterline(seg.axis === 'X' ? coin.x : coin.y)
          : seg.centerCoord;
        const offset = seg.axis === 'X' ? center - coin.y : coin.x - center;
        coinLane = clampLaneIndex(Math.round(offset / LANE_WIDTH_FEET));
      }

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

    const nearby = spatialGrid.queryRadius(gridX, gridY, rangeFeet);

    // 3. Add track endpoint milestone or arena wall proximity
    if (seg && seg.isTrackSegment) {
      const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY);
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
      const rad = (state.rotation * Math.PI) / 180;
      const sinR = Math.sin(rad);
      const cosR = Math.cos(rad);
      const wallCandidates: number[] = [];
      if (sinR > 1e-4) wallCandidates.push((dims.width - gridX) / sinR);
      if (sinR < -1e-4) wallCandidates.push((0 - gridX) / sinR);
      if (cosR > 1e-4) wallCandidates.push((dims.height - gridY) / cosR);
      if (cosR < -1e-4) wallCandidates.push((0 - gridY) / cosR);
      const minWallDist = wallCandidates.filter((d) => d >= 0).reduce((a, b) => Math.min(a, b), dims.width);

      nearby.push({
        id: `${area}-forward-wall`,
        kind: 'Boundary',
        label: `${state.direction} boundary`,
        x: gridX + sinR * minWallDist,
        y: gridY + cosR * minWallDist,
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
