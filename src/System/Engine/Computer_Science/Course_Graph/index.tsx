/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Engine/Computer_Science/Course_Graph/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Graph-Theoretic & Algorithmic Course Architecture.
 *
 * Implements:
 * 1. Calibrated 3-Lane Track Specification (5 ft / lane, 15 ft total width)
 *    scientifically verified against crafted poodle body/head dimensions.
 * 2. Parametric Arc-Distance Path Engine (`pathDistanceFeet` s in [0, lengthFeet])
 *    supporting all 8 cardinal headings and smooth 360-degree corner steering
 *    without exposing or depending on raw X/Y coordinates.
 * 3. Single-Source-of-Truth Piecewise Path Segment Table & Directed Adjacency Graph
 *    with O(1) lookup, O(log N) distance interval binary search, and DSU connectivity.
 * 4. Unified Automated Compass Orientation & Lane Strafing Transition Evaluator.
 */

import type { Direction } from '@/src/types';
import { POODLE_BODY_WIDTH_MAP } from '@/src/System/Registry/Characters/Poodles/Body_Width/General';
import { POODLE_HEAD_WIDTH_MAP } from '@/src/System/Registry/Characters/Poodles/Head_Width/General';
import { WORLD_1_LEVEL_LINEUP } from '@/src/World/1/Levels';
import {
  WORLD_1_EIGHT_CARDINAL_TOUR_BEARINGS,
  computeWorld1PathZoneMetrics,
} from '@/src/World/1/Progression';
import { DisjointSetUnion } from '../Data_Structures';
import { SortingAndSearching } from '../Algorithms';

export type PathLaneIndex = -1 | 0 | 1;

export const LANE_WIDTH_FEET = 5;
export const PATH_LANE_COUNT = 3;
export const TOTAL_PATH_WIDTH_FEET = LANE_WIDTH_FEET * PATH_LANE_COUNT; // 15 ft
export const VALID_PATH_LANES: readonly PathLaneIndex[] = [-1, 0, 1];

export type CourseSteeringMode = 'AutoCompassStrafe' | 'WideDecision' | 'Exploratory';
export type CourseTurningMode = 'FourDirection' | 'EightDirection' | 'Full360';

export interface PoodleLaneCalibration {
  poodleName: string;
  maxWidthInches: number;
  maxWidthFeet: number;
  laneWidthFeet: number;
  clearanceInches: number;
  fitsStrictly: boolean;
}

export function calibrateCraftedPoodleLane(poodleName: string): PoodleLaneCalibration {
  const bodyIn = POODLE_BODY_WIDTH_MAP[poodleName] ?? 0;
  const headIn = POODLE_HEAD_WIDTH_MAP[poodleName] ?? 0;
  const maxWidthInches = Math.max(bodyIn, headIn, 36);
  const laneInches = LANE_WIDTH_FEET * 12;
  return {
    poodleName,
    maxWidthInches,
    maxWidthFeet: Number((maxWidthInches / 12).toFixed(4)),
    laneWidthFeet: LANE_WIDTH_FEET,
    clearanceInches: Number((laneInches - maxWidthInches).toFixed(2)),
    fitsStrictly: maxWidthInches < laneInches,
  };
}

export function clampLaneIndex(lane: number): PathLaneIndex {
  if (lane <= -1) return -1;
  if (lane >= 1) return 1;
  return 0;
}

export function laneToLabel(lane: PathLaneIndex): 'Left lane' | 'Center lane' | 'Right lane' {
  if (lane === -1) return 'Left lane';
  if (lane === 1) return 'Right lane';
  return 'Center lane';
}

export function laneToNumber(lane: PathLaneIndex): 1 | 2 | 3 {
  return (lane + 2) as 1 | 2 | 3;
}

export function getLaneCenterOffsetFeet(lane: PathLaneIndex): number {
  return lane * LANE_WIDTH_FEET;
}

export const DEPRECATED_ADVENTURE_PATH_AREAS: ReadonlySet<string> = new Set([
  'AdventurePath',
  'HedgePath',
  'RastafariCave',
  'Overpass',
  'OpenTrench',
  'Suburb',
]);

export function isDeprecatedAdventurePathArea(areaId: string): boolean {
  return DEPRECATED_ADVENTURE_PATH_AREAS.has(areaId);
}

export interface PathSplineLeg {
  startS: number;
  endS: number;
  startX: number;
  startY: number;
  bearingDeg: number;
  direction: Direction;
}

export interface EvaluatedPathPose {
  s: number;
  x: number;
  y: number;
  bearingDeg: number;
  tangentBearingDeg: number;
  direction: Direction;
  legIndex: number;
  isTurningZone: boolean;
}

