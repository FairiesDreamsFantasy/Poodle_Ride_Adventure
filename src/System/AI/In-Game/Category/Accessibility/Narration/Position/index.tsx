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
  if (!CourseGraphEngine.isTrackSegment(state.area) && !state.isStrafingEnabled) {
    return '';
  }

  const lane = clampLaneIndex(state.currentLane ?? 0);
  const laneNum = laneToNumber(lane);
  const label = laneToLabel(lane);
  const laneWidthText = formatDistance(LANE_WIDTH_FEET, state.measurementSystem);
  return ` Lane ${laneNum} of ${PATH_LANE_COUNT} (${label}, ${laneWidthText} per lane).`;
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
  const { gridX, gridY, direction, rotation, announceDegreeAngleWithinPosition } = state;
  const { displayName, ofKeyword } = resolveAreaDisplayName(state);
  const bearing = formatCompassBearing(rotation, direction, Boolean(announceDegreeAngleWithinPosition));
  const effectiveLaneMsg = laneMsg || formatLaneStatus(state);
  const normAngle = ((Math.round(rotation) % 360) + 360) % 360;

  if (announceDegreeAngleWithinPosition) {
    return `Position radar telemetry: X ${Math.round(gridX)}, Y ${Math.round(gridY)} ${ofKeyword} ${displayName}, facing ${bearing} at precise angle ${normAngle} degrees. ${aheadSummary}${obstacleMsg}${effectiveLaneMsg}${progressMsg}`;
  }

  return `You are at position ${Math.round(gridX)}, ${Math.round(gridY)} ${ofKeyword} ${displayName}, facing ${bearing}. ${aheadSummary}${obstacleMsg}${effectiveLaneMsg}${progressMsg}`;
}
