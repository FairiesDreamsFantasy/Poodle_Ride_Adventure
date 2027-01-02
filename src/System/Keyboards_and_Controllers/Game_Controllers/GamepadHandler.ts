/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Keyboards_and_Controllers/Game_Controllers/GamepadHandler.ts
 *
 * Scientific Web Gamepad API Engine for Poodle Ride Adventure.
 * Relocated into System/Keyboards_and_Controllers/Game_Controllers/ for clean, uncluttered architecture.
 *
 * Supports Xbox, Nintendo (Pro Controller / Joy-Con / Switch), PlayStation, and standard HID gamepads.
 *
 * SCIENTIFIC DUAL-ROLE "A" BUTTON SPECIFICATION:
 * - On Xbox, Nintendo, PlayStation, and standard gamepads, the primary "A" button serves BOTH:
 *   1. INTERACT when an interactive prompt, object, doorway switch, toy pedestal, or UI menu is active.
 *   2. JUMP (preserving Crafted/Classic Running Jump calibration & Olga-Olivia non-crafted isolation)
 *      during active traversal.
 */

import { InputContext, InputHandlerResult } from '../../InputTypes';
import type { GameState } from '../../AI/In-Game/Logic/GameLogic';
import { inspectArenaForInformationInput } from '../../AI/In-Game/Category/Accessibility/Narration/Arena/InformationInput';

export type ControllerBrand = 'xbox' | 'nintendo' | 'playstation' | 'standard';

export type GamepadPrimaryButtonAction = 'INTERACT' | 'JUMP';

export interface GamepadButtonSnapshot {
  primaryA: boolean;
  secondaryB: boolean;
  actionX: boolean;
  actionY: boolean;
  leftBumper: boolean;
  rightBumper: boolean;
  selectBack: boolean;
  startPause: boolean;
  dpadUp: boolean;
  dpadDown: boolean;
  dpadLeft: boolean;
  dpadRight: boolean;
  leftStickPress: boolean;
  rightStickPress: boolean;
  axisX: number;
  axisY: number;
}

export interface GamepadRuntimeCallbacks {
  getGameState: () => GameState;
  isNearToy: () => boolean;
  onJump: () => void;
  onInteract: () => void;
  onBark: () => void;
  onPet: () => void;
  onLean: () => void;
  onCollar: () => void;
  onToggleViewMode: () => void;
  onTogglePause: () => void;
  onToggleInventory: () => void;
  onReadHUD: () => void;
  onCycleGait: () => void;
  onCancelOrBack: () => void;
  onMovementAxesChange: (axes: {
    forward: boolean;
    backward: boolean;
    turnLeft: boolean;
    turnRight: boolean;
  }) => void;
  onConnectionChange?: (connected: boolean, brand: ControllerBrand, activeIds: string[]) => void;
}

export const ANALOG_DEADZONE = 0.28;
export const ANALOG_RELEASE_DEADZONE = 0.20;

export function detectControllerBrand(gamepadId: string): ControllerBrand {
  const id = (gamepadId || '').toLowerCase();
  if (/nintendo|pro controller|joy-con|switch|057e/.test(id)) {
    return 'nintendo';
  }
  if (/xbox|xinput|045e|microsoft/.test(id)) {
    return 'xbox';
  }
  if (/playstation|dualshock|dualsense|sony|054c/.test(id)) {
    return 'playstation';
  }
  return 'standard';
}

export function getConnectedGamepads(): Gamepad[] {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  try {
    const raw = navigator.getGamepads();
    if (!raw) return [];
    const connected: Gamepad[] = [];
    for (let i = 0; i < raw.length; i++) {
      const gp = raw[i];
      if (gp && gp.connected) {
        connected.push(gp);
      }
    }
    return connected;
  } catch {
    return [];
  }
}

export function hasConnectedGameController(): boolean {
  return getConnectedGamepads().length > 0;
}

/**
 * Scientifically determines whether pressing the Game Controller "A" button
 * should trigger INTERACT or JUMP in the current game state.
 */
export function resolveGamepadAButtonRole(
  state: GameState,
  isNearToy: boolean = false
): GamepadPrimaryButtonAction {
  if (
    state.isToyReady ||
    state.isRidingToy ||
    state.isInventoryOpen ||
    state.isPoodleSelectionOpen ||
    state.isStorybookOpen ||
    (state.choices && state.choices.length > 0) ||
    isNearToy
  ) {
    return 'INTERACT';
  }

  try {
    const inspection = inspectArenaForInformationInput(state);
    if (inspection && inspection.tier === 'interactive_object') {
      // Trigger Interact when an interactive object (elevator button, valve, vending machine,
      // door control, storybook stand, or nearby hotspot) is within immediate reach.
      return 'INTERACT';
    }
  } catch {
    // Non-fatal: fall through cleanly to Jump
  }

  return 'JUMP';
}

