/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/Engine/Core/Types';
import { CourseGraphEngine, clampLaneIndex, laneToNumber } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { getCachedLocalLinearGradient } from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

export interface ArenaPathProps {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  state: GameState;
  time: number;
}

const DYRT_SKY_STOPS: ReadonlyArray<readonly [number, string]> = [
  [0, '#87CEEB'],
  [1, '#E0F7FA'],
];

export const CERAMIC_TILE_COLORS_28 = [
  '#FFFFFF', // 1. White
  '#2196F3', // 2. Blue
  '#4CAF50', // 3. Green
  '#FFD700', // 4. Gold
  '#C0C0C0', // 5. Silver
  '#FF69B4', // 6. Pink
  '#2E7D32', // 7. Dark Green
  '#F44336', // 8. Red
  '#FFEB3B', // 9. Yellow
  '#8E24AA', // 10. Violet
  '#FF9800', // 11. Orange
  '#3F51B5', // 12. Indigo
  '#E6E6FA', // 13. Lavender
  '#FFFDD0', // 14. Cream
  '#F4C430', // 15. Saffron
  '#808080', // 16. Gray
  '#111111', // 17. Black
  '#CD7F32', // 18. Bronze
  '#FFBF00', // 19. Amber
  '#008080', // 20. Teal
  '#C71585', // 21. Red-Violet
  '#8A2BE2', // 22. Blue-Violet
  '#9ACD32', // 23. Yellow-Green
  '#FFA500', // 24. Yellow-Orange
  '#FF4500', // 25. Red-Orange
  '#FFB6C1', // 26. Light-Pink
  '#B5A642', // 27. Brass
  '#D4AF37'  // 28. Dark-Yellow
];

