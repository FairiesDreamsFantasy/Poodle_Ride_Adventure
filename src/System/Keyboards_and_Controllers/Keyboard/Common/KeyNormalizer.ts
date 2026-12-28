/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Keyboards_and_Controllers/Keyboard/Common/KeyNormalizer.ts
 *
 * Scientific Cross-Platform Input Normalization, Multi-Source Directional Channel
 * Arbitration (Keyboard / Gamepad / Portrait Touch), and Anti-Drift Watchdog.
 *
 * Solves:
 *  - iPadOS WebKit Bluetooth/wired empty or mismatched `e.code` events
 *  - Android Tablet virtual/Bluetooth keyboard and IME `Unidentified` codes
 *  - Android TV Box D-Pad / keyboard (`DPadUp/Down/Left/Right`, keyCode 19-23)
 *  - macOS Command (`Meta`) keyup suppression and focus/blur/pagehide gaps
 *  - Dropped Bluetooth `keyup` packets via repeat-aware stale-key recovery
 *  - Gamepad vs Keyboard `keysPressed` overwrites via clean channel arbitration
 */

export type InputSourceChannel = 'keyboard' | 'gamepad' | 'touch';

export type CardinalDirectionCode = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

export const CARDINAL_DIRECTION_CODES: readonly CardinalDirectionCode[] = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
];

export const MOVEMENT_RELEASE_CODES: ReadonlySet<string> = new Set([
  'ArrowUp',
  'ArrowDown',
  'KeyW',
  'KeyS',
  'Numpad8',
  'Numpad2',
  'Numpad7',
  'Numpad9',
  'Numpad1',
  'Numpad3',
]);

export const ALL_HELD_MOTION_CODES: ReadonlySet<string> = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'Numpad1',
  'Numpad2',
  'Numpad3',
  'Numpad4',
  'Numpad6',
  'Numpad7',
  'Numpad8',
  'Numpad9',
]);

const KEY_TO_CANONICAL_CODE: Readonly<Record<string, string>> = {
  ArrowUp: 'ArrowUp',
  Up: 'ArrowUp',
  DPadUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  Down: 'ArrowDown',
  DPadDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  Left: 'ArrowLeft',
  DPadLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  Right: 'ArrowRight',
  DPadRight: 'ArrowRight',
  ' ': 'Space',
  Spacebar: 'Space',
  Enter: 'Enter',
  Select: 'Enter',
  DPadCenter: 'Enter',
  Escape: 'Escape',
  Esc: 'Escape',
  Back: 'Escape',
  GoBack: 'Escape',
  '[': 'BracketLeft',
  ']': 'BracketRight',
  '/': 'Slash',
  Shift: 'ShiftLeft',
  Control: 'ControlLeft',
  Meta: 'MetaLeft',
  OS: 'MetaLeft',
};

const LEGACY_KEYCODE_TO_CANONICAL: Readonly<Record<number, string>> = {
  13: 'Enter',
  19: 'ArrowUp',    // Android TV KEYCODE_DPAD_UP
  20: 'ArrowDown',  // Android TV KEYCODE_DPAD_DOWN
  21: 'ArrowLeft',  // Android TV KEYCODE_DPAD_LEFT
  22: 'ArrowRight', // Android TV KEYCODE_DPAD_RIGHT
  23: 'Enter',      // Android TV KEYCODE_DPAD_CENTER
  27: 'Escape',
  32: 'Space',
  37: 'ArrowLeft',
  38: 'ArrowUp',
  39: 'ArrowRight',
  40: 'ArrowDown',
};

/**
 * Resolves a KeyboardEvent into a canonical DOM `KeyboardEvent.code` string across
 * macOS, Windows, Linux, iPadOS WebKit (Bluetooth/wired), Android Tablets, and Android TV.
 */
export function resolveCanonicalKeyCode(e: KeyboardEvent): string {
  const rawCode = typeof e.code === 'string' ? e.code : '';
  if (rawCode && rawCode !== 'Unidentified') {
    return rawCode;
  }

  const rawKey = typeof e.key === 'string' ? e.key : '';
  if (rawKey && rawKey !== 'Unidentified') {
    if (KEY_TO_CANONICAL_CODE[rawKey]) {
      return KEY_TO_CANONICAL_CODE[rawKey];
    }
    if (rawKey.length === 1) {
      const upper = rawKey.toUpperCase();
      if (upper >= 'A' && upper <= 'Z') {
        return `Key${upper}`;
      }
      if (upper >= '0' && upper <= '9') {
        return `Digit${upper}`;
      }
    }
  }

  const legacyCode = typeof e.keyCode === 'number' ? e.keyCode : 0;
  if (legacyCode && LEGACY_KEYCODE_TO_CANONICAL[legacyCode]) {
    return LEGACY_KEYCODE_TO_CANONICAL[legacyCode];
  }

  return rawCode;
}

