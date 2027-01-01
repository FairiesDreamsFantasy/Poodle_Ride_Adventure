/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/UI/Play_Area/Input/KeyboardListener.ts
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Keyboard and Input Dispatcher.
 * 
 * Enforces:
 * 1. UI Focus Isolation (DOMEngine.isMenuOrUIInteractive).
 * 2. Key debouncing for one-shot actions.
 * 3. Story Book Toy Intercepts (delegating to ToyManager).
 * 4. Keyboard Layout Routing (Cedella emulated joystick, Arden Denis, Standard layout).
 * 5. Elegant Barking interval on sustained key press with clean release cleanup.
 */

import { Dispatch, SetStateAction, MutableRefObject } from 'react';
import { GameState, MOVE_COOLDOWN } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { DOMEngine } from '@/src/System/DOM';
import { routeKeyboardEvent } from '@/src/System/Engine/Input/KeyboardRouter';
import {
  evaluateStoryBookProximity,
  executeToyInput,
  executeToyRideChoice
} from '@/src/System/AI/In-Game/Category/UI/Play_Area/Toys/ToyManager';

import {
  ALL_HELD_MOTION_CODES,
  DirectionalInputArbiter,
  KeyboardDriftWatchdog,
  MOVEMENT_RELEASE_CODES,
  isMetaModifierCode,
  resolveCanonicalKeyCode,
} from '@/src/System/Keyboards_and_Controllers/Keyboard/Common/KeyNormalizer';

export interface KeyboardListenerActions {
  bark: (msg?: string, isCore?: boolean, count?: number, area?: string) => void;
  pet: () => void;
  lean: () => void;
  collar: () => void;
  jump: () => void;
  readHUD: () => void;
  setShowGrid: Dispatch<SetStateAction<boolean>>;
  handleSetSynth: (synth: any) => void;
}

export interface KeyboardListenerParams {
  gameStateRef: MutableRefObject<GameState>;
  setGameState: Dispatch<SetStateAction<GameState>>;
  keysPressed: MutableRefObject<Set<string>>;
  inputArbiter?: MutableRefObject<DirectionalInputArbiter>;
  lastKeyTime: MutableRefObject<Record<string, number>>;
  barkIntervalRef: MutableRefObject<any>;
  audio: any;
  speak: (text: string, locale?: string) => void;
  announceToScreenReader: (msg: string) => void;
  actions: KeyboardListenerActions;
  aTapCount: MutableRefObject<number>;
  aTapTimeout: MutableRefObject<any>;
  aShiftTapCount: MutableRefObject<number>;
  aShiftTapTimeout: MutableRefObject<any>;
  isNearToy?: boolean;
}

