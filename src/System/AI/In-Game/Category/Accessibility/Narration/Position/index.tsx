/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Accessibility/Narration/Position/index.tsx
 *
 * Calibrated Position, Compass Bearing, and 3-Lane Telemetry Formatter.
 */

import type { Direction } from '@/src/types';
import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import {
  CourseGraphEngine,
  LANE_WIDTH_FEET,
  PATH_LANE_COUNT,
  clampLaneIndex,
  laneToLabel,
  laneToNumber,
} from '@/src/System/Engine/Computer_Science/Course_Graph';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { SmartArenaSectorGeometryEngine } from '@/src/System/AI/External/Gemini/Smart_Arenas/SectorGeometryEngine';

export function formatDistance(val: number, system: 'Imperial' | 'Metric' = 'Imperial'): string {
  const safeVal = Math.max(0, Number.isFinite(val) ? val : 0);
  const rounded = Math.round(safeVal);
  if (system === 'Metric') {
    const meters = safeVal * 0.3048;
    if (meters < 0.1) {
      const cm = Math.round(meters * 100);
      if (cm === 1) return '1 centimeter';
      return `${cm} centimeters`;
    }
    return `${meters.toFixed(2)} meters`;
  }

  if (rounded === 0) {
    if (safeVal > 0) {
      const inches = Math.round(safeVal * 12);
      if (inches === 1) return '1 inch';
      if (inches > 0) return `${inches} inches`;
    }
    return '0 feet';
  }
  if (rounded === 1) {
    return '1 Foot';
  }
  return `${rounded} feet`;
}

export function formatCompassBearing(rotationDeg: number, direction: Direction, includeDegrees: boolean = false): string {
  if (!includeDegrees) return direction;
  const norm = ((Math.round(rotationDeg) % 360) + 360) % 360;
  return `${direction} (${norm} degrees)`;
}

export function formatLaneStatus(state: GameState): string {
  const seg = CourseGraphEngine.getSegment(state.area);
  const place = PlaceResolverGeneralEngine.resolve(state.area);
  if (!seg?.isTrackSegment && !place?.isPathCourse && !state.isStrafingEnabled) {
    return '';
  }

  const laneCount = place?.laneCount && place.laneCount > 0
    ? place.laneCount
    : (seg?.laneCount || PATH_LANE_COUNT);
  const laneWidth = place?.laneWidthFeet && place.laneWidthFeet > 0
    ? place.laneWidthFeet
    : (seg?.laneWidthFeet || LANE_WIDTH_FEET);

  const lane = clampLaneIndex(state.currentLane ?? 0);
  const laneNum = laneToNumber(lane);
  const label = laneToLabel(lane);
  const laneWidthText = formatDistance(laneWidth, state.measurementSystem);
  return ` Lane ${laneNum} of ${laneCount} (${label}, ${laneWidthText} per lane).`;
}

export function resolveAreaDisplayName(state: GameState): { displayName: string; ofKeyword: 'of' | 'of the' } {
  const { area, level } = state;
  if (area === 'Foyer') {
    return {
      displayName: level === 'Sky' ? 'Sky Foyer' : 'Floor Foyer',
      ofKeyword: 'of the',
    };
  }
  if (area === 'AllisonsFoyer') {
    return { displayName: "Allison's Manor", ofKeyword: 'of' };
  }
  if (area === 'TheGrandPlayground') {
    return { displayName: 'The Grand Playground', ofKeyword: 'of' };
  }
  if (area === 'AIGeneratedLevel' || area.startsWith('ai_gen_')) {
    const geom = SmartArenaSectorGeometryEngine.buildSectorGeometry(area);
    if (geom) {
      return {
        displayName: `${geom.sector.name} (Sector ${geom.sectorIndex + 1} of ${geom.totalSectors}, Grid ${geom.gridCol},${geom.gridRow})`,
        ofKeyword: 'of the',
      };
    }
  }

  const record = PlaceResolverGeneralEngine.resolve(area);
  return {
    displayName: record?.name || area,
    ofKeyword: 'of the',
  };
}

export function buildPositionReport(
  state: GameState,
  aheadSummary: string,
  obstacleMsg: string = '',
  laneMsg: string = '',
  progressMsg: string = ''
): string {
  const { gridX, gridY, direction, rotation, announceDegreeAngleWithinPosition, area } = state;
  const { displayName, ofKeyword } = resolveAreaDisplayName(state);
  const bearing = formatCompassBearing(rotation, direction, Boolean(announceDegreeAngleWithinPosition));
  const effectiveLaneMsg = laneMsg || formatLaneStatus(state);
  const normAngle = ((Math.round(rotation) % 360) + 360) % 360;

  // On path-based arenas, report track arc-distance without raw X/Y coordinates
  if (CourseGraphEngine.hasDistanceSpine(area)) {
    const progress = CourseGraphEngine.getProgressAlongSegment(
      area,
      gridX,
      gridY,
      state.pathDistanceFeet ?? 0
    );
    const totalLength =
      progress?.totalFeet ??
      CourseGraphEngine.getTrackLengthFeet(area) ??
      PlaceResolverGeneralEngine.getDimensions(area).height;
    const forwardFeet = progress?.forwardFeet ?? (state.pathDistanceFeet ?? 0);
    const remainingFeet = progress?.remainingFeet ?? Math.max(0, totalLength - forwardFeet);
    const forwardText = formatDistance(forwardFeet, state.measurementSystem);
    const totalText = formatDistance(totalLength, state.measurementSystem);
    const remText = formatDistance(remainingFeet, state.measurementSystem);
    const pct = Math.round(progress?.percent ?? (totalLength > 0 ? (forwardFeet / totalLength) * 100 : 0));

    if (announceDegreeAngleWithinPosition) {
      return `Track distance telemetry: ${forwardText} of ${totalText} (${pct}%, ${remText} remaining) ${ofKeyword} ${displayName}, facing ${bearing} at precise angle ${normAngle} degrees. ${aheadSummary}${obstacleMsg}${effectiveLaneMsg}${progressMsg}`;
    }
    return `You are at track distance ${forwardText} of ${totalText} (${pct}%, ${remText} remaining) ${ofKeyword} ${displayName}, facing ${bearing}. ${aheadSummary}${obstacleMsg}${effectiveLaneMsg}${progressMsg}`;
  }

  if (announceDegreeAngleWithinPosition) {
    return `Position radar telemetry: X ${Math.round(gridX)}, Y ${Math.round(gridY)} ${ofKeyword} ${displayName}, facing ${bearing} at precise angle ${normAngle} degrees. ${aheadSummary}${obstacleMsg}${effectiveLaneMsg}${progressMsg}`;
  }

  return `You are at position ${Math.round(gridX)}, ${Math.round(gridY)} ${ofKeyword} ${displayName}, facing ${bearing}. ${aheadSummary}${obstacleMsg}${effectiveLaneMsg}${progressMsg}`;
}