export interface PathCourseSegment {
  id: string;
  courseId: string;
  name: string;
  steeringMode: CourseSteeringMode;
  turningMode: CourseTurningMode;
  axis: 'X' | 'Y';
  bearingDeg: number;
  direction: Direction;
  widthFeet: number;
  lengthFeet: number;
  startS: number;
  endS: number;
  centerCoord: number;
  laneCount: number;
  laneWidthFeet: number;
  isTrackSegment: boolean;
  isWideZone: boolean;
  hasDistanceSpine?: boolean;
  turnTransitionFeet?: number;
  legs?: readonly PathSplineLeg[];
  surface: 'Hardwood' | 'Grass' | 'Dirt' | 'Concrete' | 'Stone' | 'Ceramic';
  isOutdoor: boolean;
  startZoneLength?: number;
  goalZoneStart?: number;
  dynamicCenterline?: (forwardS: number) => number;
}

export interface CourseEdgeTransition {
  fromArea: string;
  toArea: string;
  bearingDeg: number;
  direction: Direction;
  nextX: number;
  nextY: number;
  gateMessage: string;
  steeringMessage: string;
  requiresStarScore?: number;
  triggerCondition: (nextX: number, nextY: number, width: number, height: number, pathDistanceFeet?: number) => boolean;
}

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function bearingToDirection8(bearingDeg: number): Direction {
  const norm = normalizeDeg(bearingDeg);
  if (norm >= 22.5 && norm < 67.5) return 'Northeast';
  if (norm >= 67.5 && norm < 112.5) return 'East';
  if (norm >= 112.5 && norm < 157.5) return 'Southeast';
  if (norm >= 157.5 && norm < 202.5) return 'South';
  if (norm >= 202.5 && norm < 247.5) return 'Southwest';
  if (norm >= 247.5 && norm < 292.5) return 'West';
  if (norm >= 292.5 && norm < 337.5) return 'Northwest';
  return 'North';
}