function isPressed(btn: GamepadButton | undefined): boolean {
  if (!btn) return false;
  return Boolean(btn.pressed || (typeof btn.value === 'number' && btn.value > 0.5));
}

function decodeNonStandardDpad(gp: Gamepad): {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
} {
  const axes = gp.axes || [];
  let up = false;
  let down = false;
  let left = false;
  let right = false;

  if (gp.mapping !== 'standard') {
    // Common Linux/Android HID D-pad axes (axes[6] = X, axes[7] = Y)
    if (typeof axes[6] === 'number' && Number.isFinite(axes[6])) {
      if (axes[6] <= -0.5) left = true;
      if (axes[6] >= 0.5) right = true;
    }
    if (typeof axes[7] === 'number' && Number.isFinite(axes[7])) {
      if (axes[7] <= -0.5) up = true;
      if (axes[7] >= 0.5) down = true;
    }
    // Common Android / DirectInput hat-switch on axes[9] (-1 = Up, -0.43 = Right, 0.14 = Down, 0.71 = Left, >1.2 = neutral)
    if (typeof axes[9] === 'number' && Number.isFinite(axes[9]) && Math.abs(axes[9]) <= 1.05) {
      const hat = axes[9];
      if (hat <= -0.85 || hat >= 0.95) up = true;
      else if (hat > -0.85 && hat < -0.55) { up = true; right = true; }
      else if (hat >= -0.55 && hat <= -0.25) right = true;
      else if (hat > -0.25 && hat < 0.0) { down = true; right = true; }
      else if (hat >= 0.0 && hat <= 0.28) down = true;
      else if (hat > 0.28 && hat < 0.55) { down = true; left = true; }
      else if (hat >= 0.55 && hat <= 0.85) left = true;
      else if (hat > 0.85 && hat < 0.95) { up = true; left = true; }
    }
  }

  return { up, down, left, right };
}

export function selectActiveGamepad(pads: readonly Gamepad[]): Gamepad | null {
  if (pads.length === 0) return null;
  if (pads.length === 1) return pads[0];

  // Prefer any connected gamepad that currently has pressed buttons or active stick deflection
  for (const gp of pads) {
    const hasPressed = (gp.buttons || []).some((b) => isPressed(b));
    if (hasPressed) return gp;
    const ax0 = typeof gp.axes?.[0] === 'number' ? gp.axes[0] : 0;
    const ax1 = typeof gp.axes?.[1] === 'number' ? gp.axes[1] : 0;
    if (Math.hypot(ax0, ax1) >= ANALOG_DEADZONE) return gp;
  }

  // Otherwise prefer standard-mapped controllers over virtual HID slots (common on Android TV/macOS)
  const standardPad = pads.find((gp) => gp.mapping === 'standard');
  return standardPad || pads[0];
}

export function readGamepadSnapshot(
  gp: Gamepad,
  restBias: { x: number; y: number } = { x: 0, y: 0 },
  prevActiveAxes?: { x: boolean; y: boolean }
): GamepadButtonSnapshot {
  const brand = detectControllerBrand(gp.id);
  const buttons = gp.buttons || [];
  const axes = gp.axes || [];

  // Standard Web Gamepad mapping:
  // Xbox / PlayStation / Standard: button[0] = A (bottom), button[1] = B (right), button[2] = X (left), button[3] = Y (top)
  // Nintendo Pro / Joy-Con physical face layout: button[1] = A (right), button[0] = B (bottom), button[3] = X (top), button[2] = Y (left)
  const isNintendo = brand === 'nintendo';

  const rawAxisX = typeof axes[0] === 'number' && Number.isFinite(axes[0]) ? axes[0] : 0;
  const rawAxisY = typeof axes[1] === 'number' && Number.isFinite(axes[1]) ? axes[1] : 0;
  const calibratedX = rawAxisX - restBias.x;
  const calibratedY = rawAxisY - restBias.y;
  const radialMagnitude = Math.hypot(calibratedX, calibratedY);

  // Dual-threshold Schmitt-trigger hysteresis + scaled radial deadzone:
  // Prevents analog potentiometer chatter at deadzone boundaries and keeps forward
  // stick deflection locked solid while pressing A to jump or running-jump.
  const radialThreshold =
    prevActiveAxes?.x || prevActiveAxes?.y ? ANALOG_RELEASE_DEADZONE : ANALOG_DEADZONE;
  const axisXThreshold = (prevActiveAxes?.x ? ANALOG_RELEASE_DEADZONE : ANALOG_DEADZONE) * 0.72;
  const axisYThreshold = (prevActiveAxes?.y ? ANALOG_RELEASE_DEADZONE : ANALOG_DEADZONE) * 0.72;

  let axisX = 0;
  let axisY = 0;
  if (radialMagnitude >= radialThreshold) {
    const scaledMag = Math.min(1, (radialMagnitude - radialThreshold) / Math.max(0.01, 1 - radialThreshold));
    const normScale = scaledMag / radialMagnitude;
    if (Math.abs(calibratedX) >= axisXThreshold) {
      axisX = calibratedX * normScale;
    }
    if (Math.abs(calibratedY) >= axisYThreshold) {
      axisY = calibratedY * normScale;
    }
  }

  const altDpad = decodeNonStandardDpad(gp);

  return {
    primaryA: isPressed(buttons[isNintendo ? 1 : 0]),
    secondaryB: isPressed(buttons[isNintendo ? 0 : 1]),
    actionX: isPressed(buttons[isNintendo ? 3 : 2]),
    actionY: isPressed(buttons[isNintendo ? 2 : 3]),
    leftBumper: isPressed(buttons[4]),
    rightBumper: isPressed(buttons[5]),
    selectBack: isPressed(buttons[8]),
    startPause: isPressed(buttons[9]),
    leftStickPress: isPressed(buttons[10]),
    rightStickPress: isPressed(buttons[11]),
    dpadUp: isPressed(buttons[12]) || altDpad.up,
    dpadDown: isPressed(buttons[13]) || altDpad.down,
    dpadLeft: isPressed(buttons[14]) || altDpad.left,
    dpadRight: isPressed(buttons[15]) || altDpad.right,
    axisX,
    axisY,
  };
}

