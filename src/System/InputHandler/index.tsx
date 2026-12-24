/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { InputContext, InputHandlerResult } from '../InputTypes';
import { 
  handleArdenDenisJoystick, 
  handleCedellaMovement, 
  handleArdenDenisMovement,
  handleStandardMovement 
} from '../Keyboards_and_Controllers';
import { MOVE_COOLDOWN } from '../AI/In-Game/Logic/GameLogic';
import { getCalibratedMovementCooldownMs } from '../AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic';

export const handleMovementInput = (ctx: InputContext, lastReactUpdateTime: number): InputHandlerResult => {
  const { gameState, time, keysPressed, moveForward, rotate, announceToScreenReader } = ctx;
  let finalResults: InputHandlerResult = {};

  // 1. Handle Emulated Joystick (Smooth Rotation)
  if (gameState.keyboardLayout === 'Arden Denis' && !gameState.isAutomated) {
    const joystickResults = handleArdenDenisJoystick(ctx, lastReactUpdateTime);
    finalResults = { ...finalResults, ...joystickResults };
  }

  // 2. Handle Movement Logic (Rhythm-adaptive cadence for 400ms, 300ms, or any future crafted poodle)
  const cooldown = getCalibratedMovementCooldownMs(
    gameState.ridingAnimal,
    gameState.movementMode,
    gameState.targetSpeed,
    MOVE_COOLDOWN
  );

  const canMove = !ctx.lastMoveTime || (time - ctx.lastMoveTime > cooldown);
  if (!gameState.isAutomated) {
    if (canMove) {
      let movementResults: InputHandlerResult = {};

      if (gameState.keyboardLayout === 'Cedella') {
        movementResults = handleCedellaMovement(ctx);
      } else if (gameState.keyboardLayout === 'Arden Denis') {
        movementResults = handleArdenDenisMovement(ctx);
      } else {
        movementResults = handleStandardMovement(ctx);
      }

      finalResults = { ...finalResults, ...movementResults };
    } else {
      // Decouple discrete turning/strafing from forward MOVE_COOLDOWN so Left/Right keys
      // never double-wait behind a 300ms-400ms forward gallop step cooldown.
      const hasTurnKey =
        keysPressed.has('ArrowLeft') ||
        keysPressed.has('ArrowRight') ||
        (gameState.keyboardLayout === 'Arden Denis' &&
          (keysPressed.has('KeyA') || keysPressed.has('KeyD')));
      const canTurnNow = hasTurnKey && (!ctx.lastRotateTime || time - ctx.lastRotateTime > 260);
      if (canTurnNow) {
        const turnOnlyCtx: InputContext = {
          ...ctx,
          moveForward: (isTappedOverride, strafeDir, moveAngleOverride, isReverseMode) => {
            if (strafeDir) {
              moveForward(isTappedOverride, strafeDir, moveAngleOverride, isReverseMode);
            }
          },
          moveReverse: () => {},
        };
        const turnResults =
          gameState.keyboardLayout === 'Cedella'
            ? handleCedellaMovement(turnOnlyCtx)
            : gameState.keyboardLayout === 'Arden Denis'
            ? handleArdenDenisMovement(turnOnlyCtx)
            : handleStandardMovement(turnOnlyCtx);
        // Do not overwrite forward lastMoveTime unless a track strafe actually stepped
        if (turnResults.lastRotateTime !== undefined) {
          finalResults.lastRotateTime = turnResults.lastRotateTime;
        }
      }
    }
  }

  return finalResults;
};

export * from './General';
