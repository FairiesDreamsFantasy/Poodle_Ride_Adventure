/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '../../../../../../../../System/AI/In-Game/Logic/GameLogic';
import { drawSoftGlowCircle } from '../../../../General/CanvasCache';

/**
 * Draws the Tarsis Effect for the Grand Dining Room ramp: 45-degree angle ramp slope with protective glass.
 * Includes an "illusion" shift during the 40-step Gallop transition.
 */
export function drawDiningRampEffect(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizon: number,
  state: GameState,
  isSky: boolean
) {
  const isFloorWarp = !isSky && state.gridY >= 1330 && state.gridY <= 1370;
  const isSkyWarp = isSky && state.gridY >= 1950 && state.gridY <= 1990;
  const isTransitioning = state.doorwayStep > 0 && state.area === 'GrandDiningRoom';
  
  if (!isFloorWarp && !isSkyWarp && !isTransitioning) return;

  const rampW = (20 / 2000) * width; // 20 feet wide
  const rampX = 0;

  ctx.save();
  
  // 45-degree angle ramp slope visually (crisp offset drop shadow — zero shadowBlur stall)
  const effectiveIsFloor = isFloorWarp || (isTransitioning && !state.isDescending);
  const effectiveIsSky = isSkyWarp || (isTransitioning && state.isDescending);

  const traceRamp = (offsetX: number, offsetY: number) => {
    ctx.beginPath();
    if (effectiveIsFloor) {
      // Floor-to-Sky: Ascending North
      ctx.moveTo(rampX + offsetX, horizon + 150 + offsetY);
      ctx.lineTo(rampX + rampW + offsetX, horizon + 50 + offsetY);
      ctx.lineTo(rampX + rampW + offsetX, horizon + 100 + offsetY);
      ctx.lineTo(rampX + offsetX, horizon + 200 + offsetY);
    } else if (effectiveIsSky) {
      // Sky-to-Floor: Descending South
      ctx.moveTo(rampX + offsetX, horizon - 150 + offsetY);
      ctx.lineTo(rampX + rampW + offsetX, horizon - 50 + offsetY);
      ctx.lineTo(rampX + rampW + offsetX, horizon - 100 + offsetY);
      ctx.lineTo(rampX + offsetX, horizon - 200 + offsetY);
    }
    ctx.closePath();
  };

  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  traceRamp(4, 4);
  ctx.fill();

  ctx.fillStyle = "#3e2723"; // Dark wood/bark color to match dining room theme
  traceRamp(0, 0);
  ctx.fill();

  // Glass barrier
  ctx.strokeStyle = "rgba(173, 216, 230, 0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rampX + rampW, horizon - 80);
  ctx.lineTo(rampX + rampW, horizon + 80);
  ctx.stroke();

  // LED Lights on the ramp edge (Green for ascent, Gold for descent)
  const ledCore = effectiveIsFloor ? "#00FF00" : "#FFD700";
  const ledHalo = effectiveIsFloor ? "rgba(0, 255, 0, 0.4)" : "rgba(255, 215, 0, 0.4)";
  for (let i = 0; i < 5; i++) {
    const yOffset = (i - 2) * 20;
    drawSoftGlowCircle(ctx, rampX + rampW - 5, horizon + yOffset, 3, 9, ledCore, ledHalo);
  }

  ctx.restore();
}