export function attachGameKeyboardListeners(params: KeyboardListenerParams): () => void {
  const {
    gameStateRef,
    setGameState,
    keysPressed,
    inputArbiter,
    lastKeyTime,
    barkIntervalRef,
    audio,
    speak,
    announceToScreenReader,
    actions,
    aTapCount,
    aTapTimeout,
    aShiftTapCount,
    aShiftTapTimeout
  } = params;

  const driftWatchdog = new KeyboardDriftWatchdog(480);

  const stopIfNoMoveHeld = () => {
    const state = gameStateRef.current;
    if (state.targetSpeed) return;
    let anyMoveKeyHeld = false;
    for (const code of MOVEMENT_RELEASE_CODES) {
      if (keysPressed.current.has(code)) {
        anyMoveKeyHeld = true;
        break;
      }
    }
    if (!anyMoveKeyHeld && state.speed !== 0) {
      gameStateRef.current = { ...state, speed: 0 };
      setGameState(prev => (prev.speed !== 0 && !prev.targetSpeed ? { ...prev, speed: 0 } : prev));
    }
  };

  const releaseKeyboardCode = (code: string) => {
    if (!code) return;
    driftWatchdog.recordKeyUp(code);
    if (inputArbiter) {
      inputArbiter.current.setChannelCode('keyboard', code, false, keysPressed.current);
    } else {
      keysPressed.current.delete(code);
    }
  };

  const clearHeldKeysAndStop = () => {
    driftWatchdog.clear();
    if (inputArbiter) {
      inputArbiter.current.clearChannel('keyboard', keysPressed.current);
    } else {
      keysPressed.current.clear();
    }
    if (barkIntervalRef.current) {
      clearInterval(barkIntervalRef.current);
      barkIntervalRef.current = null;
    }
    stopIfNoMoveHeld();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const code = resolveCanonicalKeyCode(e);

    // Native OS/browser shortcuts (Ctrl+W, Meta+W, plain Ctrl+<key>, Alt+F4):
    // immediately clear held motion keys and let the browser handle them natively
    // without calling preventDefault(). (Preserves Ctrl+Shift+4 turning mode.)
    if (isMetaModifierCode(code, e) || DOMEngine.isProtectedSystemShortcut(e)) {
      clearHeldKeysAndStop();
      return;
    }

    // 1. Input isolation: prevent game actions if focus is on an interactive UI element or navigating menu
    const target = e.target as HTMLElement;
    if (DOMEngine.isMenuOrUIInteractive(target)) {
      if (ALL_HELD_MOTION_CODES.has(code)) {
        clearHeldKeysAndStop();
      }
      return;
    }

    const state = gameStateRef.current;
    if (!state.isPlaying) return;

    const now = Date.now();
    const isShift = e.shiftKey;

    // Lightweight AudioContext resume guard if browser/iPadOS suspended audio mid-session
    if (audio?.ctx && (audio.ctx.state === 'suspended' || audio.ctx.state === 'interrupted')) {
      audio.unlock?.();
    }

    // Register canonical key press for the kinematic movement loop and anti-drift watchdog
    if (code) {
      driftWatchdog.recordKeyDown(code, Boolean(e.repeat), now);
      if (inputArbiter) {
        inputArbiter.current.setChannelCode('keyboard', code, true, keysPressed.current);
      } else {
        keysPressed.current.add(code);
      }
    }

    // Prevent default scrolling for arrow keys, space, and Android TV D-Pad keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    // Create a lightweight normalized event view only when e.code was empty/Unidentified (iPadOS/Android TV)
    const normalizedEvent: KeyboardEvent =
      e.code === code
        ? e
        : (new Proxy(e, {
            get(targetObj, prop, receiver) {
              if (prop === 'code') return code;
              const val = Reflect.get(targetObj, prop, receiver);
              return typeof val === 'function' ? val.bind(targetObj) : val;
            },
          }) as KeyboardEvent);

    // Prevent repeat for toggle and one-shot actions
    const isOneShotKey = [
      'KeyH',
      'KeyA',
      'KeyD',
      'KeyU',
      'Digit0',
      'KeyE',
      'KeyZ',
      'KeyL',
      'KeyC',
      'KeyP',
      'KeyG',
      'KeyI',
      'KeyQ',
      'Digit3',
      'Digit4',
      'Digit5',
      'Digit6'
    ].includes(code);
    if (e.repeat && isOneShotKey) return;

    if (!e.repeat && code) {
      lastKeyTime.current[code] = now;
    }

    // 2. STORY BOOK TOY INTERCEPTS
    if (state.isRidingToy) {
      executeToyInput(code, state, setGameState, audio, { speak });
      e.preventDefault();
      return;
    }

    if (state.isToyReady && !state.isRidingToy) {
      if (code === 'KeyY' || code === 'Enter') {
        executeToyRideChoice(true, state, setGameState, audio, { speak });
        e.preventDefault();
        return;
      } else if (code === 'KeyN' || code === 'Escape') {
        executeToyRideChoice(false, state, setGameState, audio, { speak });
        e.preventDefault();
        return;
      }
    }

    // 3. Delegate to chosen Keyboard Layout via Library
    if (
      routeKeyboardEvent(
        normalizedEvent,
        state,
        setGameState,
        audio,
        speak,
        announceToScreenReader,
        gameStateRef,
        {
          bark: actions.bark,
          pet: actions.pet,
          lean: actions.lean,
          collar: actions.collar,
          jump: actions.jump,
          readHUD: actions.readHUD,
          setShowGrid: actions.setShowGrid,
          setSynth: actions.handleSetSynth
        },
        aTapCount,
        aTapTimeout,
        aShiftTapCount,
        aShiftTapTimeout,
        lastKeyTime
      )
    ) {
      e.preventDefault();
      return;
    }

    // 4. Barking Interval Trigger (If layout didn't swallow it)
    const isBarkKey =
      (code === 'KeyS' && !isShift && state.keyboardLayout !== 'Arden Denis') ||
      (code === 'KeyO' &&
        state.keyboardLayout === 'Arden Denis' &&
        !evaluateStoryBookProximity(state).isNearToy);

    if (isBarkKey) {
      if (!barkIntervalRef.current) {
        actions.bark('The poodle barks elegantly.', true);
        barkIntervalRef.current = setInterval(() => {
          actions.bark('The poodle barks elegantly.', true);
        }, MOVE_COOLDOWN);
      }
    }
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    const state = gameStateRef.current;
    const code = resolveCanonicalKeyCode(e);

    // If Meta/Command is released on macOS/iPadOS, flush all held keyboard keys to prevent swallowed-keyup drift
    if (isMetaModifierCode(code, e)) {
      clearHeldKeysAndStop();
      return;
    }

    const isBarkKeyRelease =
      (code === 'KeyS' && state.keyboardLayout !== 'Arden Denis') ||
      (code === 'KeyO' && state.keyboardLayout === 'Arden Denis');

    if (isBarkKeyRelease) {
      if (barkIntervalRef.current) {
        clearInterval(barkIntervalRef.current);
        barkIntervalRef.current = null;
      }
    }

    releaseKeyboardCode(code);
    if (e.code && e.code !== code) {
      releaseKeyboardCode(e.code);
    }

    // Immediately bring poodle to a clean stop when releasing movement keys (zero coasting/hardcoded lag)
    if (MOVEMENT_RELEASE_CODES.has(code)) {
      stopIfNoMoveHeld();
    }
  };

  const handleVisibilityChange = () => {
    if (document.hidden) {
      clearHeldKeysAndStop();
    }
  };

  const handleFocusOut = (e: FocusEvent) => {
    // Clear held keys if focus moves into a text input, menu button, or leaves the document
    if (!e.relatedTarget || DOMEngine.isMenuOrUIInteractive(e.relatedTarget as HTMLElement)) {
      clearHeldKeysAndStop();
    }
  };

  // Lightweight 120ms Bluetooth/OS dropped-keyup recovery watchdog (only acts on keys whose repeat stream went silent)
  const driftWatchdogInterval = window.setInterval(() => {
    const staleCodes = driftWatchdog.collectStaleCodes(Date.now());
    if (staleCodes.length === 0) return;
    let releasedMovement = false;
    for (const staleCode of staleCodes) {
      if (inputArbiter) {
        inputArbiter.current.setChannelCode('keyboard', staleCode, false, keysPressed.current);
      } else {
        keysPressed.current.delete(staleCode);
      }
      if (MOVEMENT_RELEASE_CODES.has(staleCode)) {
        releasedMovement = true;
      }
    }
    if (releasedMovement) {
      stopIfNoMoveHeld();
    }
  }, 120);

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', clearHeldKeysAndStop);
  window.addEventListener('pagehide', clearHeldKeysAndStop);
  window.addEventListener('contextmenu', clearHeldKeysAndStop);
  window.addEventListener('focusout', handleFocusOut);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    window.clearInterval(driftWatchdogInterval);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    window.removeEventListener('blur', clearHeldKeysAndStop);
    window.removeEventListener('pagehide', clearHeldKeysAndStop);
    window.removeEventListener('contextmenu', clearHeldKeysAndStop);
    window.removeEventListener('focusout', handleFocusOut);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    if (barkIntervalRef.current) {
      clearInterval(barkIntervalRef.current);
      barkIntervalRef.current = null;
    }
  };
}
