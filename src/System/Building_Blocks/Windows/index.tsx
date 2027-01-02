/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Windows/index.tsx
 *
 * Canonical Architectural Windows Building Block.
 * Consolidates framed wall/transom windows and CST-scheduled exterior window views
 * (relocated cleanly from 1st_Floor/Foyer/Windows/WindowRenderer.tsx) with true
 * procedural architectural drawing and zero raw emoji placeholders.
 */
import React from 'react';
import { GeneralWindows } from './General';
import { WindowsAnimations } from './Animations';
import { Windows2D } from './2-D';
import { Windows3D } from './3-D';
import { WindowsPolygons } from './Polygons';
import { WindowsPixelations } from './Pixelations';
import { WindowsGeometry } from './Geometry';
import { WindowsColorPalette } from './Color_Palette';
import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  BuildingBlockWindowAI,
  ScheduledWindowEvent,
  WindowGlassPalette,
} from '@/src/System/AI/In-Game/Category/Building_Blocks/Windows';
import { LightingCondition } from '@/src/System/AI/In-Game/Category/Building_Blocks/Tiles';

export { BuildingBlockWindowAI };
export type { ScheduledWindowEvent, WindowGlassPalette };

/**
 * Renders a framed architectural transom or wall window with mullions and glass sheen.
 */
export function drawFramedArchitecturalWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lighting: LightingCondition,
  frameLineWidth: number = 2
): void {
  const palette = BuildingBlockWindowAI.resolveGlassPalette(lighting);
  ctx.save();
  ctx.fillStyle = palette.paneFill;
  ctx.fillRect(x, y, w, h);

  // Diagonal glass reflection highlight
  ctx.strokeStyle = palette.reflectionStroke;
  ctx.lineWidth = Math.max(1, frameLineWidth * 0.75);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.14, y + h * 0.85);
  ctx.lineTo(x + w * 0.42, y + h * 0.15);
  ctx.stroke();

  // Mullion crossbars
  ctx.strokeStyle = palette.mullionStroke;
  ctx.lineWidth = Math.max(1, frameLineWidth * 0.65);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();

  // Outer trim frame
  ctx.strokeStyle = palette.frameStroke;
  ctx.lineWidth = Math.max(1.5, frameLineWidth);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawProceduralWindowEventFigure(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  event: ScheduledWindowEvent
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Distinct procedural silhouette per scheduled neighborhood event
  if (event.kind === 'white_rabbit_tea') {
    // Tea table + rabbit silhouette with tall ears
    ctx.fillStyle = event.accentColor;
    ctx.fillRect(-14, 2, 12, 8);
    ctx.fillStyle = event.primaryColor;
    ctx.beginPath();
    ctx.ellipse(5, 4, 6, 7, 0, 0, Math.PI * 2);
    ctx.arc(5, -6, 4.5, 0, Math.PI * 2);
    ctx.ellipse(3, -14, 1.8, 5, -0.1, 0, Math.PI * 2);
    ctx.ellipse(7, -14, 1.8, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (event.kind === 'yellow_upright_poodle_books') {
    // Upright yellow poodle holding stack of books
    ctx.fillStyle = event.primaryColor;
    ctx.beginPath();
    ctx.ellipse(0, 3, 5.5, 8, 0, 0, Math.PI * 2);
    ctx.arc(0, -8, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = event.accentColor;
    ctx.fillRect(4, -3, 9, 6);
  } else if (event.kind === 'rastafarian_girl_on_fox') {
    // Fox silhouette + rider with Rasta crown accent
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.ellipse(0, 6, 11, 5, 0, 0, Math.PI * 2);
    ctx.arc(10, 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = event.primaryColor;
    ctx.fillRect(-3, -6, 6, 9);
    ctx.fillStyle = event.accentColor;
    ctx.beginPath();
    ctx.arc(0, -9, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Fox or opossum helper with eco bin / broom accent
    ctx.fillStyle = event.primaryColor;
    ctx.beginPath();
    ctx.ellipse(-2, 5, 8, 5, 0, 0, Math.PI * 2);
    ctx.arc(-8, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = event.accentColor;
    ctx.fillRect(6, -2, 8, 11);
  }
  ctx.restore();
}

/**
 * Canonical exterior window views renderer (West & East manor windows with CST scheduled events).
 * Renders framed architectural windows with distant 3-story neighbor house & procedural silhouettes.
 */
export function drawWindowViews(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  _time: number,
  cstDate: Date
): void {
  if (state.area !== 'Foyer') return;
  if (state.direction !== 'West' && state.direction !== 'East') return;

  const lighting: LightingCondition =
    state.lightingMode === 'Night' ? 'Night' : state.lightingMode === 'Evening' ? 'Evening' : 'Day';
  const events = BuildingBlockWindowAI.resolveScheduledWindowEvents(state.direction, cstDate);

  const isWest = state.direction === 'West';
  const winW = Math.round(Math.min(180, width * 0.16));
  const winH = Math.round(Math.min(160, height * 0.24));
  const winX = isWest ? Math.round(width * 0.08) : Math.round(width * 0.92 - winW);
  const winY = Math.round(height * 0.16);

  ctx.save();
  // Clip exterior scenery cleanly inside the window pane
  ctx.beginPath();
  ctx.rect(winX, winY, winW, winH);
  ctx.clip();

  // Exterior sky backdrop
  ctx.fillStyle = lighting === 'Night' ? '#0b1324' : lighting === 'Evening' ? '#4a5568' : '#7dd3fc';
  ctx.fillRect(winX, winY, winW, winH * 0.68);
  ctx.fillStyle = lighting === 'Night' ? '#14261a' : '#2f7a3e';
  ctx.fillRect(winX, winY + winH * 0.68, winW, winH * 0.32);

  // Distant 3-floor neighbor house seen through West windows
  if (isWest) {
    const houseW = winW * 0.44;
    const houseH = winH * 0.54;
    const houseX = winX + winW * 0.08;
    const houseY = winY + winH * 0.68 - houseH;
    ctx.fillStyle = lighting === 'Night' ? '#4b2d18' : '#8b4513';
    ctx.fillRect(houseX, houseY, houseW, houseH);
    // 3 floors of illuminated mini windows
    ctx.fillStyle = lighting === 'Night' ? '#fde047' : '#bae6fd';
    for (let floor = 0; floor < 3; floor++) {
      const fy = houseY + 8 + floor * (houseH / 3.2);
      ctx.fillRect(houseX + 8, fy, houseW * 0.28, houseH * 0.16);
      ctx.fillRect(houseX + houseW * 0.58, fy, houseW * 0.28, houseH * 0.16);
    }
  }

  // Procedural scheduled neighborhood figures
  const figureScale = Math.max(0.75, Math.min(1.25, winW / 140));
  for (const ev of events) {
    drawProceduralWindowEventFigure(
      ctx,
      winX + ev.relativeX * winW,
      winY + ev.relativeY * winH,
      figureScale,
      ev
    );
  }
  ctx.restore();

  // Architectural glass reflection & mullion frame over the window bay
  drawFramedArchitecturalWindow(ctx, winX, winY, winW, winH, lighting, 3);
}

export const Windows: React.FC<any> = (props) => {
  return (
    <GeneralWindows {...props}>
      <WindowsAnimations {...props} />
      <Windows2D {...props} />
      <Windows3D {...props} />
      <WindowsPolygons {...props} />
      <WindowsPixelations {...props} />
      <WindowsGeometry {...props} />
      <WindowsColorPalette {...props} />
    </GeneralWindows>
  );
};
