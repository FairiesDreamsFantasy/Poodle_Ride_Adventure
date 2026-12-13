/**
 * System/Engine/Computer_Science/Course_Graph/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Graph-Theoretic & Algorithmic Course Architecture.
 *
 * Implements:
 * 1. Calibrated 3-Lane Track Specification (5 ft / lane, 15 ft total width)
 *    scientifically verified against crafted poodle body/head dimensions.
 * 2. Single-Source-of-Truth Piecewise Path Segment Table & Directed Adjacency Graph
 *    with O(1) lookup, O(log N) distance interval binary search, and DSU connectivity.
 * 3. Unified Automated Compass Orientation & Lane Strafing Transition Evaluator
 *    (replacing duplicated hardcoded orientation blocks across Play_Area & OrientationPredictor).
 * 4. Clean deprecation boundary for legacy AdventurePath modules.
 */

import type { Direction } from '@/src/types';
import { POODLE_BODY_WIDTH_MAP } from '@/src/System/Registry/Characters/Poodles/Body_Width/General';
import { POODLE_HEAD_WIDTH_MAP } from '@/src/System/Registry/Characters/Poodles/Head_Width/General';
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

/**
 * Computes lateral margin inside a 5-foot (60-inch) lane for any crafted poodle.
 */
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

/**
 * Legacy AdventurePath areas deprecated in favor of unified 3-lane course architecture.
 */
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
  startS: number; // Cumulative course arc-length start (ft)
  endS: number;   // Cumulative course arc-length end (ft)
  centerCoord: number; // Perpendicular centerline coordinate (Y for X-axis tracks, X for Y-axis tracks)
  laneCount: number;
  laneWidthFeet: number;
  isTrackSegment: boolean;
  isWideZone: boolean;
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
  triggerCondition: (nextX: number, nextY: number, width: number, height: number) => boolean;
}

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

  // Do You Remember This Arena (Eastbound 15,000ft total, 3 lanes x 5ft = 15ft centered at Y=200)
  {
    id: 'Do_You_Remember_This',
    courseId: 'Do_You_Remember_This',
    name: 'Do You Remember This Arena',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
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
    surface: 'Concrete',
    isOutdoor: true,
    startZoneLength: 750,
    goalZoneStart: 14250,
  },

  // Soca Path (Northbound 10,000ft snaking course with 3 calibrated 5ft lanes around dynamic centerline)
  {
    id: 'Soca_Path',
    courseId: 'Soca_Path',
    name: 'Soca Path',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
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
    surface: 'Dirt',
    isOutdoor: true,
    dynamicCenterline: (y: number) => 150 + Math.sin(y / 300) * 80,
  },

  // Elevated Path & Manor Side Paths (Northbound 3 lanes x 5ft = 15ft)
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
  {
    id: 'WestManorPath',
    courseId: 'Manor_Paths',
    name: 'West Manor Path',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'Y',
    bearingDeg: 0,
    direction: 'North',
    widthFeet: TOTAL_PATH_WIDTH_FEET,
    lengthFeet: 7500,
    startS: 0,
    endS: 7500,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
  {
    id: 'EastManorPath',
    courseId: 'Manor_Paths',
    name: 'East Manor Path',
    steeringMode: 'AutoCompassStrafe',
    turningMode: 'FourDirection',
    axis: 'Y',
    bearingDeg: 0,
    direction: 'North',
    widthFeet: TOTAL_PATH_WIDTH_FEET,
    lengthFeet: 7500,
    startS: 0,
    endS: 7500,
    centerCoord: 25,
    laneCount: 3,
    laneWidthFeet: LANE_WIDTH_FEET,
    isTrackSegment: true,
    isWideZone: false,
    surface: 'Dirt',
    isOutdoor: true,
  },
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

/**
 * Monotonic StoryBook course segments for O(log N) binary interval search.
 */
const STORYBOOK_MONOTONIC_SEGMENTS: readonly PathCourseSegment[] = COURSE_SEGMENTS.filter(
  (s) => s.courseId === 'PoodleRideStoryBook' && s.id !== 'PoodleRideStoryBookCourse'
);

export const COURSE_TRANSITION_EDGES: readonly CourseEdgeTransition[] = [
  // Decision Zone -> Initial Path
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
  // Initial Path -> Pink House / Decision Zone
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
  // Pink House Foyer <-> Seg 1
  {
    fromArea: 'PinkHouseFoyer',
    toArea: 'PoodleRideStoryBookCourse1_Seg1',
    bearingDeg: 90,
    direction: 'East',
    nextX: 5,
    nextY: 25,
    gateMessage: 'You ride through the ornate North Gate at the East end of the foyer and enter the Story Book Adventure Course!',
    steeringMessage: 'Automatically oriented East along the course path.',
    triggerCondition: () => false, // Handled by PinkHouseTransitions door threshold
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
  // Seg 1 <-> Break 1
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
  // Break 1 <-> Seg 2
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
  // Seg 2 <-> Break 2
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
  // Break 2 <-> Seg 3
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
  // Seg 3 <-> Break 3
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
  // Break 3 <-> Seg 4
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
  // Seg 4 <-> GoalZone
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
  // GoalZone -> WandasWarpHouse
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
  // SelectorHouse <-> Do_You_Remember_This
  {
    fromArea: 'SelectorHouse',
    toArea: 'Do_You_Remember_This',
    bearingDeg: 90,
    direction: 'East',
    nextX: 10,
    nextY: 200,
    gateMessage: 'You step through the East Gate into the Do You Remember This arena!',
    steeringMessage: 'Automatically oriented East along the 3-lane childhood arena path.',
    triggerCondition: () => false,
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
    triggerCondition: (nextX) => nextX <= 10,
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
    height: number
  ): CourseEdgeTransition | null {
    const edges = this.outgoingEdges.get(areaId);
    if (!edges) return null;
    for (const edge of edges) {
      if (edge.triggerCondition(nextX, nextY, width, height)) {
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
   * Resolves the exact 5ft-lane perpendicular world coordinate for a rider on an active path segment.
   */
  public static resolveLaneWorldCoordinates(
    areaId: string,
    gridX: number,
    gridY: number,
    lane: PathLaneIndex
  ): { x: number; y: number } {
    const seg = this.segmentMap.get(areaId);
    if (!seg || !seg.isTrackSegment) {
      return { x: gridX, y: gridY };
    }

    const offsetFeet = getLaneCenterOffsetFeet(lane);
    if (seg.axis === 'X') {
      // Eastbound (90 deg): perpendicular Right (+90 -> 180 deg = -Y), Left (-1) = +Y
      const centerlineY = seg.dynamicCenterline ? seg.dynamicCenterline(gridX) : seg.centerCoord;
      const targetY = centerlineY - offsetFeet;
      return { x: gridX, y: targetY };
    } else {
      // Northbound (0 deg): perpendicular Right (+90 -> 90 deg = +X), Left (-1) = -X
      const centerlineX = seg.dynamicCenterline ? seg.dynamicCenterline(gridY) : seg.centerCoord;
      const targetX = centerlineX + offsetFeet;
      return { x: targetX, y: gridY };
    }
  }

  /**
   * Maps a relative left (-1) or right (+1) input press to the canonical 3-lane track index,
   * accounting for whether the rider faces along or opposite the track's forward bearing.
   */
  public static shiftLaneRelativeToHeading(
    areaId: string,
    currentLane: PathLaneIndex,
    inputDelta: -1 | 1,
    riderRotationDeg: number
  ): PathLaneIndex {
    const seg = this.segmentMap.get(areaId);
    if (!seg) return clampLaneIndex(currentLane + inputDelta);

    const diffRad = ((riderRotationDeg - seg.bearingDeg) * Math.PI) / 180;
    const alignmentSign = Math.cos(diffRad) >= 0 ? 1 : -1;
    return clampLaneIndex(currentLane + inputDelta * alignmentSign);
  }

  /**
   * Computes forward progress along the active course segment (feet) and remaining distance to end.
   */
  public static getProgressAlongSegment(
    areaId: string,
    gridX: number,
    gridY: number
  ): { forwardFeet: number; totalFeet: number; remainingFeet: number; percent: number } | null {
    const seg = this.segmentMap.get(areaId);
    if (!seg) return null;
    const raw = seg.axis === 'X' ? gridX : gridY;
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
