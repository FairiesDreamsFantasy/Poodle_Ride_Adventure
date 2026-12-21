/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/World/1/Levels/Renderer/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Scientific Canvas Renderer for World 1 Levels 2-20 (both Path-Based 3-Lane Courses
 * and Even-Numbered Exploratory Arenas), derived dynamically from WORLD_1_ARENA_BLUEPRINTS.
 */

import { GameState } from '@/src/System/Engine/Core/Types';
import { getWorld1BlueprintByArea, World1ArenaBlueprint } from '@/src/World/1/Progression';
import {
  CourseGraphEngine,
  clampLaneIndex,
  laneToNumber,
} from '@/src/System/Engine/Computer_Science/Course_Graph';
import { CERAMIC_TILE_COLORS_28 } from '@/src/Arena/Do_You_Remember_This/Segment_1/Path/General';

function drawWorld1PathArena(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number,
  bp: World1ArenaBlueprint
): void {
  const scaleX = width / 1000;
  const scaleY = height / 400;

  // Dynamic sky & sunlit horizon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 145 * scaleY);
  skyGrad.addColorStop(0, '#64B5F6');
  skyGrad.addColorStop(1, '#E1F5FE');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, 145 * scaleY);

  // Rolling wild meadow backdrop
  const fieldGrad = ctx.createLinearGradient(0, 145 * scaleY, 0, height);
  fieldGrad.addColorStop(0, '#33691E');
  fieldGrad.addColorStop(1, '#1B5E20');
  ctx.fillStyle = fieldGrad;
  ctx.fillRect(0, 145 * scaleY, width, height - 145 * scaleY);

  // Live arc-distance telemetry
  const s = Math.max(0, state.pathDistanceFeet ?? 0);
  const bounds = CourseGraphEngine.getZoneBounds(bp.areaId);
  const totalLen = bounds.lengthFeet || bp.lengthFeet;
  const clampedLane = clampLaneIndex(state.currentLane ?? 0);
  const laneNumber = laneToNumber(clampedLane);
  const pose = CourseGraphEngine.evaluatePointAtArcLength(bp.areaId, s, clampedLane);
  const progressRatio = totalLen > 0 ? Math.max(0, Math.min(1, s / totalLen)) : 0;

  // Wind-swaying treeline & bushes scrolling with scalar arc-distance s
  const scrollPx = (s * 4) % 80;
  for (let i = -1; i < 16; i++) {
    const baseX = (i * 80 - scrollPx) * scaleX;
    const sway = Math.sin(time * 0.0025 + i * 0.9) * 3 * scaleX;
    // Pine tree
    ctx.fillStyle = '#1B5E20';
    ctx.beginPath();
    ctx.moveTo(baseX + sway, 98 * scaleY);
    ctx.lineTo(baseX - 16 * scaleX, 152 * scaleY);
    ctx.lineTo(baseX + 16 * scaleX, 152 * scaleY);
    ctx.closePath();
    ctx.fill();

    // Wind-rustled bush along track shoulder
    ctx.fillStyle = '#388E3C';
    ctx.beginPath();
    ctx.ellipse(baseX + 34 * scaleX + sway * 0.6, 198 * scaleY, 18 * scaleX, 11 * scaleY, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scientific 3-Lane Calibrated Path (5 ft / lane = 15 ft total width)
  const pathTopY = 220 * scaleY;
  const pathHeight = 78 * scaleY;
  const pathBottomY = pathTopY + pathHeight;

  ctx.fillStyle = bp.primaryColor;
  ctx.fillRect(0, pathTopY, width, pathHeight);

  // Ceramic / Accented Path Curbing
  const tileCount = 28;
  const tileWidth = width / tileCount;
  const borderHeight = 6 * scaleY;
  for (let i = 0; i < tileCount; i++) {
    ctx.fillStyle =
      i % 2 === 0 ? bp.accentColor : CERAMIC_TILE_COLORS_28[(i + bp.levelNumber) % CERAMIC_TILE_COLORS_28.length];
    ctx.fillRect(i * tileWidth, pathTopY - borderHeight, tileWidth, borderHeight);
    ctx.fillRect(i * tileWidth, pathBottomY, tileWidth, borderHeight);
  }

  // 3-Lane Divider Dashes moving smoothly with scalar arc-distance
  const laneCount = 3;
  const laneHeight = pathHeight / laneCount;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([16 * scaleX, 14 * scaleX]);
  ctx.lineDashOffset = -(s * 3) % 30;
  for (let i = 1; i < laneCount; i++) {
    ctx.beginPath();
    ctx.moveTo(0, pathTopY + i * laneHeight);
    ctx.lineTo(width, pathTopY + i * laneHeight);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Goal Gate Approach Visual when inside Goal Zone
  if (s >= bounds.goalZoneStart) {
    const goalFrac = Math.min(1, (s - bounds.goalZoneStart) / Math.max(1, totalLen - bounds.goalZoneStart));
    const gateX = (920 - goalFrac * 680) * scaleX;
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(gateX, pathTopY - 52 * scaleY, 12 * scaleX, pathHeight + 58 * scaleY);
    ctx.fillStyle = '#111111';
    for (let r = 0; r < 6; r++) {
      ctx.fillRect(gateX + (r % 2 === 0 ? 0 : 6 * scaleX), pathTopY + r * (pathHeight / 6), 6 * scaleX, pathHeight / 6);
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.max(10, Math.floor(11 * scaleX))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`GOAL GATE -> LVL ${bp.levelNumber + 1}`, gateX + 6 * scaleX, pathTopY - 58 * scaleY);
  }

  // Active Lane Marker
  const activeLaneY = pathTopY + (laneNumber - 0.5) * laneHeight;
  ctx.fillStyle = bp.accentColor;
  ctx.beginPath();
  ctx.arc(82 * scaleX, activeLaneY, 6 * scaleX, 0, Math.PI * 2);
  ctx.fill();

  // Arc-Distance Progress Strip (zero raw X/Y leakage)
  const barX = 20 * scaleX;
  const barY = 350 * scaleY;
  const barW = 960 * scaleX;
  const barH = 6 * scaleY;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = bp.accentColor;
  ctx.fillRect(barX, barY, barW * progressRatio, barH);

  // Course Telemetry Banner
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `${Math.max(10, Math.floor(11 * scaleX))}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(
    `WORLD 1 LEVEL ${bp.levelNumber}: ${bp.name.toUpperCase()} | ${Math.round(s)} / ${totalLen} FT (${Math.round(progressRatio * 100)}%) | ${pose.direction.toUpperCase()} (${Math.round(pose.bearingDeg)}°) | LANE ${laneNumber}/3`,
    20 * scaleX,
    384 * scaleY
  );
}

function drawWorld1ExploratoryArena(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number,
  bp: World1ArenaBlueprint
): void {
  const scaleX = width / 1000;
  const scaleY = height / 400;
  const horizonY = 165 * scaleY;

  // Sky or Indoor Atrium Ceiling calibrated to ambienceTheme
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  if (!bp.isOutdoor || bp.ambienceTheme === 'glass_chimes') {
    skyGrad.addColorStop(0, '#263238');
    skyGrad.addColorStop(1, '#546E7A');
  } else if (bp.ambienceTheme === 'grand_finale' || bp.ambienceTheme === 'mirror_courtyard') {
    skyGrad.addColorStop(0, '#311B92');
    skyGrad.addColorStop(1, '#7E57C2');
  } else {
    skyGrad.addColorStop(0, '#4FC3F7');
    skyGrad.addColorStop(1, '#E0F7FA');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonY);

  // Ground / Arena Surface
  ctx.fillStyle = bp.primaryColor;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Perspective surface grid lines (tile / stone / meadow furrows)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  const rotOffset = (((state.rotation ?? 0) % 360) / 360) * 120 * scaleX;
  for (let i = -2; i <= 10; i++) {
    const topX = width * 0.5 + (i - 4) * 55 * scaleX - rotOffset * 0.3;
    const botX = width * 0.5 + (i - 4) * 165 * scaleX - rotOffset;
    ctx.beginPath();
    ctx.moveTo(topX, horizonY);
    ctx.lineTo(botX, height);
    ctx.stroke();
  }
  for (let r = 1; r <= 6; r++) {
    const y = horizonY + ((height - horizonY) * (r * r)) / 36;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Theme Landmarks (Bushes, Fountains, Chime Pillars, or Finale Colonnade)
  const sway = Math.sin(time * 0.0022) * 4 * scaleX;
  if (
    bp.ambienceTheme === 'botanical_garden' ||
    bp.ambienceTheme === 'meadow_breeze' ||
    bp.ambienceTheme === 'cypress_wind' ||
    bp.ambienceTheme === 'conservatory'
  ) {
    for (let i = 0; i < 8; i++) {
      const bx = (70 + i * 122) * scaleX;
      ctx.fillStyle = '#1B5E20';
      ctx.beginPath();
      ctx.ellipse(bx + sway * 0.6, horizonY + 8 * scaleY, 28 * scaleX, 18 * scaleY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bp.accentColor;
      ctx.beginPath();
      ctx.arc(bx + sway, horizonY - 2 * scaleY, 4 * scaleX, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (bp.ambienceTheme === 'water_plaza' || bp.ambienceTheme === 'fountain_plaza') {
    const ripple = 1 + Math.sin(time * 0.004) * 0.12;
    ctx.strokeStyle = bp.accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(width * 0.5, horizonY + 70 * scaleY, 72 * scaleX * ripple, 18 * scaleY * ripple, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Wind Courtyard / Glass Chimes / Mirror Courtyard / Grand Finale Pillars
    for (let i = 0; i < 6; i++) {
      const px = (90 + i * 165) * scaleX;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(px, horizonY - 62 * scaleY, 14 * scaleX, 64 * scaleY);
      ctx.fillStyle = bp.accentColor;
      ctx.fillRect(px - 3 * scaleX, horizonY - 68 * scaleY, 20 * scaleX, 7 * scaleY);
    }
  }

  // North Portal Gate (Prominent Guiding Beacon at x = width / 2, y = height)
  const distToNorth = Math.max(0, bp.height - state.gridY);
  const proximity = 1 - Math.min(1, distToNorth / Math.max(1, bp.height));
  const gateW = (90 + proximity * 120) * scaleX;
  const gateH = (58 + proximity * 55) * scaleY;
  const gateCenterX = width * 0.5 - ((state.gridX - bp.width / 2) / Math.max(1, bp.width)) * 260 * scaleX;

  ctx.save();
  ctx.strokeStyle = bp.accentColor;
  ctx.lineWidth = 5;
  ctx.strokeRect(gateCenterX - gateW / 2, horizonY - gateH + 12 * scaleY, gateW, gateH);
  const pulse = 0.28 + Math.sin(time * 0.004) * 0.12;
  ctx.fillStyle = `rgba(255, 215, 0, ${pulse.toFixed(2)})`;
  ctx.fillRect(gateCenterX - gateW / 2 + 3, horizonY - gateH + 15 * scaleY, gateW - 6, gateH - 6);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold ${Math.max(10, Math.floor(11 * scaleX))}px sans-serif`;
  ctx.textAlign = 'center';
  const gateLabel =
    bp.levelNumber < 20
      ? `NORTH PORTAL GATE -> LEVEL ${bp.levelNumber + 1}`
      : `GRAND FINALE GATE -> SELECTOR HOUSE`;
  ctx.fillText(gateLabel, gateCenterX, horizonY - gateH + 4 * scaleY);
  ctx.restore();

  // Exploratory Arena Info Strip
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(0, height - 34 * scaleY, width, 34 * scaleY);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `${Math.max(10, Math.floor(11 * scaleX))}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(
    `WORLD 1 LEVEL ${bp.levelNumber}: ${bp.name.toUpperCase()} | EXPLORATORY (${bp.width}×${bp.height} FT) | NORTH PORTAL GATE: ${Math.round(distToNorth)} FT AHEAD | FACING ${state.direction.toUpperCase()}`,
    20 * scaleX,
    height - 13 * scaleY
  );
}

export function drawWorld1Arena(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const bp = getWorld1BlueprintByArea(state.area);
  if (!bp) return;

  if (bp.arenaStyle === 'path-based') {
    drawWorld1PathArena(ctx, width, height, state, time, bp);
  } else {
    drawWorld1ExploratoryArena(ctx, width, height, state, time, bp);
  }
}
