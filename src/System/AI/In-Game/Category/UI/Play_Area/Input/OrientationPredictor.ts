/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/UI/Play_Area/Input/OrientationPredictor.ts
 *
 * Imprint: Fairies Dreams & Fantasy
 * Unified Algorithmic Orientation, 3-Lane (5 ft/lane) Auto-Steering & Compass Predictor.
 *
 * Powered by CourseGraphEngine and PlaceResolverGeneralEngine (zero hardcoded orientation blocks).
 * Invariants:
 * 1. Track segments engage automated compass steering with 3-lane (5 ft/lane) manual lane switching.
 * 2. Wide zones & exploratory arenas restore manual turning cleanly and reset lane offset.
 * 3. Automated steering announcements strictly respect gameState.notifications.automatedTurning (OFF by default).
 */

import { Dispatch, SetStateAction, MutableRefObject } from 'react';
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  CourseGraphEngine,
  LANE_WIDTH_FEET,
  PATH_LANE_COUNT,
} from '@/src/System/Engine/Computer_Science/Course_Graph';
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';

export interface OrientationPredictorContext {
  gameState: GameState;
  prevAreaRef: MutableRefObject<string>;
  setGameState: Dispatch<SetStateAction<GameState>>;
  speak: (text: string, locale?: string) => void;
  announceToScreenReader: (msg: string) => void;
}

export function evaluateOrientationAndStrafing(context: OrientationPredictorContext): void {
  const { gameState, prevAreaRef, setGameState, speak, announceToScreenReader } = context;

  if (!gameState.isPlaying || !gameState.area) return;

  const currentArea = gameState.area;
  const prevArea = prevAreaRef.current;

  const isTrack = CourseGraphEngine.isTrackSegment(currentArea);
  const isWide = CourseGraphEngine.isWideZone(currentArea);
  const seg = CourseGraphEngine.getSegment(currentArea);
  const shouldAnnounceAutoSteering = Boolean(gameState.notifications?.automatedTurning);

  const maybeAnnounceAuto = (msg: string) => {
    if (!shouldAnnounceAutoSteering) return;
    speak(msg, 'EN_US');
    announceToScreenReader(msg);
  };

  // 1. Resolve algorithmic turning mode via CourseGraph segment or PlaceResolver
  const targetMode = isTrack
    ? (seg?.turningMode ?? 'FourDirection')
    : PlaceResolverGeneralEngine.getTurningMode(currentArea);

  const stateUpdates: Partial<GameState> = {};

  if (gameState.arrowKeyTurningMode !== targetMode) {
    stateUpdates.arrowKeyTurningMode = targetMode;
  }

  // 2. Automated 3-Lane (5 ft/lane) Strafing activation / deactivation rules
  if (isTrack && !gameState.isStrafingEnabled) {
    stateUpdates.isStrafingEnabled = true;
    stateUpdates.currentLane = 0;
    stateUpdates.laneVisualOffset = 0;
    maybeAnnounceAuto(
      `Course track detected. Automated compass steering is active across ${PATH_LANE_COUNT} lanes (${LANE_WIDTH_FEET} feet per lane). Use left and right controls to switch lanes.`
    );
  } else if ((isWide || !isTrack) && gameState.isStrafingEnabled) {
    stateUpdates.isStrafingEnabled = false;
    stateUpdates.currentLane = 0;
    stateUpdates.laneVisualOffset = 0;
    maybeAnnounceAuto(
      'Open zone reached. Automated lane steering is off and manual turning controls are restored.'
    );
  }

  // 3. Graph-Based Automated Compass Orientation on Area Transitions
  if (prevArea && prevArea !== currentArea) {
    const edge = CourseGraphEngine.resolveEdge(prevArea, currentArea);
    if (seg?.hasDistanceSpine) {
      const startS = Math.max(0, Math.min(seg.lengthFeet, gameState.pathDistanceFeet ?? 0));
      const pose = CourseGraphEngine.evaluatePointAtArcLength(currentArea, startS, 0);
      stateUpdates.pathDistanceFeet = startS;
      stateUpdates.gridX = pose.x;
      stateUpdates.gridY = pose.y;
      stateUpdates.rotation = pose.bearingDeg;
      stateUpdates.direction = pose.direction;
      stateUpdates.currentLane = 0;
      stateUpdates.laneVisualOffset = 0;
      maybeAnnounceAuto(edge?.steeringMessage ?? `Automatically oriented ${pose.direction} along ${seg.name}.`);
    } else if (edge) {
      stateUpdates.rotation = edge.bearingDeg;
      stateUpdates.direction = edge.direction;
      if (isTrack) {
        stateUpdates.currentLane = 0;
        stateUpdates.laneVisualOffset = 0;
      }
      maybeAnnounceAuto(edge.steeringMessage);
    } else if (seg && seg.isTrackSegment) {
      stateUpdates.rotation = seg.bearingDeg;
      stateUpdates.direction = seg.direction;
      stateUpdates.currentLane = 0;
      stateUpdates.laneVisualOffset = 0;
      maybeAnnounceAuto(`Automatically oriented ${seg.direction} along ${seg.name}.`);
    }
  }

  // 4. Commit batched state updates
  if (Object.keys(stateUpdates).length > 0) {
    setGameState((prev) => ({ ...prev, ...stateUpdates }));
  }

  prevAreaRef.current = currentArea;
}
