/**
 * System/AI/In-Game/Category/Accessibility/Key_Taps/Forward_Obstacle/index.ts
 *
 * Unified Forward Boundary, Doorway, Course Milestone, Obstacle & 3-Lane Telemetry Engine
 * for multi-tap distance inquiries (Cedella `a-a-a` & Arden Denis `u-u-u`).
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
import { AREA_DIMENSIONS, GRID_SIZE } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  getFloorFoyerSWRectangleDescription,
  getFloorFoyerNorthDoorsAhead,
  getFloorFoyerSouthArchwayAhead,
  getFloorFoyerWestArchwayAhead,
  getFoyerBoundaryAhead,
} from '@/src/Description_List/Algorithms/F/FoyerFloorAlgorithms';
import { getRuggedPlayFieldAhead } from '@/src/Description_List/Algorithms/R/RuggedPlayFieldAlgorithms';
import { getSimulatedGardenAreaAhead } from '@/src/Description_List/Algorithms/S/SimulatedGardenAlgorithms';
import { getMeditationHallAhead, getLibraryAhead } from '@/src/Description_List/Algorithms/M/MeditationHallAlgorithms';
import { getPlaygroundAhead, getArcadeAhead } from '@/src/Description_List/Algorithms/A/ArcadeAlgorithms';
import { getGymAhead } from '@/src/Description_List/Algorithms/G/GymAlgorithms';
import {
  CourseGraphEngine,
  LANE_WIDTH_FEET,
  PATH_LANE_COUNT,
  clampLaneIndex,
  laneToLabel,
  laneToNumber,
} from '@/src/System/Engine/Computer_Science/Course_Graph';
import { formatDistance } from '../../Narration/Position';

export interface ForwardNavigationTarget {
  aheadText: string;
  obstacleMsg: string;
  laneMsg: string;
  progressMsg: string;
  nearestDistanceFeet: number;
}

function computeForwardBoundaryPaces(state: GameState, width: number, height: number): number {
  const { direction, gridX, gridY } = state;
  if (direction === 'South') return Math.max(0, gridY);
  if (direction === 'North') return Math.max(0, height - gridY);
  if (direction === 'East') return Math.max(0, width - gridX);
  if (direction === 'West') return Math.max(0, gridX);

  const rad = (state.rotation * Math.PI) / 180;
  const sinR = Math.sin(rad);
  const cosR = Math.cos(rad);
  const candidates: number[] = [];
  if (sinR > 1e-4) candidates.push((width - gridX) / sinR);
  if (sinR < -1e-4) candidates.push((0 - gridX) / sinR);
  if (cosR > 1e-4) candidates.push((height - gridY) / cosR);
  if (cosR < -1e-4) candidates.push((0 - gridY) / cosR);

  const positive = candidates.filter((d) => d >= 0);
  return positive.length > 0 ? Math.min(...positive) : 0;
}

export function computeForwardNavigationTarget(state: GameState): ForwardNavigationTarget {
  const {
    area,
    gridX,
    gridY,
    direction,
    level,
    obstacles,
    isStrafingEnabled,
    measurementSystem,
  } = state;

  const currentDims = AREA_DIMENSIONS[area] || { width: GRID_SIZE, height: GRID_SIZE };
  const isSky = level === 'Sky';
  const paces = computeForwardBoundaryPaces(state, currentDims.width, currentDims.height);
  const seg = CourseGraphEngine.getSegment(area);

  let aheadText = '';

  // 1. Exploratory Manor Rooms & Exterior Preserved Doorway Algorithms
  if (direction === 'South') {
    if (area === 'Foyer') {
      aheadText =
        gridX >= 990 && gridX <= 1010
          ? getFloorFoyerSouthArchwayAhead(paces)
          : getFoyerBoundaryAhead('South', paces);
    } else if (area === 'RuggedPlayField') {
      aheadText = getRuggedPlayFieldAhead(gridX, gridY, direction);
    } else if (area === 'SimulatedGardenArea') {
      aheadText = getSimulatedGardenAreaAhead(gridX, gridY, direction);
    } else if (area === 'MeditationHall') {
      aheadText = getMeditationHallAhead(gridX, gridY, direction);
    } else if (area.includes('MeditationHallLibrary')) {
      aheadText = getLibraryAhead(gridX, gridY, direction);
    } else if (area === 'TheGrandPlayground') {
      aheadText = getPlaygroundAhead(gridX, gridY, direction, level);
    } else if (area.includes('Arcade')) {
      aheadText = getArcadeAhead(area, gridX, gridY, direction);
    } else if (area.includes('Gym')) {
      aheadText = getGymAhead(area, gridX, gridY, direction);
    } else if (area === 'Garden') {
      aheadText = `The 40-foot barrier is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'FrontPorch') {
      aheadText = `The house doors are ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'BackPorch') {
      aheadText = `The garden is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Sidewalk') {
      aheadText = `The porch is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Street') {
      aheadText = `The sidewalk is ${formatDistance(paces, measurementSystem)} ahead.`;
    }
  } else if (direction === 'North') {
    if (area === 'Foyer') {
      if (isSky) {
        aheadText = getFoyerBoundaryAhead('North', paces);
      } else if (gridX >= 1 && gridX <= 20 && gridY < 1320) {
        aheadText = getFloorFoyerSWRectangleDescription(gridX, gridY, paces);
      } else if (gridX >= 990 && gridX <= 1010) {
        aheadText = getFloorFoyerNorthDoorsAhead(paces);
      } else {
        aheadText = getFoyerBoundaryAhead('North', paces);
      }
    } else if (area === 'RuggedPlayField') {
      aheadText = getRuggedPlayFieldAhead(gridX, gridY, direction);
    } else if (area === 'SimulatedGardenArea') {
      aheadText = getSimulatedGardenAreaAhead(gridX, gridY, direction);
    } else if (area === 'MeditationHall') {
      aheadText = getMeditationHallAhead(gridX, gridY, direction);
    } else if (area.includes('MeditationHallLibrary')) {
      aheadText = getLibraryAhead(gridX, gridY, direction);
    } else if (area === 'TheGrandPlayground') {
      aheadText = getPlaygroundAhead(gridX, gridY, direction, level);
    } else if (area.includes('Arcade')) {
      aheadText = getArcadeAhead(area, gridX, gridY, direction);
    } else if (area.includes('Gym')) {
      aheadText = getGymAhead(area, gridX, gridY, direction);
    } else if (area === 'Garden') {
      aheadText = `The rainbow glass doors are ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'FrontPorch') {
      aheadText = `The sidewalk is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'BackPorch') {
      aheadText = `The house doors are ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Sidewalk') {
      aheadText = `The street is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Street') {
      aheadText = `The Adventure House is ${formatDistance(paces, measurementSystem)} ahead.`;
    }
  } else if (direction === 'East') {
    if (area === 'TheGrandPlayground') {
      aheadText = getPlaygroundAhead(gridX, gridY, direction, level);
    } else if (area === 'RuggedPlayField') {
      aheadText = getRuggedPlayFieldAhead(gridX, gridY, direction);
    } else if (area.includes('Arcade')) {
      aheadText = getArcadeAhead(area, gridX, gridY, direction);
    } else if (area.includes('Gym')) {
      aheadText = getGymAhead(area, gridX, gridY, direction);
    } else if (area.includes('MeditationHallLibrary')) {
      aheadText = getLibraryAhead(gridX, gridY, direction);
    }
  } else if (direction === 'West') {
    if (area === 'TheGrandPlayground') {
      aheadText = getPlaygroundAhead(gridX, gridY, direction, level);
    } else if (area === 'RuggedPlayField') {
      aheadText = getRuggedPlayFieldAhead(gridX, gridY, direction);
    } else if (area.includes('Arcade')) {
      aheadText = getArcadeAhead(area, gridX, gridY, direction);
    } else if (area.includes('Gym')) {
      aheadText = getGymAhead(area, gridX, gridY, direction);
    } else if (area === 'MeditationHall') {
      aheadText = getMeditationHallAhead(gridX, gridY, direction);
    } else if (area.includes('MeditationHallLibrary')) {
      aheadText = getLibraryAhead(gridX, gridY, direction);
    } else if (area === 'Foyer' && gridY >= 1980 && gridY <= 2000) {
      aheadText = getFloorFoyerWestArchwayAhead(paces);
    }
  }

  // 2. CourseGraph 3-Lane Track Milestone Distance (handles a-a-a & u-u-u cleanly on path courses)
  let progressMsg = '';
  let nearestDistanceFeet = paces;

  if (seg && seg.isTrackSegment) {
    const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY);
    if (progress) {
      const forwardFacingTrack =
        (seg.axis === 'X' && direction === 'East') ||
        (seg.axis === 'Y' && direction === 'North');
      const milestoneDist = forwardFacingTrack ? progress.remainingFeet : progress.forwardFeet;
      nearestDistanceFeet = milestoneDist;

      if (!aheadText) {
        const targetLabel = forwardFacingTrack ? `${seg.name} exit gate` : `${seg.name} start gate`;
        aheadText = `The ${targetLabel} is ${formatDistance(milestoneDist, measurementSystem)} ahead.`;
      }

      if (area === 'Do_You_Remember_This' && forwardFacingTrack && seg.goalZoneStart && seg.startZoneLength) {
        if (gridX < seg.startZoneLength) {
          const toTrack = seg.startZoneLength - gridX;
          progressMsg = ` Main 3-lane track opens in ${formatDistance(toTrack, measurementSystem)}.`;
        } else if (gridX < seg.goalZoneStart) {
          const toGoal = seg.goalZoneStart - gridX;
          progressMsg = ` Goal zone is ${formatDistance(toGoal, measurementSystem)} ahead.`;
        }
      }
    }
  }

  if (!aheadText) {
    aheadText = `The ${direction} boundary is ${formatDistance(paces, measurementSystem)} ahead.`;
  }

  // 3. Upcoming Obstacle Query along active track axis
  const coordAlongTrack = seg?.axis === 'X' ? gridX : gridY;
  const nextObstacle = (obstacles || []).find(
    (o) => !o.isJumped && typeof o.distance === 'number' && o.distance > coordAlongTrack
  );
  let obstacleMsg = '';
  if (nextObstacle) {
    const obsDist = nextObstacle.distance - coordAlongTrack;
    nearestDistanceFeet = Math.min(nearestDistanceFeet, obsDist);
    obstacleMsg = ` Next ${nextObstacle.type} is ${formatDistance(obsDist, measurementSystem)} ahead.`;
  }

  // 4. Calibrated 3-Lane (5 ft / lane) or General Strafing Telemetry
  let laneMsg = '';
  if (CourseGraphEngine.isTrackSegment(area)) {
    const lane = clampLaneIndex(state.currentLane ?? 0);
    laneMsg = ` Calibrated Path Position: Lane ${laneToNumber(lane)} of ${PATH_LANE_COUNT} (${laneToLabel(lane)}, ${formatDistance(LANE_WIDTH_FEET, measurementSystem)} wide).`;
  } else if (isStrafingEnabled) {
    const centerX = currentDims.width / 2;
    const offset = Math.round(gridX - centerX);
    const side = offset < 0 ? 'West' : offset > 0 ? 'East' : 'Center';
    laneMsg = ` Strafing Position: ${formatDistance(Math.abs(offset), measurementSystem)} ${side} of the center.`;
  }

  return {
    aheadText,
    obstacleMsg,
    laneMsg,
    progressMsg,
    nearestDistanceFeet,
  };
}
