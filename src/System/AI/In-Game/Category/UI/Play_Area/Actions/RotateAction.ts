/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/UI/Play_Area/Actions/RotateAction.ts
 *
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Rotation & Track Lane-Shift Pipeline for Poodle Ride Adventure.
 */

import { Dispatch, SetStateAction, MutableRefObject } from 'react';
import { Direction, DIRECTIONS, GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';

export interface RotateActionContext {
  gameStateRef: MutableRefObject<GameState>;
  lastRotateTime: MutableRefObject<number>;
  setGameState: Dispatch<SetStateAction<GameState>>;
  speak: (text: string, locale?: string) => void;
  announceToScreenReader: (msg: string) => void;
  moveForward: (
    isTappedOverride?: boolean,
    strafeDir?: 'Left' | 'Right',
    moveAngleOverride?: number,
    isReverseMode?: boolean
  ) => void;
}

export function executePoodleRotate(delta: number, context: RotateActionContext): void {
  const {
    gameStateRef,
    lastRotateTime,
    setGameState,
    speak,
    announceToScreenReader,
    moveForward
  } = context;

  if (gameStateRef.current.showDiagnostics) {
    DiagnosticManager.logInteraction('Rotation', delta > 0 ? 'Right' : 'Left');
  }

  const now = Date.now();
  if (now - lastRotateTime.current < 200) return;
  lastRotateTime.current = now;

  const state = gameStateRef.current;

  // Route turning inputs on active 3-lane tracks to calibrated 5ft lane switching
  if (CourseGraphEngine.isTrackSegment(state.area)) {
    moveForward(false, delta < 0 ? 'Left' : 'Right');
    return;
  }

  const turningMode = state.arrowKeyTurningMode || 'FourDirection';
  let nextDirection: Direction;
  let newRotDegrees = state.rotation;

  if (turningMode === 'FourDirection') {
    const CARDINALS: Direction[] = ['North', 'East', 'South', 'West'];
    const currentDir = state.direction;
    const currentIndex = CARDINALS.indexOf(currentDir);
    if (currentIndex !== -1) {
      const nextIndex = (currentIndex + delta + CARDINALS.length) % CARDINALS.length;
      nextDirection = CARDINALS[nextIndex];
    } else {
      if (currentDir === 'Northeast') nextDirection = delta === -1 ? 'North' : 'East';
      else if (currentDir === 'Southeast') nextDirection = delta === -1 ? 'East' : 'South';
      else if (currentDir === 'Southwest') nextDirection = delta === -1 ? 'South' : 'West';
      else nextDirection = delta === -1 ? 'West' : 'North';
    }

    if (nextDirection === 'North') newRotDegrees = 0;
    else if (nextDirection === 'East') newRotDegrees = 90;
    else if (nextDirection === 'South') newRotDegrees = 180;
    else newRotDegrees = 270;
  } else if (turningMode === 'EightDirection') {
    const currentIndex = DIRECTIONS.indexOf(state.direction);
    const nextIndex = (currentIndex + delta + DIRECTIONS.length) % DIRECTIONS.length;
    nextDirection = DIRECTIONS[nextIndex];

    if (nextDirection === 'North') newRotDegrees = 0;
    else if (nextDirection === 'Northeast') newRotDegrees = 45;
    else if (nextDirection === 'East') newRotDegrees = 90;
    else if (nextDirection === 'Southeast') newRotDegrees = 135;
    else if (nextDirection === 'South') newRotDegrees = 180;
    else if (nextDirection === 'Southwest') newRotDegrees = 225;
    else if (nextDirection === 'West') newRotDegrees = 270;
    else if (nextDirection === 'Northwest') newRotDegrees = 315;
  } else {
    // Full360 turning logic
    newRotDegrees = (state.rotation + delta * 15 + 360) % 360;

    const points: { angle: number; label: Direction }[] = [
      { angle: 0, label: 'North' },
      { angle: 45, label: 'Northeast' },
      { angle: 90, label: 'East' },
      { angle: 135, label: 'Southeast' },
      { angle: 180, label: 'South' },
      { angle: 225, label: 'Southwest' },
      { angle: 270, label: 'West' },
      { angle: 315, label: 'Northwest' },
      { angle: 360, label: 'North' }
    ];
    const closest = points.slice().sort((a, b) => {
      const diffA = Math.min(Math.abs(newRotDegrees - a.angle), 360 - Math.abs(newRotDegrees - a.angle));
      const diffB = Math.min(Math.abs(newRotDegrees - b.angle), 360 - Math.abs(newRotDegrees - b.angle));
      return diffA - diffB;
    })[0];
    nextDirection = closest.label;
  }

  const turnDir = delta === -1 ? 'left' : 'right';
  const msg = state.notifications.truncateTurning
    ? (turningMode === 'Full360' ? `${nextDirection} ${Math.round(newRotDegrees)}` : nextDirection)
    : (turningMode === 'Full360'
        ? `Turning ${turnDir}. Facing ${nextDirection} at ${Math.round(newRotDegrees)} degrees`
        : `Turning ${turnDir}. Facing ${nextDirection}`);

  speak(msg, 'EN_US');
  announceToScreenReader(msg);

  setGameState(prev => ({
    ...prev,
    direction: nextDirection,
    rotation: newRotDegrees
  }));
}
