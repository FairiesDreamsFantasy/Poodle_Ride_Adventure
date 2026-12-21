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
  if (canMove && !gameState.isAutomated) {
    let movementResults: InputHandlerResult = {};
    
    if (gameState.keyboardLayout === 'Cedella') {
      movementResults = handleCedellaMovement(ctx);
    } else if (gameState.keyboardLayout === 'Arden Denis') {
      movementResults = handleArdenDenisMovement(ctx);
    } else {
      movementResults = handleStandardMovement(ctx);
    }
    
    finalResults = { ...finalResults, ...movementResults };
  }

  return finalResults;
};

export * from './General';
