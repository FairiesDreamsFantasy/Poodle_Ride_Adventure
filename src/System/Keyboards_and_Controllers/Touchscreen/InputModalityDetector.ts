/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Keyboards_and_Controllers/Touchscreen/InputModalityDetector.ts
 *
 * Scientific Input Modality State Machine for Poodle Ride Adventure.
 *
 * Automatically toggles touchscreen controls OFF whenever:
 *  - A physical keyboard is connected/used (trusted hardware keydown events), OR
 *  - A gaming controller / gamepad is connected (Web Gamepad API).
 *
 * Automatically toggles touchscreen controls BACK ON whenever:
 *  - All gaming controllers disconnect (and no physical keyboard is actively overriding), OR
 *  - The player explicitly wakes touch input via the top bar restore button or canvas touch wake.
 */

import { useCallback, useEffect, useState } from 'react';
import {
  ControllerBrand,
  detectControllerBrand,
  getConnectedGamepads,
} from '../Game_Controllers';

export type ActiveInputModality = 'touchscreen' | 'keyboard' | 'gamepad';

export interface InputModalityState {
  activeModality: ActiveInputModality;
  isPhysicalKeyboardActive: boolean;
  isGamepadConnected: boolean;
  gamepadBrand: ControllerBrand;
  shouldShowTouchControls: boolean;
  restoreTouchControls: () => void;
  setKeyboardActive: (active: boolean) => void;
}

const IGNORED_OS_KEYS = new Set([
  'AudioVolumeUp',
  'AudioVolumeDown',
  'AudioVolumeMute',
  'BrightnessUp',
  'BrightnessDown',
  'MediaPlayPause',
  'MediaTrackNext',
  'MediaTrackPrevious',
  'Power',
  'WakeUp',
  'Unidentified',
]);

/**
 * Pure deterministic evaluator so input-modality state transitions can be verified
 * mathematically in unit tests across keyboard, gamepad, and touchscreen sequences.
 */
export function computeTouchControlsVisibility(params: {
  isPhoneOrTablet: boolean;
  isPhysicalKeyboardActive: boolean;
  isGamepadConnected: boolean;
}): {
  activeModality: ActiveInputModality;
  shouldShowTouchControls: boolean;
} {
  if (params.isGamepadConnected) {
    return {
      activeModality: 'gamepad',
      shouldShowTouchControls: false,
    };
  }
  if (params.isPhysicalKeyboardActive) {
    return {
      activeModality: 'keyboard',
      shouldShowTouchControls: false,
    };
  }
  return {
    activeModality: 'touchscreen',
    shouldShowTouchControls: params.isPhoneOrTablet,
  };
}

export function useInputModalityController(isPhoneOrTablet: boolean): InputModalityState {
  const [isPhysicalKeyboardActive, setIsPhysicalKeyboardActive] = useState(false);
  const [isGamepadConnected, setIsGamepadConnected] = useState(() => getConnectedGamepads().length > 0);
  const [gamepadBrand, setGamepadBrand] = useState<ControllerBrand>(() => {
    const pads = getConnectedGamepads();
    return pads.length > 0 ? detectControllerBrand(pads[0].id) : 'standard';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncGamepads = () => {
      const pads = getConnectedGamepads();
      const connected = pads.length > 0;
      setIsGamepadConnected(connected);
      setGamepadBrand(connected ? detectControllerBrand(pads[0].id) : 'standard');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.isTrusted) return;
      if (IGNORED_OS_KEYS.has(e.key) || IGNORED_OS_KEYS.has(e.code)) return;

      // Ignore virtual software keyboard typing inside form inputs
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      setIsPhysicalKeyboardActive(true);
    };

    window.addEventListener('keydown', handleKeyDown, { passive: true });
    window.addEventListener('gamepadconnected', syncGamepads);
    window.addEventListener('gamepaddisconnected', syncGamepads);

    // Lightweight periodic sync in case a controller was connected prior to page visibility
    const pollTimer = window.setInterval(syncGamepads, 1500);
    syncGamepads();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('gamepadconnected', syncGamepads);
      window.removeEventListener('gamepaddisconnected', syncGamepads);
      window.clearInterval(pollTimer);
    };
  }, []);

  const restoreTouchControls = useCallback(() => {
    setIsPhysicalKeyboardActive(false);
  }, []);

  const computed = computeTouchControlsVisibility({
    isPhoneOrTablet,
    isPhysicalKeyboardActive,
    isGamepadConnected,
  });

  return {
    activeModality: computed.activeModality,
    isPhysicalKeyboardActive,
    isGamepadConnected,
    gamepadBrand,
    shouldShowTouchControls: computed.shouldShowTouchControls,
    restoreTouchControls,
    setKeyboardActive: setIsPhysicalKeyboardActive,
  };
}
