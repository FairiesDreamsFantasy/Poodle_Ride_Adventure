/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Legacy PorchRenderer compatibility bridge — delegates directly to the
 * canonical flattened Front_Porch module (zero duplicated hardcoded porch code).
 */
import type { GameState } from '@/src/System/Engine/Core/Types';
import { drawFrontPorch, playPorchAmbient } from '@/src/Arena/Manorsville/Rasta-Manor/Front_Porch';

export function drawPorch(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  drawFrontPorch(ctx, width, height, state, time);
}

export { playPorchAmbient };