export function drawArenaPath(ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState, time: number): void {
  const scaleX = width / 1000;
  const scaleY = height / 400;

  // Background: Sky and open wild green fields (cached sky gradient)
  const skyGrad = getCachedLocalLinearGradient(ctx, `dyrt_sky|${height}`, 0, 0, 0, 140 * scaleY, DYRT_SKY_STOPS);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, 140 * scaleY);

  // Natural wild green fields
  ctx.fillStyle = '#2E7D32';
  ctx.fillRect(0, 140 * scaleY, width, 260 * scaleY);

  // Background Conical Pine Trees (single batched path)
  ctx.fillStyle = '#1B5E20';
  ctx.beginPath();
  for (let x = 15; x < width; x += 50 * scaleX) {
    ctx.moveTo(x, 140 * scaleY);
    ctx.lineTo(x - 12 * scaleX, 168 * scaleY);
    ctx.lineTo(x + 12 * scaleX, 168 * scaleY);
    ctx.closePath();
  }
  ctx.fill();

  // SCIENTIFIC CALIBRATED 3-LANE PATH (5 FT / LANE = 15 FT TOTAL WIDTH):
  // Engineered to grant every crafted poodle (max width 56" = 4.67ft for Anninne-Amelia) full lateral clearance.
  const pathTopY = 225 * scaleY;
  const pathHeight = 72 * scaleY;
  const pathBottomY = pathTopY + pathHeight;

  // Smooth Brown Path Body
  ctx.fillStyle = '#6D4C41'; // Smooth brown dirt/clay track
  ctx.fillRect(0, pathTopY, width, pathHeight);

  // 3 Calibrated Lanes Divider Lines (batched single stroke)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.5;
  const laneCount = 3;
  const laneHeight = pathHeight / laneCount;
  ctx.beginPath();
  for (let i = 1; i < laneCount; i++) {
    const ly = pathTopY + i * laneHeight;
    ctx.moveTo(0, ly);
    ctx.lineTo(width, ly);
  }
  ctx.stroke();

  // 12-inch Ceramic Border Tiles in 28 Distinct Colors along path edges
  const tileCount = 28;
  const tileWidth = width / tileCount;
  const borderHeight = 6 * scaleY;

  for (let i = 0; i < tileCount; i++) {
    ctx.fillStyle = CERAMIC_TILE_COLORS_28[i % CERAMIC_TILE_COLORS_28.length];
    ctx.fillRect(i * tileWidth, pathTopY - borderHeight, tileWidth, borderHeight);
    ctx.fillRect(i * tileWidth, pathBottomY, tileWidth, borderHeight);
  }

  // Childhood Scenery Along Course:
  // 1. 2-Story Brown House with shutters & asphalt roof
  const h1X = 140 * scaleX;
  const h1Y = 70 * scaleY;
  ctx.fillStyle = '#5D4037';
  ctx.fillRect(h1X, h1Y, 75 * scaleX, 55 * scaleY);
  ctx.fillStyle = '#212121';
  ctx.beginPath();
  ctx.moveTo(h1X - 5 * scaleX, h1Y);
  ctx.lineTo(h1X + 37.5 * scaleX, h1Y - 18 * scaleY);
  ctx.lineTo(h1X + 80 * scaleX, h1Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3E2723';
  ctx.fillRect(h1X + 12 * scaleX, h1Y + 12 * scaleY, 12 * scaleX, 14 * scaleY);
  ctx.fillRect(h1X + 48 * scaleX, h1Y + 12 * scaleY, 12 * scaleX, 14 * scaleY);

  // 2. 1-Story Green House with black roof, PTAC unit, & brown dog
  const h2X = 520 * scaleX;
  const h2Y = 85 * scaleY;
  ctx.fillStyle = '#2E7D32';
  ctx.fillRect(h2X, h2Y, 85 * scaleX, 42 * scaleY);
  ctx.fillStyle = '#111111';
  ctx.fillRect(h2X - 4 * scaleX, h2Y - 7 * scaleY, 93 * scaleX, 9 * scaleY);
  ctx.fillStyle = '#B0BEC5'; // PTAC Unit on West window
  ctx.fillRect(h2X - 4 * scaleX, h2Y + 18 * scaleY, 8 * scaleX, 8 * scaleY);
  ctx.fillStyle = '#8D6E63'; // Brown Dog on Back Porch
  ctx.fillRect(h2X + 75 * scaleX, h2Y + 26 * scaleY, 6 * scaleX, 5 * scaleY);

  // 3. 7-Story NYC Bronx-style Brick Building
  const bX = 810 * scaleX;
  const bY = 15 * scaleY;
  ctx.fillStyle = '#8B0000';
  ctx.fillRect(bX, bY, 120 * scaleX, 115 * scaleY);
  ctx.fillStyle = '#FFF9C4';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 5; c++) {
      ctx.fillRect(bX + (10 + c * 20) * scaleX, bY + (6 + r * 15) * scaleY, 10 * scaleX, 8 * scaleY);
    }
  }

  // Active Lane Indicator & Live Arc-Distance Telemetry (Maps -1/0/1 -> Lane 1/2/3 at 5ft/lane)
  const clampedLane = clampLaneIndex(state.currentLane ?? 0);
  const laneNumber = laneToNumber(clampedLane);
  const activeLaneY = pathTopY + (laneNumber - 0.5) * laneHeight;
  const s = Math.max(0, state.pathDistanceFeet ?? 0);
  const totalLen = CourseGraphEngine.getTrackLengthFeet(state.area) ?? CourseGraphEngine.getTrackLengthFeet('Do_You_Remember_This') ?? 15000;
  const pose = CourseGraphEngine.evaluatePointAtArcLength(state.area, s, clampedLane);
  const progressRatio = totalLen > 0 ? Math.max(0, Math.min(1, s / totalLen)) : 0;

  ctx.fillStyle = '#FFEA00';
  ctx.beginPath();
  ctx.arc(80 * scaleX, activeLaneY, 5.5 * scaleX, 0, Math.PI * 2);
  ctx.fill();

  // Arc-Distance Progress Strip (zero raw X/Y leakage)
  const barX = 20 * scaleX;
  const barY = 352 * scaleY;
  const barW = 960 * scaleX;
  const barH = 6 * scaleY;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = '#FFEA00';
  ctx.fillRect(barX, barY, barW * progressRatio, barH);

  // Information Banner
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `${Math.max(10, Math.floor(11 * scaleX))}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(
    `DO YOU REMEMBER THIS | ${Math.round(s)} / ${totalLen} FT (${Math.round(progressRatio * 100)}%) | ${pose.direction.toUpperCase()} (${Math.round(pose.bearingDeg)}°) | LANE ${laneNumber}/3`,
    20 * scaleX,
    385 * scaleY
  );
}
