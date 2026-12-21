/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Characters/Poodles/Olga-Olivia_Jospehs/Animations/OlgaAnimationSystem.ts
 *
 * Dedicated Non-Elegant Animation Math for Olga-Olivia Jospehs across
 * 2-D, Simulated 3-D, and 3-D / Active3D rendering pipelines.
 *
 * SCIENTIFIC MANDATE:
 * - Strictly isolated from crafted and classic poodle animation curves.
 * - Uses Olga-Olivia's fixed Set Gait System for bobbing/paw cadence and a
 *   distinct, choppy non-crafted hop trajectory when jumping.
 */

import { resolveOlgaSetGait, OlgaSetGaitProfile } from '../Sounds/Movement';

export interface OlgaNonElegantMotion {
  gait: OlgaSetGaitProfile;
  bobOffsetY: number;
  jumpOffsetY: number;
  jumpPitchRad: number;
  pawCycleOffset: number;
  headDipOffsetY: number;
  bodyScaleX: number;
  bodyScaleY: number;
}

export function computeOlgaNonElegantMotion(
  timeSeconds: number,
  movementMode: string = 'Walk',
  isJumping: boolean = false,
  isRunningJump: boolean = false,
  isLeaning: boolean = false
): OlgaNonElegantMotion {
  const gait = resolveOlgaSetGait(movementMode);
  const phase = timeSeconds * gait.bobFrequencyHz * Math.PI * 2;

  // Slightly jerky triangle-like bob rather than smooth crafted gallop sinusoid
  const rawBob = Math.sin(phase) + 0.35 * Math.sin(phase * 2);
  const bobOffsetY = rawBob * gait.bobAmplitudePx;

  // Non-crafted hop animation: lower, stiffer, and slightly pitched forward
  let jumpOffsetY = 0;
  let jumpPitchRad = 0;
  let bodyScaleX = 1.0;
  let bodyScaleY = 1.0;

  if (isJumping) {
    const hopPulse = Math.abs(Math.sin(timeSeconds * (isRunningJump ? 9.5 : 11.5)));
    jumpOffsetY = isRunningJump ? -(20 + hopPulse * 14) : -(14 + hopPulse * 10);
    jumpPitchRad = isRunningJump ? 0.14 : -0.09;
    bodyScaleX = isRunningJump ? 1.06 : 0.96;
    bodyScaleY = isRunningJump ? 0.94 : 1.05;
  }

  const pawCycleOffset = isJumping
    ? (isRunningJump ? -7 : -5)
    : Math.sin(phase * 1.15) * (3 + gait.stepUnits * 0.4);

  // Non-standardized head coupling: head shifts slightly with rider lean and jump
  const headDipOffsetY = (isLeaning ? 14 : 0) + (isJumping ? 4 : 0);

  return {
    gait,
    bobOffsetY,
    jumpOffsetY,
    jumpPitchRad,
    pawCycleOffset,
    headDipOffsetY,
    bodyScaleX,
    bodyScaleY,
  };
}