export class GameControllerManager {
  private callbacks: GamepadRuntimeCallbacks;
  private rafId: number | null = null;
  private prevSnapshot: GamepadButtonSnapshot | null = null;
  private lastEmittedAxes = { forward: false, backward: false, turnLeft: false, turnRight: false };
  private restBiasByPadIndex = new Map<number, { x: number; y: number }>();
  private wasConnected = false;
  private running = false;

  constructor(callbacks: GamepadRuntimeCallbacks) {
    this.callbacks = callbacks;
  }

  public start(): void {
    if (this.running || typeof window === 'undefined') return;
    this.running = true;

    window.addEventListener('gamepadconnected', this.handleGamepadEvent);
    window.addEventListener('gamepaddisconnected', this.handleGamepadEvent);
    window.addEventListener('blur', this.handleFocusReset);
    window.addEventListener('pagehide', this.handleFocusReset);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.syncConnectionStatus();
    this.poll();
  }

  public stop(): void {
    this.running = false;
    if (typeof window !== 'undefined') {
      window.removeEventListener('gamepadconnected', this.handleGamepadEvent);
      window.removeEventListener('gamepaddisconnected', this.handleGamepadEvent);
      window.removeEventListener('blur', this.handleFocusReset);
      window.removeEventListener('pagehide', this.handleFocusReset);
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.prevSnapshot = null;
    this.restBiasByPadIndex.clear();
    this.emitAxesIfChanged({
      forward: false,
      backward: false,
      turnLeft: false,
      turnRight: false,
    }, true);
  }

  private emitAxesIfChanged(
    next: { forward: boolean; backward: boolean; turnLeft: boolean; turnRight: boolean },
    force: boolean = false
  ): void {
    const prev = this.lastEmittedAxes;
    if (
      !force &&
      prev.forward === next.forward &&
      prev.backward === next.backward &&
      prev.turnLeft === next.turnLeft &&
      prev.turnRight === next.turnRight
    ) {
      return;
    }
    this.lastEmittedAxes = { ...next };
    this.callbacks.onMovementAxesChange(next);
  }

  private handleFocusReset = () => {
    this.prevSnapshot = null;
    this.emitAxesIfChanged({
      forward: false,
      backward: false,
      turnLeft: false,
      turnRight: false,
    }, true);
  };

  private handleVisibilityChange = () => {
    if (typeof document !== 'undefined' && document.hidden) {
      this.handleFocusReset();
    }
  };

  private handleGamepadEvent = (e: Event) => {
    const gp = (e as GamepadEvent).gamepad;
    if (gp && e.type === 'gamepaddisconnected') {
      this.restBiasByPadIndex.delete(gp.index);
    }
    this.syncConnectionStatus();
  };

  private resolveRestBias(gp: Gamepad): { x: number; y: number } {
    const existing = this.restBiasByPadIndex.get(gp.index);
    if (existing) return existing;
    const rawX = typeof gp.axes?.[0] === 'number' && Number.isFinite(gp.axes[0]) ? gp.axes[0] : 0;
    const rawY = typeof gp.axes?.[1] === 'number' && Number.isFinite(gp.axes[1]) ? gp.axes[1] : 0;
    // Only calibrate minor resting potentiometer drift (< 0.22); never zero out an actively held stick
    const bias =
      Math.hypot(rawX, rawY) < 0.22
        ? { x: rawX, y: rawY }
        : { x: 0, y: 0 };
    this.restBiasByPadIndex.set(gp.index, bias);
    return bias;
  }

  private syncConnectionStatus(): void {
    const pads = getConnectedGamepads();
    const isConnected = pads.length > 0;
    if (isConnected !== this.wasConnected) {
      this.wasConnected = isConnected;
      const activePad = selectActiveGamepad(pads);
      const brand = activePad ? detectControllerBrand(activePad.id) : 'standard';
      this.callbacks.onConnectionChange?.(
        isConnected,
        brand,
        pads.map((p) => p.id)
      );
      if (!isConnected) {
        this.prevSnapshot = null;
        this.restBiasByPadIndex.clear();
        this.emitAxesIfChanged({
          forward: false,
          backward: false,
          turnLeft: false,
          turnRight: false,
        }, true);
      }
    }
  }

  private poll = () => {
    if (!this.running) return;

    this.syncConnectionStatus();
    const pads = getConnectedGamepads();
    const activePad = selectActiveGamepad(pads);

    if (activePad && !(typeof document !== 'undefined' && document.hidden)) {
      const bias = this.resolveRestBias(activePad);
      const prev = this.prevSnapshot;
      const snap = readGamepadSnapshot(activePad, bias, {
        x: Boolean(prev && prev.axisX !== 0),
        y: Boolean(prev && prev.axisY !== 0),
      });
      const state = this.callbacks.getGameState();

      // Start/Pause works even while paused so players can resume via controller
      if (snap.startPause && !prev?.startPause && state.isStarted) {
        this.callbacks.onTogglePause();
      }

      if (state.isPlaying && !state.isPaused) {
        // Movement axes (D-Pad OR Left Analog Stick with radial deadzone + bias calibration)
        const forward = snap.dpadUp || snap.axisY < 0;
        const backward = snap.dpadDown || snap.axisY > 0;
        const turnLeft = snap.dpadLeft || snap.axisX < 0;
        const turnRight = snap.dpadRight || snap.axisX > 0;
        this.emitAxesIfChanged({ forward, backward, turnLeft, turnRight });

        // Scientific "A" button: Dual Jump + Interact
        if (snap.primaryA && !prev?.primaryA) {
          const role = resolveGamepadAButtonRole(state, this.callbacks.isNearToy());
          if (role === 'INTERACT') {
            this.callbacks.onInteract();
          } else {
            this.callbacks.onJump();
          }
        }

        // B button: Cancel/Back in prompts or Elegant/Ordinary Bark in play
        if (snap.secondaryB && !prev?.secondaryB) {
          if (state.isToyReady || state.isInventoryOpen || state.isPoodleSelectionOpen) {
            this.callbacks.onCancelOrBack();
          } else {
            this.callbacks.onBark();
          }
        }

        // X button: Pet Poodle
        if (snap.actionX && !prev?.actionX) {
          this.callbacks.onPet();
        }

        // Y button: Lean Forward
        if (snap.actionY && !prev?.actionY) {
          this.callbacks.onLean();
        }

        // LB: Grasp Collar
        if (snap.leftBumper && !prev?.leftBumper) {
          this.callbacks.onCollar();
        }

        // RB: Toggle Rider / POV View
        if (snap.rightBumper && !prev?.rightBumper) {
          this.callbacks.onToggleViewMode();
        }

        // Select / Back: Inventory
        if (snap.selectBack && !prev?.selectBack) {
          this.callbacks.onToggleInventory();
        }

        // L3: Cycle Gait
        if (snap.leftStickPress && !prev?.leftStickPress) {
          this.callbacks.onCycleGait();
        }

        // R3: HUD Readout
        if (snap.rightStickPress && !prev?.rightStickPress) {
          this.callbacks.onReadHUD();
        }
      } else {
        this.emitAxesIfChanged({
          forward: false,
          backward: false,
          turnLeft: false,
          turnRight: false,
        });
      }

      this.prevSnapshot = snap;
    }

    if (typeof requestAnimationFrame === 'function') {
      this.rafId = requestAnimationFrame(this.poll);
    }
  };
}

/**
 * Compatibility adapter preserving the exported handleGamepadInput signature.
 */
export const handleGamepadInput = (ctx: InputContext): InputHandlerResult => {
  const pads = getConnectedGamepads();
  if (pads.length === 0) return {};
  const snap = readGamepadSnapshot(pads[0]);
  if (snap.primaryA && ctx?.gameState) {
    const role = resolveGamepadAButtonRole(ctx.gameState as GameState, false);
    return { handled: true, action: role } as InputHandlerResult;
  }
  return {};
};
