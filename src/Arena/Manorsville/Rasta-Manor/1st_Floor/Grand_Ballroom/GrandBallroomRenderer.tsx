/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState, AREA_DIMENSIONS } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  createSeededPRNG,
  getCachedLocalLinearGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

const BALLROOM_PRNG = createSeededPRNG(0x42414c4c);
const BALLROOM_BUILDINGS = Array.from({ length: 10 }, (_, i) => {
  const bWidth = 100 + BALLROOM_PRNG() * 100;
  const bHeight = 150 + BALLROOM_PRNG() * 200;
  const bX = i * 200;
  const windows: Array<{ dx: number; dy: number }> = [];
  for (let dx = 10; dx < bWidth - 10; dx += 20) {
    for (let dy = 10; dy < bHeight - 10; dy += 30) {
      if (BALLROOM_PRNG() > 0.3) {
        windows.push({ dx, dy });
      }
    }
  }
  return { bX, bWidth, bHeight, windows };
});

/**
 * GRAND BALLROOM RENDERER
 * A reggae-themed ballroom with a city-at-night backdrop.
 */
export function drawGrandBallroom(ctx: CanvasRenderingContext2D, width: number, height: number, state: GameState, time: number) {
  const horizon = height / 2;
  const currentDims = AREA_DIMENSIONS.GrandBallroom;

  ctx.save();

  // Floor (Dark green tiled)
  const tileSize = 50;
  ctx.fillStyle = '#004d00'; // Dark Green
  ctx.fillRect(0, horizon, width, height - horizon);
  
  ctx.strokeStyle = '#003300';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < width; x += tileSize) {
    ctx.moveTo(x, horizon);
    ctx.lineTo(x, height);
  }
  for (let y = horizon; y < height; y += tileSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Walls (City at Night)
  // Sky (Indigo — cached linear gradient)
  ctx.fillStyle = getCachedLocalLinearGradient(
    ctx,
    `ballroom_sky|${Math.round(horizon)}`,
    0,
    0,
    0,
    horizon,
    [
      [0, '#000033'],
      [1, '#000066'],
    ]
  );
  ctx.fillRect(0, 0, width, horizon);

  // Horizon (Dark Green)
  ctx.fillStyle = '#002200';
  ctx.fillRect(0, horizon - 10, width, 10);

  // City Buildings (Black with Green Windows — precomputed deterministically, zero Math.random flicker)
  ctx.fillStyle = '#000000';
  for (let i = 0; i < BALLROOM_BUILDINGS.length; i++) {
    const b = BALLROOM_BUILDINGS[i];
    ctx.fillRect(b.bX, horizon - b.bHeight, b.bWidth, b.bHeight);
  }
  ctx.fillStyle = '#00ff00';
  for (let i = 0; i < BALLROOM_BUILDINGS.length; i++) {
    const b = BALLROOM_BUILDINGS[i];
    const baseY = horizon - b.bHeight;
    for (let j = 0; j < b.windows.length; j++) {
      const w = b.windows[j];
      ctx.fillRect(b.bX + w.dx, baseY + w.dy, 10, 15);
    }
  }

  // Perimeter Walkway (90 feet wide)
  const walkwayWidth = (90 / currentDims.width) * width;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  // West
  ctx.fillRect(0, horizon, walkwayWidth, height - horizon);
  // East
  ctx.fillRect(width - walkwayWidth, horizon, walkwayWidth, height - horizon);
  // North
  ctx.fillRect(0, horizon, width, (90 / currentDims.height) * (height - horizon));
  // South
  ctx.fillRect(0, height - (90 / currentDims.height) * (height - horizon), width, (90 / currentDims.height) * (height - horizon));

  // Glass Barrier with Rainbow Designs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  const barrierY = horizon + 50;
  ctx.beginPath();
  ctx.moveTo(walkwayWidth, barrierY);
  ctx.lineTo(width - walkwayWidth, barrierY);
  ctx.stroke();

  // Rainbow accents on barrier
  const colors = ['#ff0000', '#ffa500', '#ffff00', '#008000', '#0000ff', '#4b0082', '#ee82ee'];
  for (let x = walkwayWidth; x < width - walkwayWidth; x += 100) {
    colors.forEach((color, idx) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(x + 50, barrierY, 10 + idx * 5, Math.PI, 0);
      ctx.stroke();
    });
  }

  // Brass Top
  ctx.strokeStyle = '#d4af37'; // Gold/Brass
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(walkwayWidth, barrierY - 5);
  ctx.lineTo(width - walkwayWidth, barrierY - 5);
  ctx.stroke();

  ctx.restore();
}