export function isMetaModifierCode(code: string, e?: KeyboardEvent): boolean {
  return (
    code === 'MetaLeft' ||
    code === 'MetaRight' ||
    code === 'OSLeft' ||
    code === 'OSRight' ||
    e?.key === 'Meta'
  );
}

/**
 * Repeat-aware anti-drift watchdog.
 * Detects dropped Bluetooth/OS `keyup` packets on iPadOS, Android, Android TV, and macOS
 * ONLY for keys that have already demonstrated active OS key-repeat (`e.repeat === true`),
 * ensuring zero false cutoffs for accessibility users who disable OS key repeat.
 */
export class KeyboardDriftWatchdog {
  private readonly lastSeenMs = new Map<string, number>();
  private readonly repeatConfirmed = new Set<string>();
  private readonly staleTimeoutMs: number;

  constructor(staleTimeoutMs: number = 480) {
    this.staleTimeoutMs = staleTimeoutMs;
  }

  public recordKeyDown(code: string, isRepeat: boolean, nowMs: number): void {
    if (!ALL_HELD_MOTION_CODES.has(code)) return;
    this.lastSeenMs.set(code, nowMs);
    if (isRepeat) {
      this.repeatConfirmed.add(code);
    }
  }

  public recordKeyUp(code: string): void {
    this.lastSeenMs.delete(code);
    this.repeatConfirmed.delete(code);
  }

  public clear(): void {
    this.lastSeenMs.clear();
    this.repeatConfirmed.clear();
  }

  /**
   * Returns any motion key codes whose OS key-repeat stream went silent without a `keyup`.
   */
  public collectStaleCodes(nowMs: number): string[] {
    const stale: string[] = [];
    for (const code of this.repeatConfirmed) {
      const last = this.lastSeenMs.get(code);
      if (last !== undefined && nowMs - last > this.staleTimeoutMs) {
        stale.push(code);
      }
    }
    for (const code of stale) {
      this.lastSeenMs.delete(code);
      this.repeatConfirmed.delete(code);
    }
    return stale;
  }
}

/**
 * Cleanly arbitrates directional codes across Keyboard, Gamepad, and Portrait Touch channels
 * so an idle gamepad never erases a held keyboard key and releasing one channel only clears
 * the shared `keysPressed` set when no other channel is holding that direction.
 */
export class DirectionalInputArbiter {
  private readonly channels: Record<InputSourceChannel, Set<string>> = {
    keyboard: new Set<string>(),
    gamepad: new Set<string>(),
    touch: new Set<string>(),
  };

  public setChannelCode(
    channel: InputSourceChannel,
    code: string,
    pressed: boolean,
    targetKeysPressed: Set<string>
  ): void {
    if (!code) return;
    if (pressed) {
      this.channels[channel].add(code);
      targetKeysPressed.add(code);
      return;
    }

    this.channels[channel].delete(code);
    if (!this.isHeldByAnyChannel(code)) {
      targetKeysPressed.delete(code);
    }
  }

  public setChannelCardinals(
    channel: InputSourceChannel,
    axes: { forward: boolean; backward: boolean; turnLeft: boolean; turnRight: boolean },
    targetKeysPressed: Set<string>
  ): boolean {
    const prevForward = this.channels[channel].has('ArrowUp');
    const prevBackward = this.channels[channel].has('ArrowDown');
    const prevLeft = this.channels[channel].has('ArrowLeft');
    const prevRight = this.channels[channel].has('ArrowRight');

    const changed =
      prevForward !== axes.forward ||
      prevBackward !== axes.backward ||
      prevLeft !== axes.turnLeft ||
      prevRight !== axes.turnRight;

    if (!changed) return false;

    this.setChannelCode(channel, 'ArrowUp', axes.forward, targetKeysPressed);
    this.setChannelCode(channel, 'ArrowDown', axes.backward, targetKeysPressed);
    this.setChannelCode(channel, 'ArrowLeft', axes.turnLeft, targetKeysPressed);
    this.setChannelCode(channel, 'ArrowRight', axes.turnRight, targetKeysPressed);
    return true;
  }

  public clearChannel(channel: InputSourceChannel, targetKeysPressed: Set<string>): void {
    const held = Array.from(this.channels[channel]);
    this.channels[channel].clear();
    for (const code of held) {
      if (!this.isHeldByAnyChannel(code)) {
        targetKeysPressed.delete(code);
      }
    }
  }

  public clearAll(targetKeysPressed: Set<string>): void {
    this.channels.keyboard.clear();
    this.channels.gamepad.clear();
    this.channels.touch.clear();
    targetKeysPressed.clear();
  }

  public hasAnyMovementHeld(): boolean {
    for (const code of MOVEMENT_RELEASE_CODES) {
      if (this.isHeldByAnyChannel(code)) return true;
    }
    return false;
  }

  public isHeldByAnyChannel(code: string): boolean {
    return (
      this.channels.keyboard.has(code) ||
      this.channels.gamepad.has(code) ||
      this.channels.touch.has(code)
    );
  }
}
