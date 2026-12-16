/**
 * System/AI/In-Game/Category/Accessibility/Key_Taps/Forward_Obstacle/index.ts
 *
 * Unified Forward Boundary, Doorway, Course Milestone, Obstacle & 3-Lane Telemetry Engine
 * for multi-tap distance inquiries (Cedella `a-a-a` & Arden Denis `u-u-u`).
 * Uses 2D geometric RaycastingEngine + PlaceResolverGeneralEngine with zero 2000x2000 fallbacks.
 */

import type { GameState } from '@/src/System/Engine/Core/Types/GameState';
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
  SW_RECT_X_MAX,
  SW_RECT_Y_MAX,
  RAMP_Y_MAX,
} from '@/src/Arena/Manorsville/Rasta-Manor/1st_Floor/Foyer/FoyerConstants';
import {
  CourseGraphEngine,
  LANE_WIDTH_FEET,
  PATH_LANE_COUNT,
  clampLaneIndex,
  laneToLabel,
  laneToNumber,
} from '@/src/System/Engine/Computer_Science/Course_Graph';
import { RaycastingEngine } from '@/src/System/Engine/Mathematics/Geometry/Raycasting';
import { formatDistance } from '../../Narration/Position';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';
import { castForwardSpatialRay } from './SpatialRayTargets';

export * from './SpatialRayTargets';

export interface ForwardNavigationTarget {
  aheadText: string;
  obstacleMsg: string;
  laneMsg: string;
  progressMsg: string;
  nearestDistanceFeet: number;
}

