/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Story Book Course Transition Logic
 * Delegates path & zone graph transitions to CourseGraphEngine.
 */
import { GameState, Direction } from '@/src/System/Engine/Core/Types';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';

export const handleStoryBookCourseTransitions = (
  state: GameState,
  _direction: Direction,
  nextX: number,
  nextY: number,
  currentDims: { width: number; height: number }
) => {
  if (!state.area.includes('StoryBook')) {
    return null;
  }

  const edge = CourseGraphEngine.evaluateTransition(
    state.area,
    nextX,
    nextY,
    currentDims.width,
    currentDims.height,
    state.pathDistanceFeet
  );

  if (!edge) return null;

  if (edge.requiresStarScore !== undefined && state.score < edge.requiresStarScore) {
    return {
      isBlocked: true,
      msg: 'The portal gate is locked. You need a bronze star to pass.',
    };
  }

  return {
    nextArea: edge.toArea,
    nextX: edge.nextX,
    nextY: edge.nextY,
    msg: edge.gateMessage,
  };
};
