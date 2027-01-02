/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/UI/Play_Area/Movement/MovementLoop.ts
 *
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Movement & Physics Loop Page for Play Area.
 * Handles standard grid/step movement, continuous 60Hz precise movement,
 * ramp step acoustics, spatial audio cues, and coin collection.
 */

import { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  Direction,
  FOYER_DESCRIPTIONS,
  GameState,
  MOVE_COOLDOWN
} from '@/src/System/AI/In-Game/Logic/GameLogic';
import { formulateAreaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import { calculateMovement } from '@/src/System/Engine/Movement/M/Movement';
import { checkCollision } from '@/src/System/Engine/Core/C/Collision';
import { checkAnnouncementFlags } from '@/src/System/Engine/Core/Announcement';
import { checkCoinCollection } from '@/src/System/Items/Coins';
import { handleMovementInput } from '@/src/System/InputHandler';
import { InputContext } from '@/src/System/InputTypes';
import { ScreenReader } from '@/src/System/Sound/TTS/ScreenReader';
import { AudioManager } from '@/src/System/Audio/AudioManager';
import { ActionDispatcher } from '@/src/System/State/ActionDispatcher';
import { GeminiService } from '@/src/System/AI/External';
import { AutomationManager } from '@/src/System/Automation/AutomationManager';
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import { CourseGraphEngine } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { playActiveGaitAudio } from '@/src/System/AI/In-Game/Category/Sound/MovementAcousticsAI';
import {
  advanceGallopRunUpState,
  getCalibratedForwardStepFeet,
  getCalibratedMovementCooldownMs,
  resetGallopRunUpState,
} from '@/src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic';
import { VisualEngine } from '@/src/System/Visuals/Engine/General';

export interface MovementLoopContext {
  gameStateRef: MutableRefObject<GameState>;
  setGameState: Dispatch<SetStateAction<GameState>>;
  keysPressed: MutableRefObject<Set<string>>;
  lastFrameTime: MutableRefObject<number>;
  lastMoveTime: MutableRefObject<number>;
  lastRotateTime: MutableRefObject<number>;
  lastJoystickRotationTime: MutableRefObject<number>;
  lastAnnouncedJoystickAngle: MutableRefObject<number | null>;
  lastReactUpdateTime: MutableRefObject<number>;
  audio: any;
  speak: (text: string, locale?: any) => void;
  announceToScreenReader: (msg: string) => void;
  mt: (text: string) => string;
  moveForward: (
    isTappedOverride?: boolean,
    strafeDir?: 'Left' | 'Right',
    moveAngleOverride?: number,
    isReverseMode?: boolean
  ) => void;
  moveReverse: () => void;
  rotate: (delta: number) => void;
  bark: (msg?: string, isCore?: boolean, count?: number, area?: string) => void;
}

const lastPreciseDoorwayStepMs = new WeakMap<object, number>();

export function getMovementStepSize(mode: string, isShift: boolean, animalName?: string): number {
  return getCalibratedForwardStepFeet(mode, animalName, isShift);
}

export function runStandardMovementFrame(ctx: MovementLoopContext): void {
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
    systems: {
      screenReader: ScreenReader,
      audio: AudioManager,
      state: ActionDispatcher,
      ai: GeminiService,
      automation: AutomationManager,
      diagnostics: DiagnosticManager
    },
    speak,
    announceToScreenReader,
    moveForward,
    moveReverse,
    rotate,
    setGameState
  };

  const results = handleMovementInput(inputCtx, lastReactUpdateTime.current);

  // If no movement key is held and no cruise targetSpeed is active, stop immediately without 450ms delay
  const isAnyMoveKeyHeld =
    keysPressed.current.has('ArrowUp') ||
    keysPressed.current.has('ArrowDown') ||
    (state.keyboardLayout === 'Arden Denis' && (keysPressed.current.has('KeyW') || keysPressed.current.has('KeyS'))) ||
    keysPressed.current.has('Numpad8') ||
    keysPressed.current.has('Numpad2') ||
    keysPressed.current.has('Numpad7') ||
    keysPressed.current.has('Numpad9') ||
    keysPressed.current.has('Numpad1') ||
    keysPressed.current.has('Numpad3');

  if (
    results.lastMoveTime === undefined &&
    !isAnyMoveKeyHeld &&
    !state.targetSpeed &&
    (state.speed !== 0 || (state.consecutiveGallopStrides ?? 0) > 0)
  ) {
    const resetRunUp = resetGallopRunUpState();
    gameStateRef.current = { ...state, speed: 0, ...resetRunUp };
    setGameState(prev => ({ ...prev, speed: 0, ...resetRunUp }));
  }

  if (results.lastMoveTime !== undefined) lastMoveTime.current = results.lastMoveTime;
  if (results.lastRotateTime !== undefined) lastRotateTime.current = results.lastRotateTime;
  if (results.lastJoystickRotationTime !== undefined) {
    lastJoystickRotationTime.current = results.lastJoystickRotationTime;
  }
  if (results.lastAnnouncedJoystickAngle !== undefined) {
    lastAnnouncedJoystickAngle.current = results.lastAnnouncedJoystickAngle;
  }
  if (results.lastReactUpdateTime !== undefined) {
    lastReactUpdateTime.current = results.lastReactUpdateTime;
  }
}