const CARDINAL_DIRECTIONS = new Set(['North', 'South', 'East', 'West']);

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

  const placeMeta = PlaceResolverGeneralEngine.resolve(area);
  const currentDims = { width: placeMeta.width, height: placeMeta.height };
  const isSky = level === 'Sky';
  const isCardinal = CARDINAL_DIRECTIONS.has(direction);
  const seg = CourseGraphEngine.getSegment(area);
  const doorCenterX = Math.floor(currentDims.width / 2);
  const foyerDoorHalf = 10;

  const rayResult = castForwardSpatialRay(state, currentDims.width, currentDims.height);
  const paces = rayResult.boundaryHit.distanceFeet;
  const feature = rayResult.nearestFeatureHit;

  let aheadText = '';

  // 1. Exploratory Manor Rooms & Exterior Preserved Doorway Algorithms (cardinal alignment)
  // If a ray hits a barrier/mirror strictly closer than the room perimeter, surface it accurately
  // so barriers, mirrors, doors, and outer walls are never mixed up.
  if (feature && feature.kind === 'barrier' && feature.distanceFeet < Math.max(0, paces - 1)) {
    aheadText = `A barrier (${feature.label}) is ${formatDistance(feature.distanceFeet, measurementSystem)} ahead.`;
  } else if (feature && feature.kind === 'mirror' && feature.distanceFeet < Math.max(0, paces - 1)) {
    aheadText = `The ${feature.label} is ${formatDistance(feature.distanceFeet, measurementSystem)} ahead.`;
  } else if (isCardinal && direction === 'South') {
    if (area === 'Foyer') {
      aheadText =
        gridX >= doorCenterX - foyerDoorHalf && gridX <= doorCenterX + foyerDoorHalf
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
      aheadText =
        feature && (feature.kind === 'door' || feature.kind === 'archway')
          ? `The ${feature.label} is ${formatDistance(feature.distanceFeet, measurementSystem)} ahead.`
          : `The house doors are ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'BackPorch') {
      aheadText = `The garden is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Sidewalk') {
      aheadText = `The porch is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Street') {
      aheadText = `The sidewalk is ${formatDistance(paces, measurementSystem)} ahead.`;
    }
  } else if (isCardinal && direction === 'North') {
    if (area === 'Foyer') {
      if (isSky) {
        aheadText = getFoyerBoundaryAhead('North', paces);
      } else if (gridX >= 1 && gridX <= SW_RECT_X_MAX && gridY < SW_RECT_Y_MAX) {
        aheadText = getFloorFoyerSWRectangleDescription(gridX, gridY, paces);
      } else if (gridX >= doorCenterX - foyerDoorHalf && gridX <= doorCenterX + foyerDoorHalf) {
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
      aheadText =
        feature && feature.kind === 'door'
          ? `The rainbow glass doors are ${formatDistance(feature.distanceFeet, measurementSystem)} ahead.`
          : `The North house wall is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'FrontPorch') {
      aheadText = `The sidewalk is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'BackPorch') {
      aheadText =
        feature && feature.kind === 'door'
          ? `The house doors are ${formatDistance(feature.distanceFeet, measurementSystem)} ahead.`
          : `The North house wall is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Sidewalk') {
      aheadText = `The street is ${formatDistance(paces, measurementSystem)} ahead.`;
    } else if (area === 'Street') {
      aheadText = `The Adventure House is ${formatDistance(paces, measurementSystem)} ahead.`;
    }
  } else if (isCardinal && direction === 'East') {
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
  } else if (isCardinal && direction === 'West') {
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
    } else if (area === 'Foyer' && gridY >= RAMP_Y_MAX - 20 && gridY <= currentDims.height) {
      aheadText = getFloorFoyerWestArchwayAhead(paces);
    }
  }

  // 2. CourseGraph 3-Lane Track Milestone Distance (handles a-a-a & u-u-u cleanly on path courses)
  let progressMsg = '';
  let nearestDistanceFeet = feature ? Math.min(paces, feature.distanceFeet) : paces;

  if (CourseGraphEngine.hasDistanceSpine(area)) {
    const bounds = CourseGraphEngine.getZoneBounds(area);
    const total = bounds?.lengthFeet ?? CourseGraphEngine.getTrackLengthFeet(area) ?? currentDims.height;
    const startZoneLength = bounds?.startZoneLength ?? 0;
    const goalZoneStart = bounds?.goalZoneStart ?? total;
    const s = state.pathDistanceFeet ?? 0;
    const milestoneDist = Math.max(0, total - s);
    nearestDistanceFeet = milestoneDist;
    aheadText = `The Goal Gate is ${formatDistance(milestoneDist, measurementSystem)} ahead along the track.`;
    if (startZoneLength > 0 && s < startZoneLength) {
      progressMsg = ` Main 3-lane track opens in ${formatDistance(startZoneLength - s, measurementSystem)}.`;
    } else if (goalZoneStart < total && s < goalZoneStart) {
      progressMsg = ` Goal zone is ${formatDistance(goalZoneStart - s, measurementSystem)} ahead.`;
    }
  } else if (seg && seg.isTrackSegment) {
    const progress = CourseGraphEngine.getProgressAlongSegment(area, gridX, gridY, state.pathDistanceFeet);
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

      if (forwardFacingTrack && seg.goalZoneStart && seg.startZoneLength) {
        const forwardPos = progress.forwardFeet;
        if (forwardPos < seg.startZoneLength) {
          const toTrack = seg.startZoneLength - forwardPos;
          progressMsg = ` Main 3-lane track opens in ${formatDistance(toTrack, measurementSystem)}.`;
        } else if (forwardPos < seg.goalZoneStart) {
          const toGoal = seg.goalZoneStart - forwardPos;
          progressMsg = ` Goal zone is ${formatDistance(toGoal, measurementSystem)} ahead.`;
        }
      }
    }
  }

  // 3. Dynamic Raycast Feature / Gate / Doorway / Wall Resolution (handles SelectorHouse, AIGeneratedLevel & Diagonal Rays)
  if (!aheadText) {
    if (feature && feature.distanceFeet <= paces + 1) {
      const article =
        feature.kind === 'barrier' || feature.kind === 'obstacle' ? 'A' : 'The';
      aheadText = `${article} ${feature.label} is ${formatDistance(feature.distanceFeet, measurementSystem)} ahead.`;
    } else {
      aheadText = `The ${rayResult.boundaryHit.label} is ${formatDistance(paces, measurementSystem)} ahead.`;
    }
  }

  // 4. Upcoming Obstacle Query (fixed for bidirectional travel + raycasted hotspots)
  let obstacleMsg = '';
  if (CourseGraphEngine.hasDistanceSpine(area)) {
    const s = state.pathDistanceFeet ?? 0;
    const upcomingTrackObstacles = (obstacles || [])
      .filter((o) => !o.isJumped && typeof o.distance === 'number' && o.distance > s)
      .sort((a, b) => a.distance - b.distance);
    const nextObstacle = upcomingTrackObstacles[0];
    if (nextObstacle) {
      const obsDist = nextObstacle.distance - s;
      nearestDistanceFeet = Math.min(nearestDistanceFeet, obsDist);
      obstacleMsg = ` Next ${nextObstacle.type} is ${formatDistance(obsDist, measurementSystem)} ahead.`;
    }
  } else {
    const headingVec = RaycastingEngine.computeHeadingUnitVector(state.rotation, direction);
    const coordAlongTrack = seg?.axis === 'X' ? gridX : gridY;
    const facingPositiveAxis = seg?.axis === 'X' ? headingVec.x >= -1e-4 : headingVec.y >= -1e-4;

    const upcomingTrackObstacles = (obstacles || [])
      .filter((o) => {
        if (o.isJumped || typeof o.distance !== 'number') return false;
        return facingPositiveAxis ? o.distance > coordAlongTrack : o.distance < coordAlongTrack;
      })
      .sort((a, b) => Math.abs(a.distance - coordAlongTrack) - Math.abs(b.distance - coordAlongTrack));

    const nextObstacle = upcomingTrackObstacles[0];
    if (nextObstacle) {
      const obsDist = Math.abs(nextObstacle.distance - coordAlongTrack);
      nearestDistanceFeet = Math.min(nearestDistanceFeet, obsDist);
      obstacleMsg = ` Next ${nextObstacle.type} is ${formatDistance(obsDist, measurementSystem)} ahead.`;
    } else if (rayResult.nearestHotspotHit) {
      const hs = rayResult.nearestHotspotHit;
      nearestDistanceFeet = Math.min(nearestDistanceFeet, hs.distanceFeet);
      obstacleMsg = ` Raycast detected ${hs.label} ${formatDistance(hs.distanceFeet, measurementSystem)} ahead.`;
    } else if (feature && feature.kind === 'obstacle' && feature.distanceFeet < paces - 1) {
      nearestDistanceFeet = Math.min(nearestDistanceFeet, feature.distanceFeet);
      obstacleMsg = ` Obstacle ahead: ${feature.label} at ${formatDistance(feature.distanceFeet, measurementSystem)}.`;
    }
  }

  // 5. Calibrated Multi-Lane or General Strafing Telemetry (axis-aware for X vs Y tracks)
  let laneMsg = '';
  if (CourseGraphEngine.isTrackSegment(area) || placeMeta.isPathCourse) {
    const lane = clampLaneIndex(state.currentLane ?? 0);
    const laneCount = placeMeta.laneCount > 0 ? placeMeta.laneCount : (seg?.laneCount || PATH_LANE_COUNT);
    const laneWidth = placeMeta.laneWidthFeet > 0 ? placeMeta.laneWidthFeet : (seg?.laneWidthFeet || LANE_WIDTH_FEET);
    laneMsg = ` Calibrated Path Position: Lane ${laneToNumber(lane)} of ${laneCount} (${laneToLabel(lane)}, ${formatDistance(laneWidth, measurementSystem)} wide).`;
  } else if (isStrafingEnabled) {
    const useYAxis = seg?.axis === 'X';
    const center = seg?.centerCoord ?? (useYAxis ? currentDims.height / 2 : currentDims.width / 2);
    const offset = Math.round((useYAxis ? gridY : gridX) - center);
    const side = useYAxis
      ? (offset < 0 ? 'South' : offset > 0 ? 'North' : 'Center')
      : (offset < 0 ? 'West' : offset > 0 ? 'East' : 'Center');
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
