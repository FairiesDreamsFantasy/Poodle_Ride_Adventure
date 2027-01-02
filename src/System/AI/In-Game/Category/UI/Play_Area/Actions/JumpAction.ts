/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/UI/Play_Area/Actions/JumpAction.ts
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Jump Maneuver Pipeline for Crafted Poodles and Special Environments.
 * 
 * Enforces:
 * 1. Diagnostic tracking.
 * 2. Elevator button interaction logic when situated inside Northeast Lobby Elevator.
 * 3. Strict Babylonian block: Olga-Olivia, Chloe, and Priscilla CANNOT use crafted jump maneuvers.
 * 4. Running jump vs standing jump distance calculation (35ft) using rotation angles for Cedella and Arden Denis layouts.
 * 5. Obstacle clearance detection (+10 points) and land thumps.
 * 6. Vaulted ceiling audio-description announcements in Rasta-Manor Foyer.
 */

import { Dispatch, SetStateAction, MutableRefObject } from 'react';
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { checkObstacleCollision } from '@/src/System/Building_Blocks/Obstacles/ObstacleManager';
import { DiagnosticManager } from '@/src/System/Diagnostics/DiagnosticManager';
import { CourseGraphEngine, clampLaneIndex } from '@/src/System/Engine/Computer_Science/Course_Graph';
import {
  evaluateCalibratedPoodleJump,
  resetGallopRunUpState,
} from '@/src/System/AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic';
import type { LandingKinematicsMetadata } from '@/src/System/AI/In-Game/Category/Sound/Landing';

let activeCraftedLandingTimer: ReturnType<typeof setTimeout> | null = null;

export interface JumpActionContext {
  gameStateRef: MutableRefObject<GameState>;
  keysPressed: MutableRefObject<Set<string>>;
  setGameState: Dispatch<SetStateAction<GameState>>;
  audio: any;
  speak: (text: string, locale?: string) => void;
  announceToScreenReader: (msg: string) => void;
  checkCollision: any;
  bark: (msg?: string, isCore?: boolean, count?: number, area?: string) => void;
  mt: (text: string) => string;
}

