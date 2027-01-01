/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { InputContext, InputHandlerResult } from '../../../InputTypes';
import { handleCommonInventoryKeys } from '../Common';
import { handleWorldInteraction } from '../Common/Interactions';
import { getWallInteractionDescription } from '../../../Engine/Input/Descriptions';
import { MovementMode } from '../../../Engine/Core/Types';
import { handleRegularMultiTap, handleShiftMultiTap } from '../Multitap';
import { CourseGraphEngine } from '../../../Engine/Computer_Science/Course_Graph';
import { MountNarrationEngine } from '../../../AI/In-Game/Category/Accessibility/Narration';
import {
  cycleCedellaAdjustableGait,
  resetGallopRunUpState,
} from '../../../AI/In-Game/Category/Animal/Poodle/Crafted_and_Classic';

/**
 * Cedella Keyboard Layout Logic
 * Standardized emulated joystick and non-snapping movement.
 */

export const handleCedellaKeyDown = (e: KeyboardEvent, ctx: InputContext): boolean => {
  const { gameState: state, setGameState, audio, speak, announceToScreenReader, lastKeyTime, aTapCount, aTapTimeout, aShiftTapCount, aShiftTapTimeout, handlers } = ctx;
  const isShift = e.shiftKey;
  const now = Date.now();

  // 1. Common Inventory Handling
  if (handleCommonInventoryKeys(e, ctx)) return true;

  // Key Z: Shift-Z-Z double-tap for TTS Engine Toggle (also supports local onboard screen reader)
  if (e.code === 'KeyZ' && isShift) {
    const prevTime = lastKeyTime?.current ? lastKeyTime.current['KeyZ_Shift'] || 0 : 0;
    if (lastKeyTime?.current) {
      lastKeyTime.current['KeyZ_Shift'] = now;
    }
    if (now - prevTime < 400) {
      const next = !state.isTTSEnabled;
      const msg = next
        ? "Speech synthesis enabled."
        : "Speech synthesis disabled. Onboard screen reader active.";
      if (!next) {
        audio.stopSpeech();
      }
      setGameState(prev => ({ ...prev, isTTSEnabled: next }));
      if (next) {
        speak(msg, undefined, true);
      } else {
        announceToScreenReader(msg, true);
      }
      if (lastKeyTime?.current) {
        lastKeyTime.current['KeyZ_Shift'] = 0; // Reset
      }
    }
    return true;
  }

  // Key A: Location / Position Information (Multi-tap)
  if (e.code === 'KeyA') {
    if (isShift) {
      if (aShiftTapCount) {
        aShiftTapCount.current++;
        if (aShiftTapTimeout?.current) clearTimeout(aShiftTapTimeout.current);
        if (aShiftTapTimeout) {
          aShiftTapTimeout.current = setTimeout(() => {
            handleShiftMultiTap(aShiftTapCount.current, state, speak, announceToScreenReader);
            aShiftTapCount.current = 0;
          }, 400);
        }
      }
    } else {
      if (aTapCount) {
        aTapCount.current++;
        if (aTapTimeout?.current) clearTimeout(aTapTimeout.current);
        if (aTapTimeout) {
          aTapTimeout.current = setTimeout(() => {
            handleRegularMultiTap(aTapCount.current, state, speak, announceToScreenReader);
            aTapCount.current = 0;
          }, 400);
        }
      }
    }
    return false; // Allow key to pass through for movement (turning left)
  }

  // W Key: Cedella Exclusive Scientific Adjustable Gait Settings (never intercept Ctrl+W / Meta+W)
  if (e.code === 'KeyW' && !isShift && !e.ctrlKey && !e.altKey && !e.metaKey) {
    if (state.isInventoryOpen || state.isPoodleSelectionOpen) return true;
    const decision = cycleCedellaAdjustableGait(state.movementMode, state.ridingAnimal);
    if (!decision.allowed) {
      // Classic White Poodle is locked to Gallop movement mode; W key is inactive
      return true;
    }
    setGameState(prev => ({
      ...prev,
      movementMode: decision.nextMode,
      ...(decision.resetGallopRunUp ? resetGallopRunUpState() : {}),
    }));
    const msg = decision.announcement ?? `Movement mode toggled to ${decision.nextMode}.`;
    speak(msg);
    announceToScreenReader(msg);
    return true;
  }

  // R Key: Describe Riding Mount (never intercept Ctrl+R / Meta+R reload)
  if (e.code === 'KeyR' && !isShift && !e.ctrlKey && !e.altKey && !e.metaKey) {
    if (state.isInventoryOpen || state.isPoodleSelectionOpen) return true;
    const msg = MountNarrationEngine.compileMountProfile(state.ridingAnimal);
    speak(msg);
    announceToScreenReader(msg);
    return true;
  }

  // [ and ]: Cruise Control (Target Speed)
  if (e.code === 'BracketLeft' && !isShift) {
    const nextSpeed = Math.max(0, state.targetSpeed - 5);
    setGameState(prev => ({
      ...prev,
      targetSpeed: nextSpeed,
      ...(nextSpeed === 0 ? resetGallopRunUpState() : {}),
    }));
    const msg = `Target speed decreased to ${nextSpeed}.`;
    speak(msg);
    announceToScreenReader(msg);
    return true;
  }
  if (e.code === 'BracketRight' && !isShift) {
    const nextSpeed = Math.min(100, state.targetSpeed + 5);
    setGameState(prev => ({ ...prev, targetSpeed: nextSpeed }));
    const msg = `Target speed increased to ${nextSpeed}.`;
    speak(msg);
    announceToScreenReader(msg);
    return true;
  }

  // J Key: Access Inventory
  if (e.code === 'KeyJ' && !isShift) {
    const next = !state.isInventoryOpen;
    setGameState(prev => ({ 
      ...prev, 
      isInventoryOpen: next,
      inventoryTab: 'Items',
      inventoryMenuMode: 'Selection',
      selectedInventoryIndex: 0,
      selectedStorybookItemIndex: 0,
      isWalletOpen: false,
      inventoryFocus: 'Tabs'
    }));
    const msg = next ? "Inventory opened." : "Inventory closed.";
    speak(msg);
    announceToScreenReader(msg);
    return true;
  }

  // I Key: Information Input
  if (e.code === 'KeyI' && !isShift) {
    if (state.isInventoryOpen || state.isPaused) return true;
    const wallDesc = getWallInteractionDescription(state);
    speak(wallDesc);
    announceToScreenReader(wallDesc);
    return true;
  }

  // O Key: World Interaction
  if (e.code === 'KeyO' && !isShift) {
    if (state.isPaused) return true;
    if (!state.isInventoryOpen) {
      handleWorldInteraction(ctx);
      return true;
    }
  }

  // Enter Key: Activation for menus
  if (e.code === 'Enter' && !isShift) {
    if (state.isPoodleSelectionOpen || state.isInventoryOpen) {
      // Pass through to allow menu item activation
      return false;
    }
    return true; // Swallow elsewhere to avoid unrequested interaction
  }

  // Slash Key: Access Poodle Selection Menu
  if (e.code === 'Slash' && !isShift) {
    const next = !state.isPoodleSelectionOpen;
    setGameState(prev => ({ 
      ...prev, 
      isPoodleSelectionOpen: next,
      selectedPoodleIndex: 0,
      poodleMenuMode: 'Selection',
      selectedPoodleActionIndex: 0
    }));
    const msg = next ? "Poodle selection menu opened. Use arrow keys to pick a poodle." : "Poodle selection menu closed.";
    speak(msg);
    announceToScreenReader(msg);
    return true;
  }

  // O Key: Interactive Key / Menu Action
  if (e.code === 'KeyO' && !isShift) {
    if (state.isInventoryOpen) {
      if (state.inventoryTab === 'Heart' || state.inventoryTab === 'Map') {
        speak(`Viewing ${state.inventoryTab} status.`);
        return true;
      }

      if (state.isWalletOpen) {
        const walletItems = state.characterName === 'Priscilla'
          ? ['Priscilla ID Card', 'Priscilla Gold Card']
          : ['ID Card', 'Credit Card', 'Library Card', 'Photo of Abigay'];
        const item = walletItems[state.selectedWalletIndex];
        let desc = "A very important item kept safely in your wallet.";
        if (state.characterName === 'Priscilla') {
          if (item === 'Priscilla ID Card') {
            desc = "This is Priscilla's unique ID Card showing her name, address at the Vanity House, with no picture of Abigay.";
          } else if (item === 'Priscilla Gold Card') {
            desc = "This is a shiny solid-gold credit card designed for premium vanity and extreme financial greed.";
          }
        } else {
          if (item === 'Photo of Abigay') {
            desc = "A beautiful picture of your massive white poodle partner Abigay.";
          }
        }
        speak(`Description of ${item}: ${desc}`);
        return true;
      }

      if (state.inventoryMenuMode === 'Selection') {
        const item = state.inventory.items[state.selectedInventoryIndex];
        if (item?.id === 'wallet') {
          setGameState(prev => ({ ...prev, isWalletOpen: true, selectedWalletIndex: 0 }));
          speak("Wallet opened. View items in wallet. Use arrows to navigate.");
          return true;
        }
        setGameState(prev => ({ ...prev, inventoryMenuMode: 'Action', selectedActionIndex: 0 }));
        const actionMsg = item?.id === 'umbrella' 
          ? `Action menu for Umbrella opened. It is currently ${state.isUmbrellaEquipped ? 'equipped' : 'not equipped'}. Use arrows to pick: Open, Close, Check, Combine, or Equip.` 
          : "Action menu opened. Use, Check, Combine, or Equip.";
        speak(actionMsg);
      } else {
        const item = state.inventory.items[state.selectedInventoryIndex];
        if (item) {
          let actions = ['Use', 'Check', 'Combine', 'Equip'];
          if (item.id === 'umbrella') actions = ['Open', 'Close', 'Check', 'Combine', 'Equip'];
          
          const action = actions[state.selectedActionIndex];
          
          if (item.id === 'umbrella') {
            if (action === 'Equip') {
              const nextEquipped = !state.isUmbrellaEquipped;
              setGameState(prev => ({ 
                ...prev, 
                isUmbrellaEquipped: nextEquipped,
                inventoryMenuMode: 'Selection'
              }));
              const msg = nextEquipped ? "Umbrella equipped for your poodle ride." : "Umbrella put away.";
              speak(msg);
              announceToScreenReader(msg);
            } else if (action === 'Open' || action === 'Close') {
              if (!state.isUmbrellaEquipped) {
                speak("You must equip the umbrella first before you can open or close it.");
              } else {
                const nextOpen = action === 'Open';
                setGameState(prev => ({ 
                  ...prev, 
                  isUmbrellaOpen: nextOpen,
                  inventoryMenuMode: 'Selection'
                }));
                speak(`Umbrella ${nextOpen ? 'opened' : 'closed'}.`);
              }
            } else {
              speak(`${action}ing ${item.name}`);
              setGameState(prev => ({ ...prev, inventoryMenuMode: 'Selection' }));
            }
          } else {
            speak(`${action}ing ${item.name}`);
            setGameState(prev => ({ ...prev, inventoryMenuMode: 'Selection' }));
          }
        }
      }
      return true;
    } else {
      handleWorldInteraction(ctx);
    }
    return true;
  }

  // X Key: Exit Menu / Back
  if (e.code === 'KeyX' && !isShift) {
    if (state.isInventoryOpen) {
      if (state.inventoryFocus === 'Content') {
        if (state.isWalletOpen) {
          setGameState(prev => ({ ...prev, isWalletOpen: false }));
          speak("Back to items list.");
        } else if (state.inventoryMenuMode === 'Action') {
          setGameState(prev => ({ ...prev, inventoryMenuMode: 'Selection' }));
          speak("Back to item selection.");
        } else if (state.inventoryTab === 'Storybook') {
          if (state.storybookMenuMode === 'PageContent') {
            setGameState(prev => ({ ...prev, storybookMenuMode: 'Pages' }));
            speak("Back to pages list.");
          } else if (state.storybookMenuMode !== 'Selection') {
            setGameState(prev => ({ ...prev, storybookMenuMode: 'Selection' }));
            speak("Back to storybook menu.");
          } else {
            setGameState(prev => ({ ...prev, inventoryFocus: 'Tabs' }));
            speak("Back to tabs navigation.");
          }
        } else {
          setGameState(prev => ({ ...prev, inventoryFocus: 'Tabs' }));
          speak("Back to tabs navigation.");
        }
      } else {
        setGameState(prev => ({ ...prev, isInventoryOpen: false }));
        speak("Inventory closed.");
      }
      return true;
    }
  }

  // Control: Stop Speech
  if (e.code === 'ControlLeft' || e.code === 'ControlRight') {
    audio.stopSpeech();
    return true;
  }

  return false;
};

