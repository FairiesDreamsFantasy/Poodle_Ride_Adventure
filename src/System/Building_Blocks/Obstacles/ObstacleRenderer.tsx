/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Obstacle Renderer
 * Delegates canonical Glass Barrier and Rhino Ramp Barrier rendering to
 * System/Building_Blocks/Walls_and_Barriers/Barriers while preserving Grand Tapestry rendering.
 */
export {
  GLASS_BARRIER,
  RHINO_BARRIER,
  drawGlassBarrier,
  drawRhinoBarrier,
  drawRhinoBarrierPerspective,
  drawPerimeterGlassBarriers,
} from '@/src/System/Building_Blocks/Walls_and_Barriers/Barriers';

export const drawGrandTapestry = (ctx: CanvasRenderingContext2D, width: number, horizon: number) => {
  ctx.save();
  const tapX = width / 2 - 150;
  const tapY = horizon - 200;
  const tapW = 300;
  const tapH = 350;

  // Tapestry background
  ctx.fillStyle = '#4a2c2a';
  ctx.fillRect(tapX, tapY, tapW, tapH);

  // Artistic gold border rings
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.strokeRect(tapX + 10 + i * 10, tapY + 10 + i * 10, tapW - 20 - i * 20, tapH - 20 - i * 20);
  }

  // Woven title emblem
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 12px serif';
  ctx.fillText('History of Ghana & New Kinxton', tapX + 50, tapY + tapH / 2);
  ctx.restore();
};