export function runPreciseMovementFrame(time: number, ctx: MovementLoopContext, overrideDeltaMs?: number): void {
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
    mt,
    bark
  } = ctx;

  const state = gameStateRef.current;
  const now = Date.now();
  if (state.isAutomated) return;

  const rawDeltaMs = overrideDeltaMs !== undefined
    ? overrideDeltaMs
    : (lastFrameTime.current ? time - lastFrameTime.current : VisualEngine.getFrameBudgetMs(60));
  if (overrideDeltaMs === undefined && !lastFrameTime.current) {
    lastFrameTime.current = time;
    return;
  }
  const clampedDeltaMs = Math.min(Math.max(rawDeltaMs, 1.0), 100.0);
  const dt = clampedDeltaMs / 1000;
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
  let didAdvanceDoorwayStep = false;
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
    const prevDoorwayStepMs = lastPreciseDoorwayStepMs.get(gameStateRef) ?? 0;
    const isThrottledDoorwayTick =
      (state.doorwayStep > 0 || collision.shouldBark) &&
      now - prevDoorwayStepMs < doorwayCadenceMs;

    if (isThrottledDoorwayTick && collision.nextArea === state.area) {
      effectiveDoorwayStep = state.doorwayStep;
    } else {
      lastPreciseDoorwayStepMs.set(gameStateRef, now);
      didAdvanceDoorwayStep = true;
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

  let newState: GameState = { ...state, ...announcementUpdates };

  if (collision.isBlocked) {
    DiagnosticManager.logCollision(collision.nextX, collision.nextY, state.area, collision.wallDesc);
    newState = {
      ...newState,
      gridX: collision.nextX,
      gridY: collision.nextY,
      pathDistanceFeet: state.pathDistanceFeet ?? 0,
      speed: 0,
      rotation: newRotation,
      direction: currentDir as Direction,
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
      audio.setListenerPose?.(state.gridX, state.gridY, newRotation);
      audio.playWallHit(state.area, collision.nextX, collision.nextY);
    }
  } else {
    if (Math.abs(newSpeed) > 1) {
      DiagnosticManager.logMovement(collision.nextX, collision.nextY, state.area, newSpeed);
    }
    const nextDir = (collision.nextDirection || currentDir) as Direction;
    const nextRot = collision.nextRotation ?? newRotation;
    audio.setListenerPose?.(collision.nextX, collision.nextY, nextRot);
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

  if (announcementUpdates.hasAnnouncedSouthwestRectangle) {
    speak(FOYER_DESCRIPTIONS.SOUTHWEST_RECTANGLE, 'EN_US');
  }
  if (announcementUpdates.hasAnnouncedSkyRampAscent) {
    speak('You are starting your ascent up the Sky Ramp towards the Mezzanine.', 'EN_US');
  }
  if (announcementUpdates.hasAnnouncedSkyRampDescent) {
    speak('You are starting your descent down the Sky Ramp towards the floor foyer.', 'EN_US');
  }

  // Step & Ramp Audio Logic + Tomb Raider 2–style Scientific Gallop Run-Up Tracking
  const isShift = keysPressed.current.has('ShiftLeft') || keysPressed.current.has('ShiftRight');
  const stepDist = getMovementStepSize(state.movementMode, isShift, state.ridingAnimal);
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

      if (collision.isRampStep) {
        nextRampStepCount++;
        const beepStep = nextRampStepCount % 5 || 5;
        audio.playRampBeep(beepStep, collision.isDescending);
        if (nextRampStepCount % 5 === 0 && !didFireCollisionBark) {
          bark('The Poodle Barks Elegantly (5-beep indicator)');
        }
      }
    }
  } else if (didAdvanceDoorwayStep && stepsProcessedThisFrame === 0 && !collision.isBlocked) {
    // Threshold doorway steps hold coordinates stationary while advancing doorwayStep;
    // play the active gait footstep so step-with-elegant-bark stays audibly synchronized in Precise mode.
    playActiveGaitAudio(
      audio,
      state.movementMode,
      state.area,
      collision.nextX,
      collision.nextY,
      state.ridingAnimal
    );
    stepsProcessedThisFrame = 1;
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
  const nextAreaMetrics = formulateAreaMetrics(collision.nextArea);
  const nextDims = { width: nextAreaMetrics.width, height: nextAreaMetrics.height };
  if (collision.nextArea === 'Garden') {
    if (currentDir === 'North' && collision.nextY > Math.floor(nextDims.height * 0.8)) {
      if (announcementUpdates.hasAnnouncedWindChimes) {
        speak('The wind chimes at the north of the garden are hanging here, tinkling softly in the breeze.', 'EN_US');
      }
    }
  } else if (collision.nextArea === 'Foyer') {
    if (announcementUpdates.hasAnnouncedStreetSounds && currentDir === 'North') {
      speak('The street sounds grow louder to the North.', 'EN_US');
    }
  } else if (collision.nextArea === 'MeditationHall') {
    if (collision.nextY <= Math.floor(nextDims.height * 0.25) && currentDir === 'South') {
      if (announcementUpdates.hasAnnouncedWindChimes) {
        speak('The wind chimes at the north of the garden are clearer through the southern doors.', 'EN_US');
      }
    }
  }

  if (collision.nextArea === 'ElevatedPath') {
    const elevatedPathMetrics = formulateAreaMetrics('ElevatedPath');
    const pathLength = elevatedPathMetrics.height;
    const progress = collision.nextY / pathLength;

    if (announcementUpdates.hasAnnouncedElevatedPathEntry) {
      bark('The Poodle Barks Elegantly (Entry)', true, 3);
    } else if (progress > 0.4 && progress < 0.5 && announcementUpdates.hasAnnouncedElevatedPathHalf1) {
      bark('The Poodle Barks Elegantly (Halfway Approach)', true, 4);
    } else if (progress > 0.5 && progress < 0.6 && announcementUpdates.hasAnnouncedElevatedPathHalf2) {
      bark('The Poodle Barks Elegantly (Halfway Passed)', true, 4);
    }
  }

  // Update ref synchronously for physics
  gameStateRef.current = newState;

  // Immediate commit on area/level/doorway transitions or wall blocks; otherwise 30fps throttle
  const criticalTransition =
    collision.isBlocked ||
    newState.area !== state.area ||
    newState.level !== state.level ||
    newState.doorwayStep !== state.doorwayStep;

  if (criticalTransition || time - lastReactUpdateTime.current > 33) {
    if (
      criticalTransition ||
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

export function runPlayAreaMovementTick(time: number, ctx: MovementLoopContext): void {
  const { gameStateRef, lastFrameTime, audio, speak } = ctx;
  const state = gameStateRef.current;

  const deltaMs = lastFrameTime.current
    ? Math.max(1, Math.min(100, time - lastFrameTime.current))
    : VisualEngine.getFrameBudgetMs(60);

  if (lastFrameTime.current) {
    DiagnosticManager.recordFrame(deltaMs);
  }
  lastFrameTime.current = time;

  if (
    state.isInventoryOpen ||
    state.isPaused ||
    state.isPoodleSelectionOpen ||
    state.isStorybookOpen
  ) {
    if (ctx.keysPressed.current.size > 0) {
      ctx.keysPressed.current.clear();
    }
    if (state.speed !== 0 && !state.targetSpeed) {
      gameStateRef.current = { ...state, speed: 0 };
    }
    return;
  }

  if (time % 1000 < 20) {
    const integrity = DiagnosticManager.checkStateIntegrity(state);
    if (!integrity.healthy) {
      integrity.issues.forEach(issue => DiagnosticManager.log(`Integrity Issue: ${issue}`, 'warning'));
    }
  }

  if (state.isPositioningEnabled) {
    runPreciseMovementFrame(time, ctx, deltaMs);
  } else {
    runStandardMovementFrame(ctx);
  }

  const finalState = gameStateRef.current;
  if (finalState.coins && finalState.coins.length > 0) {
    const { collected, updatedCoins, points } = checkCoinCollection(finalState, finalState.coins);
    if (collected) {
      gameStateRef.current = {
        ...gameStateRef.current,
        coins: updatedCoins,
        score: finalState.score + points
      };
      audio.playPointDing(points);
      speak(`Collected coin! Points: ${finalState.score + points}`, 'EN_US');
    }
  }
}
