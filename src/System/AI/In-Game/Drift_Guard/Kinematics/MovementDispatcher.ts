/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Drift_Guard/Kinematics/MovementDispatcher.ts
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Kinematics and Movement Dispatcher with Zero-Drift Stabilization.
 * 
 * Handles:
 * 1. Standard Discrete Grid Kinematics & Cedella Joystick Input Processing.
 * 2. Precise Continuous Angle Kinematics with Symplectic Euler Integration.
 * 3. Step Distance Processing & Authentic Audio Pacing (Walk, Slow Walk, Very Slow Walk, Gallop).
 * 4. Ramp Step Counting (5-beep acoustic indicator and 5-beep elegant bark).
 * 5. Spatial Audio Cues (Garden wind chimes, Street sounds, Elevated path milestones).
 * 6. Dynamic Coin Collection & Diagnostics recording throttled to ~30fps for CPU/RAM conservation.
 */

import { Dispatch, SetStateAction, MutableRefObject } from 'react';
import { GameState, MOVE_COOLDOWN, FOYER_DESCRIPTIONS } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { calculateMovement } from '@/src/System/Engine/Movement/M/Movement';
import { checkCollision } from '@/src/System/Engine/Core/C/Collision';
import { checkAnnouncementFlags } from '@/src/System/Engine/Core/Announcement';
import { checkCoinCollection } from '@/src/System/Items/Coins';
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import { InputContext } from '@/src/System/InputTypes';
import { handleMovementInput } from '@/src/System/InputHandler';
import { formulateAreaMetrics as formulateArenaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { playActiveGaitAudio } from '@/src/System/AI/In-Game/Category/Sound/MovementAcousticsAI';
import {
  advanceGallopRunUpState,
  getCalibratedForwardStepFeet,
  getCalibratedMovementCooldownMs,
  resetGallopRunUpState,
} from '@/src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic';

export interface MovementDispatcherContext {
  gameStateRef: MutableRefObject<GameState>;
  setGameState: Dispatch<SetStateAction<GameState>>;
  keysPressed: MutableRefObject<Set<string>>;
  lastFrameTime: MutableRefObject<number>;
  lastMoveTime: MutableRefObject<number>;
  lastRotateTime: MutableRefObject<number>;
  lastJoystickRotationTime: MutableRefObject<number>;
  lastAnnouncedJoystickAngle: MutableRefObject<number>;
  lastReactUpdateTime: MutableRefObject<number>;
  audio: any;
  systems: any;
  speak: (text: string, locale?: string) => void;
  announceToScreenReader: (msg: string) => void;
  bark: (msg?: string, isCore?: boolean, count?: number, area?: string) => void;
  moveForward: (isTappedOverride?: boolean, strafeDir?: 'Left' | 'Right', moveAngleOverride?: number, isReverseMode?: boolean) => void;
  moveReverse: (steps?: number) => void;
  rotate: (degrees: number) => void;
  mt: (text: string) => string;
}

const lastDispatcherDoorwayStepMs = new WeakMap<object, number>();

export function handleStandardKinematics(
  time: number,
  ctx: MovementDispatcherContext
): void {
  const {
    gameStateRef,
    setGameState,
    keysPressed,
    lastMoveTime,
    lastRotateTime,
    lastJoystickRotationTime,
    lastAnnouncedJoystickAngle,
    lastReactUpdateTime,
    audio,
    systems,
    speak,
    announceToScreenReader,
    moveForward,
    moveReverse,
    rotate
  } = ctx;

  const state = gameStateRef.current;

  const inputCtx: InputContext = {
    gameState: state,
    keysPressed: keysPressed.current,
    time: Date.now(),
    lastMoveTime: lastMoveTime.current,
    lastRotateTime: lastRotateTime.current,
    lastJoystickRotationTime: lastJoystickRotationTime.current,
    lastAnnouncedJoystickAngle: lastAnnouncedJoystickAngle.current || 0,
    audio,
    systems,
    speak,
    announceToScreenReader,
    moveForward,
    moveReverse,
    rotate,
    setGameState
  };

  const results = handleMovementInput(inputCtx, lastReactUpdateTime.current);

  // If no move command was issued and we were previously moving, reset speed & gallop momentum
  const now = Date.now();
  const activeCooldown = getCalibratedMovementCooldownMs(
    state.ridingAnimal,
    state.movementMode,
    state.targetSpeed,
    MOVE_COOLDOWN
  );
  if (
    results.lastMoveTime === undefined &&
    (state.speed !== 0 || (state.consecutiveGallopStrides ?? 0) > 0) &&
    now - lastMoveTime.current > activeCooldown + 50
  ) {
    setGameState(prev => ({ ...prev, speed: 0, ...resetGallopRunUpState() }));
  }

  if (results.lastMoveTime !== undefined) lastMoveTime.current = results.lastMoveTime;
  if (results.lastRotateTime !== undefined) lastRotateTime.current = results.lastRotateTime;
  if (results.lastJoystickRotationTime !== undefined)
    lastJoystickRotationTime.current = results.lastJoystickRotationTime;
  if (results.lastAnnouncedJoystickAngle !== undefined)
    lastAnnouncedJoystickAngle.current = results.lastAnnouncedJoystickAngle;
  if (results.lastReactUpdateTime !== undefined)
    lastReactUpdateTime.current = results.lastReactUpdateTime;
}

export function handlePreciseKinematics(
  time: number,
  ctx: MovementDispatcherContext
): void {
  const {
    gameStateRef,
    setGameState,
    keysPressed,
    lastFrameTime,
    lastMoveTime,
    lastRotateTime,
    lastReactUpdateTime,
    audio,
    speak,
    announceToScreenReader,
    bark,
    mt
  } = ctx;

  const state = gameStateRef.current;
  const now = Date.now();
  if (state.isAutomated) return;

  if (!lastFrameTime.current) {
    lastFrameTime.current = time;
    return;
  }
  let dt = (time - lastFrameTime.current) / 1000; // seconds
  if (dt > 0.1) dt = 0.1; // Clamp dt to prevent large delta spikes
  lastFrameTime.current = time;

  const update = calculateMovement(
    state,
    keysPressed.current,
    dt,
    now,
    lastRotateTime.current
  );

  const {
    gridX: nextX,
    gridY: nextY,
    speed: newSpeed,
    rotation: newRotation,
    direction: currentDir,
    pathDistanceFeet: proposedS,
    currentLane: nextLane,
    laneVisualOffset: nextLaneOffset,
    announcement
  } = update;

  if (announcement) {
    speak(announcement, 'EN_US');
    announceToScreenReader(announcement);
    lastRotateTime.current = now;
  } else if (nextLane !== undefined && nextLane !== (state.currentLane ?? 0)) {
    lastRotateTime.current = now;
  }

  // Determine travel direction for collisions and spatial announcements
  const isUp =
    keysPressed.current.has('ArrowUp') ||
    (state.keyboardLayout === 'Arden Denis' && keysPressed.current.has('KeyW'));
  const isDown =
    keysPressed.current.has('ArrowDown') ||
    (state.keyboardLayout === 'Arden Denis' && keysPressed.current.has('KeyS'));

  if (isUp || isDown) {
    if (now - lastMoveTime.current > 1000) {
      if (state.notifications.announceDirection) {
        const msg = isUp ? 'Moving forward.' : 'Backing up.';
        announceToScreenReader(msg);
      }
      lastMoveTime.current = now;
    }
  }

  const stateWithProposedS: GameState =
    proposedS !== undefined ? { ...state, pathDistanceFeet: proposedS } : state;

  const collision = checkCollision(
    state.gridX,
    state.gridY,
    nextX,
    nextY,
    state.level as any,
    state.area,
    currentDir,
    state.doorwayStep,
    stateWithProposedS
  );

  let effectiveDoorwayStep = collision.nextDoorwayStep;
  let didFireCollisionBark = false;
  const isDoorwayProgression =
    !collision.isBlocked &&
    (collision.nextDoorwayStep !== state.doorwayStep || collision.shouldBark);

  if (isDoorwayProgression) {
    const doorwayCadenceMs = getCalibratedMovementCooldownMs(
      state.ridingAnimal,
      state.movementMode,
      state.targetSpeed,
      MOVE_COOLDOWN
    );
    const prevDoorwayStepMs = lastDispatcherDoorwayStepMs.get(gameStateRef) ?? 0;
    const isThrottledDoorwayTick =
      (state.doorwayStep > 0 || collision.shouldBark) &&
      now - prevDoorwayStepMs < doorwayCadenceMs;

    if (isThrottledDoorwayTick && collision.nextArea === state.area) {
      effectiveDoorwayStep = state.doorwayStep;
    } else {
      lastDispatcherDoorwayStepMs.set(gameStateRef, now);
      if (collision.shouldBark) {
        bark(collision.barkMsg, true, collision.barkCount, collision.barkArea);
        didFireCollisionBark = true;
      }
    }
  }

  const announcementUpdates = checkAnnouncementFlags(
    state,
    collision.nextArea,
    collision.nextX,
    collision.nextY
  );

  const nextSeg = CourseGraphEngine.getSegment(collision.nextArea);
  const resolvedPathS =
    collision.nextArea !== state.area
      ? (collision.nextPathDistanceFeet ?? 0)
      : nextSeg?.hasDistanceSpine && proposedS !== undefined
      ? Math.max(0, Math.min(nextSeg.lengthFeet, proposedS))
      : state.pathDistanceFeet ?? 0;

  let newState = { ...state, ...announcementUpdates };
  if (collision.isBlocked) {
    DiagnosticManager.logCollision(
      collision.nextX,
      collision.nextY,
      state.area,
      collision.wallDesc
    );
    newState = {
      ...newState,
      gridX: collision.nextX,
      gridY: collision.nextY,
      pathDistanceFeet: state.pathDistanceFeet ?? 0,
      speed: 0,
      rotation: newRotation,
      direction: currentDir,
      doorwayStep: collision.nextDoorwayStep,
      isRampStep: collision.isRampStep || false,
      isDescending: collision.isDescending || false,
      area: collision.nextArea as any,
      level: collision.nextLevel as any,
      isLevelComplete: collision.isLevelComplete || false
    };
    if (collision.wallDesc) {
      const desc = mt(collision.wallDesc);
      speak(desc, 'EN_US');
      announceToScreenReader(desc);
      audio.playWallHit(state.area);
      setGameState(prev => ({ ...prev, speed: 0 }));
    }
  } else {
    if (Math.abs(newSpeed) > 1) {
      DiagnosticManager.logMovement(collision.nextX, collision.nextY, state.area, newSpeed);
    }
    const nextDir = collision.nextDirection || currentDir;
    const nextRot = collision.nextRotation ?? newRotation;
    newState = {
      ...newState,
      gridX: collision.nextX,
      gridY: collision.nextY,
      pathDistanceFeet: resolvedPathS,
      speed: newSpeed,
      rotation: nextRot,
      direction: nextDir,
      currentLane: collision.nextArea !== state.area ? 0 : (nextLane ?? state.currentLane ?? 0),
      laneVisualOffset: collision.nextArea !== state.area ? 0 : (nextLaneOffset ?? state.laneVisualOffset ?? 0),
      doorwayStep: effectiveDoorwayStep,
      isRampStep: collision.isRampStep || false,
      isDescending: collision.isDescending || false,
      area: collision.nextArea as any,
      level: collision.nextLevel as any,
      isLevelComplete: collision.isLevelComplete || false
    };
    if (collision.msg) {
      speak(mt(collision.msg), 'EN_US');
      announceToScreenReader(mt(collision.msg));
    }
  }

  // Handle Southwest Rectangle Announcement for Precise Movement
  if (announcementUpdates.hasAnnouncedSouthwestRectangle) {
    speak(FOYER_DESCRIPTIONS.SOUTHWEST_RECTANGLE, 'EN_US');
  }

  if (announcementUpdates.hasAnnouncedSkyRampAscent) {
    speak('You are starting your ascent up the Sky Ramp towards the Mezzanine.', 'EN_US');
  }

  if (announcementUpdates.hasAnnouncedSkyRampDescent) {
    speak('You are starting your descent down the Sky Ramp towards the floor foyer.', 'EN_US');
  }

  // Step audio, rhythm & scientific gallop run-up calculation
  const isShift = keysPressed.current.has('ShiftLeft') || keysPressed.current.has('ShiftRight');
  const stepDist = getCalibratedForwardStepFeet(state.movementMode, state.ridingAnimal, isShift);
  const moveDist = CourseGraphEngine.hasDistanceSpine(state.area) && proposedS !== undefined && collision.nextArea === state.area
    ? Math.abs(resolvedPathS - (state.pathDistanceFeet ?? 0))
    : Math.sqrt(Math.pow(collision.nextX - state.gridX, 2) + Math.pow(collision.nextY - state.gridY, 2));
  let nextAccumulated = state.accumulatedDistance + moveDist;
  let nextRampStepCount = state.rampStepCount;
  let stepsProcessedThisFrame = 0;

  if (nextAccumulated >= stepDist && !collision.isBlocked) {
    const stepsToProcess = Math.floor(nextAccumulated / stepDist);
    stepsProcessedThisFrame = stepsToProcess;
    nextAccumulated %= stepDist;

    for (let i = 0; i < stepsToProcess; i++) {
      playActiveGaitAudio(
        audio,
        state.movementMode,
        state.area,
        collision.nextX,
        collision.nextY,
        state.ridingAnimal
      );

      // Ramp Logic
      if (collision.isRampStep) {
        nextRampStepCount++;
        const beepStep = nextRampStepCount % 5 || 5;
        audio.playRampBeep(beepStep, collision.isDescending);
        if (nextRampStepCount % 5 === 0 && !didFireCollisionBark) {
          bark('The Poodle Barks Elegantly (5-beep indicator)');
        }
      }
    }
  }

  const isForwardIntent =
    isUp ||
    keysPressed.current.has('Numpad8') ||
    state.targetSpeed > 0;

  const nextGallopRunUp = advanceGallopRunUpState({
    current: {
      consecutiveGallopStrides: state.consecutiveGallopStrides ?? 0,
      gallopRunUpDistanceFeet: state.gallopRunUpDistanceFeet ?? 0,
      lastForwardGallopTimeMs: state.lastForwardGallopTimeMs ?? 0,
    },
    animalName: state.ridingAnimal,
    movementMode: state.movementMode,
    area: collision.nextArea,
    level: collision.nextLevel as any,
    forwardDistanceDeltaFeet: newSpeed > 0 ? moveDist : 0,
    stridesCompleted: newSpeed > 0 ? stepsProcessedThisFrame : 0,
    nowMs: now,
    isForwardIntent: isForwardIntent && newSpeed > 0,
    isBlocked: collision.isBlocked,
    isReverse: isDown || newSpeed < 0,
    isStrafing: false,
  });

  // Reset ramp count if leaving ramp area
  if (collision.nextLevel !== state.level) {
    nextRampStepCount = 0;
  }

  newState = {
    ...newState,
    ...nextGallopRunUp,
    accumulatedDistance: nextAccumulated,
    rampStepCount: nextRampStepCount
  };

  // Spatial audio cues for Precise Movement
  const nextAreaMetrics = formulateArenaMetrics(collision.nextArea);
  const nextDims = { width: nextAreaMetrics.width, height: nextAreaMetrics.height };
  if (collision.nextArea === 'Garden') {
    if (currentDir === 'North' && collision.nextY > Math.floor(nextDims.height * 0.8)) {
      if (announcementUpdates.hasAnnouncedWindChimes) {
        speak(
          'The wind chimes at the north of the garden are hanging here, tinkling softly in the breeze.',
          'EN_US'
        );
      }
    }
  } else if (collision.nextArea === 'Foyer') {
    if (announcementUpdates.hasAnnouncedStreetSounds && currentDir === 'North')
      speak('The street sounds grow louder to the North.', 'EN_US');
  } else if (collision.nextArea === 'MeditationHall') {
    if (collision.nextY <= Math.floor(nextDims.height * 0.25) && currentDir === 'South') {
      if (announcementUpdates.hasAnnouncedWindChimes) {
        speak('The wind chimes at the north of the garden are clearer through the southern doors.', 'EN_US');
      }
    }
  }

  // Elevated Path Barks for Precise Movement
  if (collision.nextArea === 'ElevatedPath') {
    const elevatedPathMetrics = formulateArenaMetrics('ElevatedPath');
    const pathLength = elevatedPathMetrics.height;
    const progress = collision.nextY / pathLength;

    if (announcementUpdates.hasAnnouncedElevatedPathEntry) {
      bark('The Poodle Barks Elegantly (Entry)', true, 3);
    } else if (
      progress > 0.4 &&
      progress < 0.5 &&
      announcementUpdates.hasAnnouncedElevatedPathHalf1
    ) {
      bark('The Poodle Barks Elegantly (Halfway Approach)', true, 4);
    } else if (
      progress > 0.5 &&
      progress < 0.6 &&
      announcementUpdates.hasAnnouncedElevatedPathHalf2
    ) {
      bark('The Poodle Barks Elegantly (Halfway Passed)', true, 4);
    }
  }

  // Update ref synchronously for physics
  gameStateRef.current = newState;

  // Throttle React state updates to ~30fps to save CPU/RAM (flush immediately on transitions)
  const isTransition =
    collision.isBlocked ||
    newState.area !== state.area ||
    newState.level !== state.level ||
    newState.doorwayStep !== state.doorwayStep;

  if (isTransition || time - lastReactUpdateTime.current > 33) {
    if (
      isTransition ||
      newState.gridX !== state.gridX ||
      newState.gridY !== state.gridY ||
      newState.pathDistanceFeet !== state.pathDistanceFeet ||
      newState.rotation !== state.rotation ||
      newState.speed !== state.speed ||
      newState.direction !== state.direction ||
      newState.currentLane !== state.currentLane
    ) {
      setGameState(newState);
    }
    lastReactUpdateTime.current = time;
  }
}
