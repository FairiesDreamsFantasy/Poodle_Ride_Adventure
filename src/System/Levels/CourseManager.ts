/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '../AI/In-Game/Logic/GameLogic';

/**
 * @deprecated Legacy AdventurePath types and course transition module.
 * Deprecated in favor of CourseGraphEngine 3-lane (5 ft/lane) architecture in
 * src/System/Engine/Computer_Science/Course_Graph/. Retained only for legacy compatibility.
 */
export type CourseArea =
  | 'AdventurePath'
  | 'HedgePath'
  | 'RastafariCave'
  | 'Overpass'
  | 'Suburb'
  | 'OpenTrench'
  | 'FinishLine';

/** @deprecated Replaced by PathCourseSegment in Course_Graph */
export interface CourseSegment {
  area: CourseArea;
  length: number;
  description: string;
}

/** @deprecated Replaced by COURSE_SEGMENTS in Course_Graph */
export const ADVENTURE_COURSE: CourseSegment[] = [];

/** @deprecated Replaced by CourseGraphEngine.getProgressAlongSegment */
export function getCourseProgress(state: GameState) {
  return state.gridY;
}

/**
 * @deprecated AdventurePath transitions are disabled; active courses use CourseGraphEngine.
 */
export function checkCourseTransition(state: GameState): GameState {
  return state;
}