export const handleCedellaMovement = (ctx: InputContext): InputHandlerResult => {
  const { gameState, keysPressed, moveForward, moveReverse, rotate, time } = ctx;
  const results: InputHandlerResult = {};
  
  // Standard Arrow Keys Support (Numpad freed up for future use)
  const isArrowUp = keysPressed.has('ArrowUp');
  const isArrowDown = keysPressed.has('ArrowDown');
  const isArrowLeft = keysPressed.has('ArrowLeft');
  const isArrowRight = keysPressed.has('ArrowRight');

  if (isArrowUp) {
    moveForward();
    results.lastMoveTime = time;
  }
  if (isArrowDown) {
    moveReverse();
    results.lastMoveTime = time;
  }

  const hasManualMove = isArrowUp || isArrowDown;

  if (!hasManualMove) {
    if (gameState.targetSpeed > 0) {
      moveForward();
      results.lastMoveTime = time;
    } else if (gameState.targetSpeed < 0) {
      moveReverse();
      results.lastMoveTime = time;
    }
  }

  const isTrackSegment = CourseGraphEngine.isTrackSegment(gameState.area);
  if (gameState.isStrafingEnabled || isTrackSegment) {
    if (time - (ctx.lastRotateTime || 0) > 260) {
      if (isArrowLeft) {
        moveForward(false, 'Left');
        results.lastRotateTime = time;
        results.lastMoveTime = time;
      } else if (isArrowRight) {
        moveForward(false, 'Right');
        results.lastRotateTime = time;
        results.lastMoveTime = time;
      }
    }
  } else {
    if (time - (ctx.lastRotateTime || 0) > 300) {
      if (isArrowLeft) {
        rotate(-1);
        results.lastRotateTime = time;
      } else if (isArrowRight) {
        rotate(1);
        results.lastRotateTime = time;
      }
    }
  }

  return results;
};