export function executePoodleJump(context: JumpActionContext): void {
  const {
    gameStateRef,
    keysPressed,
    setGameState,
    audio,
    speak,
    announceToScreenReader,
    checkCollision,
    bark,
    mt
  } = context;

  const state = gameStateRef.current;
  if (state.showDiagnostics) {
    DiagnosticManager.logInteraction('Jump');
  }

  if (state.isJumping) return;

  const isRunning =
    keysPressed.current.has('ArrowUp') ||
    (state.keyboardLayout === 'Arden Denis' && keysPressed.current.has('KeyW')) ||
    (state.keyboardLayout === 'Arden Denis' && keysPressed.current.has('Numpad8')) ||
    state.targetSpeed > 0;
  const isShift = keysPressed.current.has('ShiftLeft') || keysPressed.current.has('ShiftRight');

  const { area, level, direction, gridX, gridY, rotation } = state;

  // 1. Elevator Logic: Jump to move elevator / trigger button click
  const isInsideElevator =
    (area === 'LobbyStairwayAndRamps' ||
      area === 'SouthwestMezzanineStairwayAndRamps' ||
      area === 'RastaManor2ndFloor' ||
      area === 'Cellar') &&
    gridX >= 980 &&
    gridX <= 1000 &&
    gridY >= 980 &&
    gridY <= 1000;

  if (isInsideElevator) {
    audio.playElevatorButtonIntersection(0, 0, -1);
    speak('Elevator button clicked.', 'EN_US');
    gameStateRef.current = { ...state, isJumping: true };
    setGameState(prev => ({ ...prev, isJumping: true }));
    setTimeout(() => {
      gameStateRef.current = { ...gameStateRef.current, isJumping: false };
      setGameState(prev => ({ ...prev, isJumping: false }));
    }, 500);
    return;
  }

  // 2. SCIENTIFIC MANDATE: Olga-Olivia MUST NOT use the crafted/classic jump system.
  // Instead, she uses her own separate non-crafted real-world poodle jump & audio system.
  if (state.ridingAnimal === 'Olga-Olivia') {
    const nonCraftedJumpState = { isJumping: true, isRunningJump: isRunning };
    if (isRunning) {
      audio.playOlgaOrdinaryRunningJump(area, gridX, gridY, 0);
      // Shorter, ordinary non-crafted hop (16ft vs crafted 35ft leap)
      const ordinaryHopDistance = 16;
      let nextX = gridX;
      let nextY = gridY;
      const is3D =
        state.visualPrefs === '3D' ||
        state.visualPrefs === '3DPlus' ||
        state.visualPrefs === 'Super3D';

      if (is3D || state.keyboardLayout === 'Arden Denis' || state.keyboardLayout === 'Cedella') {
        const moveAngle = (rotation * Math.PI) / 180;
        nextX += ordinaryHopDistance * Math.sin(moveAngle);
        nextY += ordinaryHopDistance * Math.cos(moveAngle);
      } else {
        switch (direction) {
          case 'North': nextY += ordinaryHopDistance; break;
          case 'South': nextY -= ordinaryHopDistance; break;
          case 'East': nextX += ordinaryHopDistance; break;
          case 'West': nextX -= ordinaryHopDistance; break;
        }
      }

      const collision = checkCollision(
        gridX,
        gridY,
        nextX,
        nextY,
        level,
        area,
        direction,
        state.doorwayStep,
        state
      );

      const nextOlgaState: GameState = {
        ...state,
        ...nonCraftedJumpState,
        gridX: collision.nextX,
        gridY: collision.nextY,
        area: collision.nextArea as any,
        level: collision.nextLevel as any,
        doorwayStep: collision.nextDoorwayStep,
        isLevelComplete: collision.isLevelComplete || false,
      };
      gameStateRef.current = nextOlgaState;
      setGameState((prev) => ({
        ...prev,
        ...nonCraftedJumpState,
        gridX: collision.nextX,
        gridY: collision.nextY,
        area: collision.nextArea as any,
        level: collision.nextLevel as any,
        doorwayStep: collision.nextDoorwayStep,
        isLevelComplete: collision.isLevelComplete || false,
      }));

      if (collision.isBlocked && collision.wallDesc) {
        speak(mt(collision.wallDesc), 'EN_US');
        announceToScreenReader(mt(collision.wallDesc));
        audio.playWallHit(area);
      }
    } else {
      gameStateRef.current = { ...state, ...nonCraftedJumpState };
      setGameState((prev) => ({ ...prev, ...nonCraftedJumpState }));
      audio.playOlgaOrdinaryJump(area, gridX, gridY, 0);
      if (state.notifications.jump) {
        announceToScreenReader('Olga-Olivia ordinary hop');
      }
    }

    const ordinaryJumpDuration = isRunning ? 520 : 360;
    setTimeout(() => {
      const latest = gameStateRef.current;
      audio.playOlgaOrdinaryLandingThump(latest.area || area, latest.gridX ?? gridX, latest.gridY ?? gridY, 0);
      gameStateRef.current = { ...latest, isJumping: false, isRunningJump: false };
      setGameState((prev) => ({ ...prev, isJumping: false, isRunningJump: false }));
    }, ordinaryJumpDuration);
    return;
  }

  // Other Babylonian characters remain isolated from crafted jump maneuvers
  if (
    state.ridingAnimal === 'Chloe Joseph Gray-Michaels' ||
    state.ridingAnimal === 'Priscilla'
  ) {
    speak('Babylonian characters cannot use elegant jump maneuvers.', 'EN_US');
    audio.playNoInteractionSound();
    return;
  }

  // 3. Scientific Calibration for Crafted & Classic Poodles (including all future crafted poodles)
  const jumpDecision = evaluateCalibratedPoodleJump({
    animalName: state.ridingAnimal,
    movementMode: state.movementMode,
    area,
    level,
    isForwardIntent: isRunning,
    isShift,
    runUp: {
      consecutiveGallopStrides: state.consecutiveGallopStrides ?? 0,
      gallopRunUpDistanceFeet: state.gallopRunUpDistanceFeet ?? 0,
      lastForwardGallopTimeMs: state.lastForwardGallopTimeMs ?? 0,
    },
    nowMs: Date.now(),
  });

  const isValidatedRunningJump = jumpDecision ? jumpDecision.isRunningJump : false;
  const calibratedForwardDistance = jumpDecision ? jumpDecision.forwardDistanceFeet : 0;
  const jumpDuration = jumpDecision ? jumpDecision.durationMs : 500;
  const clearedRunUp = resetGallopRunUpState();

  const jumpingStateProps = {
    isJumping: true,
    isRunningJump: isValidatedRunningJump,
    ...clearedRunUp,
  };

  if (calibratedForwardDistance > 0) {
    if (isValidatedRunningJump) {
      audio.playRunningJumpSound(area, gridX, gridY, 0, state.ridingAnimal);
    } else {
      audio.playJumpSound(area, gridX, gridY, 0, state.ridingAnimal);
    }

    let nextX = gridX;
    let nextY = gridY;
    let nextPathDistanceFeet = state.pathDistanceFeet;
    let nextRotation = rotation;
    let nextDirection = direction;

    if (CourseGraphEngine.hasDistanceSpine(area)) {
      const lane = clampLaneIndex(state.currentLane ?? 0);
      const adv = CourseGraphEngine.advanceAlongPath(
        area,
        state.pathDistanceFeet ?? 0,
        calibratedForwardDistance,
        lane
      );
      nextPathDistanceFeet = adv.nextS;
      nextX = adv.pose.x;
      nextY = adv.pose.y;
      nextRotation = adv.pose.bearingDeg;
      nextDirection = adv.pose.direction;
    } else {
      const is3D =
        state.visualPrefs === '3D' ||
        state.visualPrefs === '3DPlus' ||
        state.visualPrefs === 'Super3D';

      if (is3D || state.keyboardLayout === 'Arden Denis' || state.keyboardLayout === 'Cedella') {
        const moveAngle = (rotation * Math.PI) / 180;
        nextX += calibratedForwardDistance * Math.sin(moveAngle);
        nextY += calibratedForwardDistance * Math.cos(moveAngle);
      } else {
        switch (direction) {
          case 'North':
            nextY += calibratedForwardDistance;
            break;
          case 'South':
            nextY -= calibratedForwardDistance;
            break;
          case 'East':
            nextX += calibratedForwardDistance;
            break;
          case 'West':
            nextX -= calibratedForwardDistance;
            break;
        }
      }
    }

    const stateWithProposedS: GameState =
      nextPathDistanceFeet !== undefined ? { ...state, pathDistanceFeet: nextPathDistanceFeet } : state;

    const collision = checkCollision(
      gridX,
      gridY,
      nextX,
      nextY,
      level,
      area,
      nextDirection,
      state.doorwayStep,
      stateWithProposedS
    );

    // Check for obstacle collision during the jump to mark it as cleared
    const jumpObstacleResult = checkObstacleCollision(
      {
        ...state,
        gridX: collision.nextX,
        gridY: collision.nextY,
        pathDistanceFeet: nextPathDistanceFeet,
        isJumping: true,
      },
      state.obstacles
    );

    if (!collision.isBlocked && collision.shouldBark) {
      bark(collision.barkMsg, true, collision.barkCount, collision.barkArea);
    }

    let clearedObstacles = state.obstacles;
    if (jumpObstacleResult.obstacle) {
      audio.playPointEarned();
      clearedObstacles = state.obstacles.map(o =>
        o.id === jumpObstacleResult.obstacle!.id ? { ...o, isJumped: true } : o
      );
      speak(`You jumped over a ${jumpObstacleResult.obstacle.type}! +10 points.`, 'EN_US');
    }

    const didChangeAreaSync = collision.nextArea !== state.area;
    const syncJumpPatch: Partial<GameState> = {
      ...jumpingStateProps,
      gridX: collision.nextX,
      gridY: collision.nextY,
      pathDistanceFeet: didChangeAreaSync
        ? (collision.nextPathDistanceFeet ?? 0)
        : CourseGraphEngine.hasDistanceSpine(collision.nextArea)
        ? nextPathDistanceFeet
        : state.pathDistanceFeet,
      rotation: didChangeAreaSync
        ? (collision.nextRotation ?? state.rotation)
        : CourseGraphEngine.hasDistanceSpine(collision.nextArea)
        ? nextRotation
        : state.rotation,
      direction: didChangeAreaSync
        ? (collision.nextDirection || state.direction)
        : CourseGraphEngine.hasDistanceSpine(collision.nextArea)
        ? nextDirection
        : state.direction,
      area: collision.nextArea as any,
      level: collision.nextLevel as any,
      doorwayStep: collision.nextDoorwayStep,
      isLevelComplete: collision.isLevelComplete || false,
      score: jumpObstacleResult.obstacle ? state.score + 10 : state.score,
      obstaclesJumped: jumpObstacleResult.obstacle
        ? state.obstaclesJumped + 1
        : state.obstaclesJumped,
      obstacles: clearedObstacles
    };
    gameStateRef.current = { ...state, ...syncJumpPatch };

    setGameState(prev => {
      const didChangeArea = collision.nextArea !== prev.area;
      const nextObstacles = jumpObstacleResult.obstacle
        ? prev.obstacles.map(o =>
            o.id === jumpObstacleResult.obstacle!.id ? { ...o, isJumped: true } : o
          )
        : prev.obstacles;
      return {
        ...prev,
        ...jumpingStateProps,
        gridX: collision.nextX,
        gridY: collision.nextY,
        pathDistanceFeet: didChangeArea
          ? (collision.nextPathDistanceFeet ?? 0)
          : CourseGraphEngine.hasDistanceSpine(collision.nextArea)
          ? nextPathDistanceFeet
          : prev.pathDistanceFeet,
        rotation: didChangeArea
          ? (collision.nextRotation ?? prev.rotation)
          : CourseGraphEngine.hasDistanceSpine(collision.nextArea)
          ? nextRotation
          : prev.rotation,
        direction: didChangeArea
          ? (collision.nextDirection || prev.direction)
          : CourseGraphEngine.hasDistanceSpine(collision.nextArea)
          ? nextDirection
          : prev.direction,
        area: collision.nextArea as any,
        level: collision.nextLevel as any,
        doorwayStep: collision.nextDoorwayStep,
        isLevelComplete: collision.isLevelComplete || false,
        score: jumpObstacleResult.obstacle ? prev.score + 10 : prev.score,
        obstaclesJumped: jumpObstacleResult.obstacle
          ? prev.obstaclesJumped + 1
          : prev.obstaclesJumped,
        obstacles: nextObstacles
      };
    });

    if (state.notifications.jumpForward && !collision.isBlocked) {
      announceToScreenReader(
        isValidatedRunningJump
          ? `Running jump forward ${calibratedForwardDistance} feet.`
          : `Jump forward ${calibratedForwardDistance} feet.`
      );
    }

    if (collision.isBlocked && collision.wallDesc) {
      speak(mt(collision.wallDesc), 'EN_US');
      announceToScreenReader(mt(collision.wallDesc));
      audio.playWallHit(area);
    }
  } else {
    gameStateRef.current = { ...state, ...jumpingStateProps };
    setGameState(prev => ({ ...prev, ...jumpingStateProps }));
    audio.playJumpSound(area, gridX, gridY, 0, state.ridingAnimal);
    if (state.notifications.jump) {
      announceToScreenReader('Jump Notification');
    }
  }

  if (area === 'Foyer') {
    const ceilingMsg =
      level === 'Sky'
        ? mt('You jump high into the 20-foot space above the walkway.')
        : mt('You jump high towards the 45-foot vaulted ceiling.');
    announceToScreenReader(ceilingMsg);
  }

  const landingKinematics: LandingKinematicsMetadata = {
    jumpKind: jumpDecision ? jumpDecision.kind : 'STANDING_JUMP',
    forwardDistanceFeet: calibratedForwardDistance,
    airtimeMs: jumpDuration,
    gallopIntervalMs: jumpDecision ? jumpDecision.gallopIntervalMs : 400,
    momentumRatio: jumpDecision ? jumpDecision.momentumRatio : 0,
  };

  if (activeCraftedLandingTimer !== null) {
    clearTimeout(activeCraftedLandingTimer);
    activeCraftedLandingTimer = null;
  }

  activeCraftedLandingTimer = setTimeout(() => {
    activeCraftedLandingTimer = null;
    const latest = gameStateRef.current;
    // Lifecycle safety guard: never emit a phantom landing thump if paused or exited to landing screen
    if (latest.isPlaying && !latest.isPaused) {
      audio.playPoodleThump(
        latest.area || area,
        latest.gridX ?? gridX,
        latest.gridY ?? gridY,
        0,
        state.ridingAnimal,
        landingKinematics
      );
    }
    gameStateRef.current = { ...gameStateRef.current, isJumping: false, isRunningJump: false };
    setGameState(prev => ({ ...prev, isJumping: false, isRunningJump: false }));
  }, jumpDuration);
}