function lerpAngleShortestArc(aDeg: number, bDeg: number, t: number): number {
  const a = normalizeDeg(aDeg);
  const b = normalizeDeg(bDeg);
  let diff = ((b - a + 540) % 360) - 180;
  return normalizeDeg(a + diff * t);
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

const EIGHT_CARDINAL_TOUR_BEARINGS = WORLD_1_EIGHT_CARDINAL_TOUR_BEARINGS;

function buildSequentialLegs(
  startX: number,
  startY: number,
  legDefs: ReadonlyArray<{ lengthFeet: number; bearingDeg: number }>
): PathSplineLeg[] {
  const legs: PathSplineLeg[] = [];
  let curS = 0;
  let curX = startX;
  let curY = startY;
  for (const def of legDefs) {
    const rad = (def.bearingDeg * Math.PI) / 180;
    const nextS = curS + def.lengthFeet;
    legs.push({
      startS: curS,
      endS: nextS,
      startX: curX,
      startY: curY,
      bearingDeg: normalizeDeg(def.bearingDeg),
      direction: bearingToDirection8(def.bearingDeg),
    });
    curX += Math.sin(rad) * def.lengthFeet;
    curY += Math.cos(rad) * def.lengthFeet;
    curS = nextS;
  }
  return legs;
}

// Do You Remember This: 15,000ft continuous spline across all 8 cardinal headings + smooth 360 turns
const DO_YOU_REMEMBER_THIS_LEGS: readonly PathSplineLeg[] = buildSequentialLegs(0, 200, [
  { lengthFeet: 2000, bearingDeg: 90 },  // East (Start Zone -> Childhood path)
  { lengthFeet: 1600, bearingDeg: 45 },  // Northeast
  { lengthFeet: 1600, bearingDeg: 0 },   // North
  { lengthFeet: 1600, bearingDeg: 315 }, // Northwest
  { lengthFeet: 1600, bearingDeg: 270 }, // West
  { lengthFeet: 1600, bearingDeg: 225 }, // Southwest
  { lengthFeet: 1600, bearingDeg: 180 }, // South
  { lengthFeet: 1600, bearingDeg: 135 }, // Southeast
  { lengthFeet: 1800, bearingDeg: 90 },  // East -> Goal Gate (15,000ft)
]);

function buildWorld1PathCourseSegment(levelNumber: number, entryId: string, name: string): PathCourseSegment {
  const { lengthFeet: totalLength, startZoneLength, goalZoneStart } = computeWorld1PathZoneMetrics(levelNumber);
  const legCount = 9;
  const baseLeg = Math.floor(totalLength / legCount);
  const rotatedStart = (levelNumber % 8);
  const legDefs = Array.from({ length: legCount }, (_, idx) => {
    const bearingDeg = EIGHT_CARDINAL_TOUR_BEARINGS[(rotatedStart + idx) % EIGHT_CARDINAL_TOUR_BEARINGS.length];
    const lengthFeet = idx === legCount - 1 ? totalLength - baseLeg * (legCount - 1) : baseLeg;
    return { lengthFeet, bearingDeg };
  });
  const legs = buildSequentialLegs(0, 200, legDefs);
  const startDir = bearingToDirection8(legs[0].bearingDeg);
  const surface: PathCourseSegment['surface'] =
    levelNumber === 11 || levelNumber === 15 ? 'Stone'
    : levelNumber === 5 || levelNumber === 9 || levelNumber === 13 ? 'Hardwood'
    : 'Dirt';

  return {
    id: entryId,
    courseId: entryId,
    name,
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'Full360',
    axis: legs[0].bearingDeg === 90 || legs[0].bearingDeg === 270 ? 'X' : 'Y',
    bearingDeg: legs[0].bearingDeg,
    direction: startDir,
    widthFeet: TOTAL_PATH_WIDTH_FEET,
    lengthFeet: totalLength,
    startS: 0,
    endS: totalLength,
    centerCoord: 200,
    laneCount: PATH_LANE_COUNT,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    hasDistanceSpine: true,
    turnTransitionFeet: 120,
    legs,
    surface,
    isOutdoor: true,
    startZoneLength,
    goalZoneStart,
  };
}

const WORLD_1_PATH_SEGMENTS: readonly PathCourseSegment[] = WORLD_1_LEVEL_LINEUP
  .filter((lvl) => lvl.arenaStyle === 'path-based' && lvl.levelNumber > 1)
  .map((lvl) => buildWorld1PathCourseSegment(lvl.levelNumber, lvl.entryArea, lvl.name));

export const COURSE_SEGMENTS: readonly PathCourseSegment[] = [
  // Story Book Course Graph (X-axis Eastbound, 50ft arena width with 15ft 3-lane track centered at Y=25)
  {
    id: 'PoodleRideStoryBookDecisionZone',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Decision Zone',
    steeringMode: 'WideDecision',
    turningMode: 'Full360',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 50,
    startS: 0,
    endS: 50,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: false,
    isWideZone: true,
    surface: 'Hardwood',
    isOutdoor: false,
  },
  {
    id: 'PoodleRideStoryBookInitialPath',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Initial Path',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 400,
    startS: 50,
    endS: 450,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  {
    id: 'PinkHouseFoyer',
    courseId: 'PoodleRideStoryBook',
    name: 'Pink House Foyer',
    steeringMode: 'WideDecision',
    turningMode: 'Full360',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 500,
    lengthFeet: 500,
    startS: 450,
    endS: 950,
    centerCoord: 250,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: false,
    isWideZone: true,
    surface: 'Hardwood',
    isOutdoor: false,
  },
  {
    id: 'PoodleRideStoryBookCourse',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Main Course',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 400,
    startS: 0,
    endS: 400,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookCourse1_Seg1',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Segment 1',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 500,
    startS: 950,
    endS: 1450,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookCourse1_Break1',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Reading Break 1',
    steeringMode: 'WideDecision',
    turningMode: 'Full360',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 50,
    startS: 1450,
    endS: 1500,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: false,
    isWideZone: true,
    surface: 'Hardwood',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookCourse1_Seg2',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Segment 2',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 500,
    startS: 1500,
    endS: 2000,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookCourse1_Break2',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Reading Break 2',
    steeringMode: 'WideDecision',
    turningMode: 'Full360',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 50,
    startS: 2000,
    endS: 2050,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: false,
    isWideZone: true,
    surface: 'Hardwood',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookCourse1_Seg3',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Segment 3',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 500,
    startS: 2050,
    endS: 2550,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookCourse1_Break3',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Reading Break 3',
    steeringMode: 'WideDecision',
    turningMode: 'Full360',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 50,
    startS: 2550,
    endS: 2600,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: false,
    isWideZone: true,
    surface: 'Hardwood',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookCourse1_Seg4',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Segment 4',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 1000,
    startS: 2600,
    endS: 3600,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  {
    id: 'PoodleRideStoryBookGoalZone',
    courseId: 'PoodleRideStoryBook',
    name: 'Story Book Goal Zone',
    steeringMode: 'WideDecision',
    turningMode: 'Full360',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: 50,
    lengthFeet: 50,
    startS: 3600,
    endS: 3650,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: false,
    isWideZone: true,
    surface: 'Hardwood',
    isOutdoor: true,
  },

  // Do You Remember This Arena (World 1, Level 1 — 15,000ft arc-distance spline spanning all 8 cardinals & 360 steering)
  {
    id: 'Do_You_Remember_This',
    courseId: 'Do_You_Remember_This',
    name: 'Do You Remember This Arena',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'Full360',
    axis: 'X',
    bearingDeg: 90,
    direction: 'East',
    widthFeet: TOTAL_PATH_WIDTH_FEET,
    lengthFeet: 15000,
    startS: 0,
    endS: 15000,
    centerCoord: 200,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    hasDistanceSpine: true,
    turnTransitionFeet: 120,
    legs: DO_YOU_REMEMBER_THIS_LEGS,
    surface: 'Concrete',
    isOutdoor: true,
    startZoneLength: 750,
    goalZoneStart: 14250,
  },

  // World 1 Odd Path-Based Arenas (Levels 3, 5, 7, ..., 19)
  ...WORLD_1_PATH_SEGMENTS,

  // Soca Path (Northbound 10,000ft snaking course with 3 calibrated 5ft lanes around dynamic centerline)
  {
    id: 'Soca_Path',
    courseId: 'Soca_Path',
    name: 'Soca Path',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'Full360',
    axis: 'Y',
    bearingDeg: 0,
    direction: 'North',
    widthFeet: TOTAL_PATH_WIDTH_FEET,
    lengthFeet: 10000,
    startS: 0,
    endS: 10000,
    centerCoord: 150,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    hasDistanceSpine: true,
    surface: 'Dirt',
    isOutdoor: true,
    dynamicCenterline: (y: number) => 150 + Math.sin(y / 300) * 80,
  },

  // Elevated Path & Manor Side Paths
  {
    id: 'ElevatedPath',
    courseId: 'Allisons_Paths',
    name: 'Elevated Path',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'Y',
    bearingDeg: 0,
    direction: 'North',
    widthFeet: TOTAL_PATH_WIDTH_FEET,
    lengthFeet: 1000,
    startS: 0,
    endS: 1000,
    centerCoord: 7.5,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Hardwood',
    isOutdoor: true,
  },
  // WestManorPath and EastManorPath are open exploratory brick walkways with side doors into Rasta-Manor
  // (intentionally excluded from 3-lane track locking so players can freely turn East/West to enter doors).
  {
    id: 'PrincessTrinikasRidingPaths',
    courseId: 'PrincessTrinika',
    name: "Princess Trinika's Riding Paths",
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'Y',
    bearingDeg: 0,
    direction: 'North',
    widthFeet: TOTAL_PATH_WIDTH_FEET,
    lengthFeet: 26400,
    startS: 0,
    endS: 26400,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  ...Array.from({ length: 8 }, (_, idx): PathCourseSegment => {
    const courseNum = idx + 1;
    return {
      id: `PixelGardenGallop_Course_${courseNum}`,
      courseId: 'PixelGardenGallop',
      name: `Pixel Garden Gallop Course ${courseNum}`,
      steeringMode: 'AutoCompassStrafe',
      turningMode: 'FourDirection',
      axis: 'Y',
      bearingDeg: 0,
      direction: 'North',
      widthFeet: TOTAL_PATH_WIDTH_FEET,
      lengthFeet: 1000,
      startS: idx * 1000,
      endS: (idx + 1) * 1000,
      centerCoord: 50,
      laneCount: 3,
      laneWidthFeet: LANE_WIDTH_FEET,
      isTrackSegment: true,
      isWideZone: false,
      surface: 'Grass',
      isOutdoor: true,
    };
  }),
];

const STORYBOOK_MONOTONIC_SEGMENTS: readonly PathCourseSegment[] = COURSE_SEGMENTS.filter(
  (s) => s.courseId === 'PoodleRideStoryBook' && s.id !== 'PoodleRideStoryBookCourse'
);

export const COURSE_TRANSITION_EDGES: readonly CourseEdgeTransition[] = [
  {
    fromArea: 'PoodleRideStoryBookDecisionZone',
    toArea: 'PoodleRideStoryBookInitialPath',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'You ride through the wooden gates onto the initial path to the Pink House.',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: (nextX) => nextX >= 48,
  },
  {
    fromArea: 'PoodleRideStoryBookInitialPath',
    toArea: 'PinkHouseFoyer',
    bearingDeg: 90,
    direction: 'East',
    nextX: 10,
    nextY: 250,
    gateMessage: 'The sliding wooden doors of the Pink House open before you.',
    steeringMessage: 'Automatically oriented East entering Pink House Foyer.',
    triggerCondition: (nextX) => nextX >= 398,
  },
  {
    fromArea: 'PoodleRideStoryBookInitialPath',
    toArea: 'PoodleRideStoryBookDecisionZone',
    bearingDeg: 270,
    direction: 'West',
    nextX: 45,
    nextY: 25,
    gateMessage: 'You ride back through the gates into the decision zone.',
    steeringMessage: 'Automatically oriented West returning to the Decision Zone.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PinkHouseFoyer',
    toArea: 'PoodleRideStoryBookCourse1_Seg1',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'You ride through the ornate North Gate at the East end of the foyer and enter the Story Book Adventure Course!',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: () => false,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg1',
    toArea: 'PinkHouseFoyer',
    bearingDeg: 270,
    direction: 'West',
    nextX: 490,
    nextY: 50,
    gateMessage: 'You ride back through the North Gate and return to the foyer of the Pink House.',
    steeringMessage: 'Automatically oriented West returning to Pink House Foyer.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg1',
    toArea: 'PoodleRideStoryBookCourse1_Break1',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'You complete the first segment and enter a reading break area.',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: (nextX) => nextX >= 498,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Break1',
    toArea: 'PoodleRideStoryBookCourse1_Seg1',
    bearingDeg: 270,
    direction: 'West',
    nextX: 495,
    nextY: 25,
    gateMessage: 'Returning West along Segment 1.',
    steeringMessage: 'Automatically oriented West along the course path.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Break1',
    toArea: 'PoodleRideStoryBookCourse1_Seg2',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'Segment 2 begins!',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: (nextX) => nextX >= 48,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg2',
    toArea: 'PoodleRideStoryBookCourse1_Break1',
    bearingDeg: 270,
    direction: 'West',
    nextX: 45,
    nextY: 25,
    gateMessage: 'Returning to the first reading break.',
    steeringMessage: 'Automatically oriented West along the course path.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg2',
    toArea: 'PoodleRideStoryBookCourse1_Break2',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'You reach the second reading break.',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: (nextX) => nextX >= 498,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Break2',
    toArea: 'PoodleRideStoryBookCourse1_Seg2',
    bearingDeg: 270,
    direction: 'West',
    nextX: 495,
    nextY: 25,
    gateMessage: 'Returning West along Segment 2.',
    steeringMessage: 'Automatically oriented West along the course path.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Break2',
    toArea: 'PoodleRideStoryBookCourse1_Seg3',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'Segment 3 begins!',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: (nextX) => nextX >= 48,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg3',
    toArea: 'PoodleRideStoryBookCourse1_Break2',
    bearingDeg: 270,
    direction: 'West',
    nextX: 45,
    nextY: 25,
    gateMessage: 'Returning to the second reading break.',
    steeringMessage: 'Automatically oriented West along the course path.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg3',
    toArea: 'PoodleRideStoryBookCourse1_Break3',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'You reach the final reading break.',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: (nextX) => nextX >= 498,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Break3',
    toArea: 'PoodleRideStoryBookCourse1_Seg3',
    bearingDeg: 270,
    direction: 'West',
    nextX: 495,
    nextY: 25,
    gateMessage: 'Returning West along Segment 3.',
    steeringMessage: 'Automatically oriented West along the course path.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Break3',
    toArea: 'PoodleRideStoryBookCourse1_Seg4',
    bearingDeg: 90,
    direction: 'East',
    nextX: 10,
    nextY: 25,
    gateMessage: 'The final segment begins!',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: (nextX) => nextX >= 48,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg4',
    toArea: 'PoodleRideStoryBookCourse1_Break3',
    bearingDeg: 270,
    direction: 'West',
    nextX: 45,
    nextY: 25,
    gateMessage: 'Returning to the third reading break.',
    steeringMessage: 'Automatically oriented West along the course path.',
    triggerCondition: (nextX) => nextX <= 1,
  },
  {
    fromArea: 'PoodleRideStoryBookCourse1_Seg4',
    toArea: 'PoodleRideStoryBookGoalZone',
    bearingDeg: 90,
    direction: 'East',
    nextX: 25,
    nextY: 45,
    gateMessage: 'You have reached the Goal Zone!',
    steeringMessage: 'Automatically oriented East into the Goal Zone.',
    triggerCondition: (nextX) => nextX >= 995,
  },
  {
    fromArea: 'PoodleRideStoryBookGoalZone',
    toArea: 'PoodleRideStoryBookCourse1_Seg4',
    bearingDeg: 270,
    direction: 'West',
    nextX: 990,
    nextY: 25,
    gateMessage: 'Returning West to Story Book Segment 4.',
    steeringMessage: 'Facing West returning to course segment 4.',
    triggerCondition: (_nextX, nextY) => nextY >= 48,
  },
  {
    fromArea: 'PoodleRideStoryBookGoalZone',
    toArea: 'WandasWarpHouse',
    bearingDeg: 180,
    direction: 'South',
    nextX: 250,
    nextY: 10,
    requiresStarScore: 1000,
    gateMessage: 'You ride through the portal gate and return to the Warp Hub!',
    steeringMessage: "Facing South entering Wanda's Warp House.",
    triggerCondition: (_nextX, nextY) => nextY <= 5,
  },
  {
    fromArea: 'SelectorHouse',
    toArea: 'Do_You_Remember_This',
    bearingDeg: 90,
    direction: 'East',
    nextX: 0,
    nextY: 200,
    gateMessage: 'You step through the East Gate into World 1, Level 1: Do You Remember This!',
    steeringMessage: 'Automated 360-degree 8-cardinal steering active along the 15,000-foot track.',
    triggerCondition: () => false,
  },
  {
    fromArea: 'Do_You_Remember_This',
    toArea: 'World_1_Level_2',
    bearingDeg: 0,
    direction: 'North',
    nextX: 400,
    nextY: 24,
    gateMessage: 'You pass through the Goal Gate of Do You Remember This! Advancing automatically to World 1, Level 2: Sunlit Courtyard Promenade.',
    steeringMessage: 'Exploratory Arena mode active with Full 360 turning.',
    triggerCondition: (_nextX, _nextY, _w, _h, s) => s !== undefined && s >= computeWorld1PathZoneMetrics(1).lengthFeet,
  },
  {
    fromArea: 'Do_You_Remember_This',
    toArea: 'SelectorHouse',
    bearingDeg: 270,
    direction: 'West',
    nextX: 1980,
    nextY: 1000,
    gateMessage: 'You exit the arena course and return to Selector House.',
    steeringMessage: 'Facing West returning to Selector House.',
    triggerCondition: (_nextX, _nextY, _w, _h, s) => s !== undefined && s <= 0,
  },
];

export class CourseGraphEngine {
  private static segmentMap: Map<string, PathCourseSegment> = new Map(
    COURSE_SEGMENTS.map((s) => [s.id, s])
  );
  private static edgeLookup: Map<string, CourseEdgeTransition> = new Map(
    COURSE_TRANSITION_EDGES.map((e) => [`${e.fromArea}->${e.toArea}`, e])
  );
  private static outgoingEdges: Map<string, CourseEdgeTransition[]> = (() => {
    const map = new Map<string, CourseEdgeTransition[]>();
    for (const edge of COURSE_TRANSITION_EDGES) {
      const list = map.get(edge.fromArea) ?? [];
      list.push(edge);
      map.set(edge.fromArea, list);
    }
    return map;
  })();
  private static connectivityDSU: DisjointSetUnion<string> = (() => {
    const dsu = new DisjointSetUnion<string>();
    for (const seg of COURSE_SEGMENTS) dsu.makeSet(seg.id);
    for (const edge of COURSE_TRANSITION_EDGES) {
      dsu.union(edge.fromArea, edge.toArea);
    }
    return dsu;
  })();

  public static getSegment(areaId: string): PathCourseSegment | undefined {
    return this.segmentMap.get(areaId);
  }

  public static isTrackSegment(areaId: string): boolean {
    if (isDeprecatedAdventurePathArea(areaId)) return false;
    return this.segmentMap.get(areaId)?.isTrackSegment ?? false;
  }

  public static hasDistanceSpine(areaId: string): boolean {
    if (isDeprecatedAdventurePathArea(areaId)) return false;
    return Boolean(this.segmentMap.get(areaId)?.hasDistanceSpine);
  }

  public static getTrackLengthFeet(areaId: string): number | undefined {
    return this.segmentMap.get(areaId)?.lengthFeet;
  }

  public static getZoneBounds(areaId: string): {
    lengthFeet: number;
    startZoneLength: number;
    goalZoneStart: number;
  } | null {
    const seg = this.segmentMap.get(areaId);
    if (!seg) return null;
    const startZoneLength = seg.startZoneLength ?? Math.round(seg.lengthFeet * 0.05);
    const goalZoneStart = seg.goalZoneStart ?? Math.max(startZoneLength, seg.lengthFeet - startZoneLength);
    return {
      lengthFeet: seg.lengthFeet,
      startZoneLength,
      goalZoneStart,
    };
  }

  public static isWideZone(areaId: string): boolean {
    return this.segmentMap.get(areaId)?.isWideZone ?? false;
  }

  public static resolveEdge(fromArea: string, toArea: string): CourseEdgeTransition | undefined {
    return this.edgeLookup.get(`${fromArea}->${toArea}`);
  }

  public static evaluateTransition(
    areaId: string,
    nextX: number,
    nextY: number,
    width: number,
    height: number,
    pathDistanceFeet?: number
  ): CourseEdgeTransition | null {
    const edges = this.outgoingEdges.get(areaId);
    if (!edges) return null;
    for (const edge of edges) {
      if (edge.triggerCondition(nextX, nextY, width, height, pathDistanceFeet)) {
        return edge;
      }
    }
    return null;
  }

  public static findStoryBookSegmentByArcLength(s: number): PathCourseSegment | null {
    return SortingAndSearching.findIntervalByCoordinate(STORYBOOK_MONOTONIC_SEGMENTS, s);
  }

  public static areAreasConnected(areaA: string, areaB: string): boolean {
    return this.connectivityDSU.connected(areaA, areaB);
  }

  /**
   * Evaluates canonical centerline & 5ft-lane perpendicular world coordinates at arc-length s (feet).
   * Pure distance-driven geometry with smooth 360-degree transitions at leg junctions.
   */
  public static evaluatePointAtArcLength(
    areaId: string,
    s: number,
    lane: PathLaneIndex = 0
  ): EvaluatedPathPose {
    const seg = this.segmentMap.get(areaId);
    if (!seg) {
      return {
        s: Math.max(0, s),
        x: s,
        y: 0,
        bearingDeg: 90,
        tangentBearingDeg: 90,
        direction: 'East',
        legIndex: 0,
        isTurningZone: false,
      };
    }

    const clampedS = Math.max(0, Math.min(seg.lengthFeet, Number.isFinite(s) ? s : 0));
    const laneOffset = getLaneCenterOffsetFeet(clampLaneIndex(lane));

    // Snaking continuous Y-axis path (e.g., Soca_Path)
    if (!seg.legs || seg.legs.length === 0) {
      const centerX = seg.dynamicCenterline
        ? seg.dynamicCenterline(seg.axis === 'Y' ? clampedS : seg.centerCoord)
        : seg.axis === 'Y'
        ? seg.centerCoord
        : clampedS;
      const centerY = seg.axis === 'X' ? seg.centerCoord : clampedS;
      const baseBearing = seg.bearingDeg;
      let tangentBearing = baseBearing;
      if (seg.dynamicCenterline && seg.axis === 'Y') {
        const eps = 1;
        const dx = seg.dynamicCenterline(clampedS + eps) - seg.dynamicCenterline(clampedS - eps);
        const dy = 2 * eps;
        tangentBearing = normalizeDeg((Math.atan2(dx, dy) * 180) / Math.PI);
      }
      const rad = (tangentBearing * Math.PI) / 180;
      const rightNx = Math.cos(rad);
      const rightNy = -Math.sin(rad);
      return {
        s: clampedS,
        x: centerX + rightNx * laneOffset,
        y: centerY + rightNy * laneOffset,
        bearingDeg: tangentBearing,
        tangentBearingDeg: tangentBearing,
        direction: bearingToDirection8(tangentBearing),
        legIndex: 0,
        isTurningZone: false,
      };
    }

    // Piecewise multi-leg 8-cardinal spline with smooth C1 360-degree corner blending
    const legs = seg.legs;
    let legIdx = legs.length - 1;
    for (let i = 0; i < legs.length; i++) {
      if (clampedS <= legs[i].endS) {
        legIdx = i;
        break;
      }
    }
    const leg = legs[legIdx];
    const localS = clampedS - leg.startS;
    const legLen = Math.max(1, leg.endS - leg.startS);
    const radLeg = (leg.bearingDeg * Math.PI) / 180;
    let centerX = leg.startX + Math.sin(radLeg) * localS;
    let centerY = leg.startY + Math.cos(radLeg) * localS;

    const baseHalfTurn = Math.max(20, Math.min(200, seg.turnTransitionFeet ?? 120));
    let tangentBearing = leg.bearingDeg;
    let isTurningZone = false;

    const prevHalfTurn =
      legIdx > 0
        ? Math.min(baseHalfTurn, legLen * 0.45, Math.max(1, legs[legIdx - 1].endS - legs[legIdx - 1].startS) * 0.45)
        : 0;
    const nextHalfTurn =
      legIdx < legs.length - 1
        ? Math.min(baseHalfTurn, legLen * 0.45, Math.max(1, legs[legIdx + 1].endS - legs[legIdx + 1].startS) * 0.45)
        : 0;

    // True C1-continuous quadratic Bezier corner fillet across leg junctions for any arbitrary heading pair
    if (legIdx > 0 && localS < prevHalfTurn && prevHalfTurn > 0) {
      const prevLeg = legs[legIdx - 1];
      const radPrev = (prevLeg.bearingDeg * Math.PI) / 180;
      const u = 0.5 + (localS / prevHalfTurn) * 0.5;
      const oneMinusU = 1 - u;
      const p0x = leg.startX - Math.sin(radPrev) * prevHalfTurn;
      const p0y = leg.startY - Math.cos(radPrev) * prevHalfTurn;
      const p1x = leg.startX;
      const p1y = leg.startY;
      const p2x = leg.startX + Math.sin(radLeg) * prevHalfTurn;
      const p2y = leg.startY + Math.cos(radLeg) * prevHalfTurn;
      centerX = oneMinusU * oneMinusU * p0x + 2 * oneMinusU * u * p1x + u * u * p2x;
      centerY = oneMinusU * oneMinusU * p0y + 2 * oneMinusU * u * p1y + u * u * p2y;
      const tx = 2 * oneMinusU * (p1x - p0x) + 2 * u * (p2x - p1x);
      const ty = 2 * oneMinusU * (p1y - p0y) + 2 * u * (p2y - p1y);
      tangentBearing = Math.hypot(tx, ty) > 1e-6
        ? normalizeDeg((Math.atan2(tx, ty) * 180) / Math.PI)
        : lerpAngleShortestArc(prevLeg.bearingDeg, leg.bearingDeg, smoothstep01(u));
      isTurningZone = true;
    } else if (legIdx < legs.length - 1 && leg.endS - clampedS < nextHalfTurn && nextHalfTurn > 0) {
      const nextLeg = legs[legIdx + 1];
      const radNext = (nextLeg.bearingDeg * Math.PI) / 180;
      const distBeforeCorner = leg.endS - clampedS;
      const u = 0.5 * (1 - distBeforeCorner / nextHalfTurn);
      const oneMinusU = 1 - u;
      const p1x = nextLeg.startX;
      const p1y = nextLeg.startY;
      const p0x = p1x - Math.sin(radLeg) * nextHalfTurn;
      const p0y = p1y - Math.cos(radLeg) * nextHalfTurn;
      const p2x = p1x + Math.sin(radNext) * nextHalfTurn;
      const p2y = p1y + Math.cos(radNext) * nextHalfTurn;
      centerX = oneMinusU * oneMinusU * p0x + 2 * oneMinusU * u * p1x + u * u * p2x;
      centerY = oneMinusU * oneMinusU * p0y + 2 * oneMinusU * u * p1y + u * u * p2y;
      const tx = 2 * oneMinusU * (p1x - p0x) + 2 * u * (p2x - p1x);
      const ty = 2 * oneMinusU * (p1y - p0y) + 2 * u * (p2y - p1y);
      tangentBearing = Math.hypot(tx, ty) > 1e-6
        ? normalizeDeg((Math.atan2(tx, ty) * 180) / Math.PI)
        : lerpAngleShortestArc(leg.bearingDeg, nextLeg.bearingDeg, smoothstep01(u));
      isTurningZone = true;
    }

    const radTangent = (tangentBearing * Math.PI) / 180;
    // Perpendicular Right unit normal for screen/compass bearing theta (0=North(+Y), 90=East(+X))
    const rightNx = Math.cos(radTangent);
    const rightNy = -Math.sin(radTangent);

    return {
      s: clampedS,
      x: centerX + rightNx * laneOffset,
      y: centerY + rightNy * laneOffset,
      bearingDeg: tangentBearing,
      tangentBearingDeg: tangentBearing,
      direction: bearingToDirection8(tangentBearing),
      legIndex: legIdx,
      isTurningZone,
    };
  }

  /**
   * Advances or reverses along a distance-spine track purely by arc distance s (feet),
   * never modifying lateral X/Y directly.
   */
  public static advanceAlongPath(
    areaId: string,
    currentS: number,
    deltaForwardFeet: number,
    lane: PathLaneIndex
  ): {
    nextS: number;
    rawNextS: number;
    pose: EvaluatedPathPose;
    reachedGoalGate: boolean;
    reachedStartGate: boolean;
  } {
    const seg = this.segmentMap.get(areaId);
    const maxS = seg?.lengthFeet ?? 15000;
    const rawNextS = (Number.isFinite(currentS) ? currentS : 0) + deltaForwardFeet;
    const reachedGoalGate = rawNextS >= maxS;
    const reachedStartGate = rawNextS <= 0;
    const nextS = Math.max(0, Math.min(maxS, rawNextS));
    const pose = this.evaluatePointAtArcLength(areaId, nextS, lane);
    return {
      nextS,
      rawNextS,
      pose,
      reachedGoalGate,
      reachedStartGate,
    };
  }

  public static resolveLaneWorldCoordinates(
    areaId: string,
    gridX: number,
    gridY: number,
    lane: PathLaneIndex,
    pathDistanceFeet?: number
  ): { x: number; y: number } {
    const seg = this.segmentMap.get(areaId);
    if (!seg || !seg.isTrackSegment) {
      return { x: gridX, y: gridY };
    }

    if (seg.hasDistanceSpine && pathDistanceFeet !== undefined) {
      const pose = this.evaluatePointAtArcLength(areaId, pathDistanceFeet, lane);
      return { x: pose.x, y: pose.y };
    }

    const offsetFeet = getLaneCenterOffsetFeet(lane);
    if (seg.axis === 'X') {
      const centerlineY = seg.dynamicCenterline ? seg.dynamicCenterline(gridX) : seg.centerCoord;
      return { x: gridX, y: centerlineY - offsetFeet };
    } else {
      const centerlineX = seg.dynamicCenterline ? seg.dynamicCenterline(gridY) : seg.centerCoord;
      return { x: centerlineX + offsetFeet, y: gridY };
    }
  }

  public static shiftLaneRelativeToHeading(
    areaId: string,
    currentLane: PathLaneIndex,
    inputDelta: -1 | 1,
    riderRotationDeg: number,
    pathDistanceFeet?: number
  ): PathLaneIndex {
    const seg = this.segmentMap.get(areaId);
    if (!seg) return clampLaneIndex(currentLane + inputDelta);

    const localBearing =
      seg.hasDistanceSpine && pathDistanceFeet !== undefined
        ? this.evaluatePointAtArcLength(areaId, pathDistanceFeet, currentLane).tangentBearingDeg
        : seg.bearingDeg;

    const diffRad = ((riderRotationDeg - localBearing) * Math.PI) / 180;
    const alignmentSign = Math.cos(diffRad) >= 0 ? 1 : -1;
    return clampLaneIndex(currentLane + inputDelta * alignmentSign);
  }

  public static getProgressAlongSegment(
    areaId: string,
    gridX: number,
    gridY: number,
    pathDistanceFeet?: number
  ): { forwardFeet: number; totalFeet: number; remainingFeet: number; percent: number } | null {
    const seg = this.segmentMap.get(areaId);
    if (!seg) return null;

    const raw = seg.hasDistanceSpine
      ? (pathDistanceFeet ?? (seg.axis === 'X' ? gridX : gridY))
      : seg.axis === 'X'
      ? gridX
      : gridY;

    const forwardFeet = Math.max(0, Math.min(seg.lengthFeet, raw));
    const remainingFeet = Math.max(0, seg.lengthFeet - forwardFeet);
    const percent = seg.lengthFeet > 0 ? (forwardFeet / seg.lengthFeet) * 100 : 0;
    return {
      forwardFeet,
      totalFeet: seg.lengthFeet,
      remainingFeet,
      percent,
    };
  }
}
