/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Switch_Degradation/DegradedPixelRenderer.ts
 *
 * Pure Pixelated 2-D Only Canvas Renderer (384x216 low-res pixel buffer scaled full-screen)
 * for Nintendo Switch Unauthorized DRM Controlled Degradation Mode.
 * - Visual HUD rendered directly inside canvas (replaces dedicated HUD bar).
 * - Bottom-Right Watermark rendered directly inside canvas (Switch DRM ONLY).
 * - Shrunk 100 ft x 100 ft Rasta-Manor Foyer (plain rental-apartment flooring, Christian decor,
 *   no sky foyer/walkway, intentionally shrunk standard-sized Abigay/Anninne-Amelia/Dymond/Abigail
 *   playing normally, gray North sliding doors with horizontal bottom lines & square top windows).
 * - Path-based arenas with obstacles (Levels 1-26 for Josh/Simone riding Olga-Olivia/Chloe;
 *   Levels 1-13 for Joseph/Susan in carriage locked to Rider View, no POV).
 * - Exploratory Arenas with Game Boy / Pokemon-era centered scrolling camera (Up=Up, Down=Down,
 *   Left=Left, Right=Right).
 * - Level 1 tall 6 ft 12 in rainbow-winged fairy carrying the Anti-DRM sign.
 */

import {
  getDegradedCharacterSpec,
  type DegradedGenericSynthPreset,
  type DegradedPoodleName,
  type DegradedRiderName,
} from '../General';

export type DegradedZoneId =
  | 'RASTA_MANOR_FOYER'
  | 'PATH_ARENA'
  | 'EXPLORATORY_ARENA';

export type CardinalFacing = 'North' | 'South' | 'East' | 'West';

export interface ArenaObstacle {
  xFeet: number;
  lane: 0 | 1 | 2; // 0 = top lane, 1 = middle lane, 2 = bottom lane
  kind: 'CRATE' | 'ROCK' | 'BARREL';
}

export interface DegradedRenderState {
  zone: DegradedZoneId;
  level: number; // 1..26 for Josh/Simone, 1..13 for Joseph/Susan
  maxLevel: number;
  xFeet: number; // 0..100
  yFeet: number; // 0..100
  lane: 0 | 1 | 2; // Path arena lane
  facing: CardinalFacing;
  rider: DegradedRiderName;
  poodle: DegradedPoodleName;
  synthPreset: DegradedGenericSynthPreset;
  stepPhase: number;
  hopOffsetPx: number;
  doorOpenProgress: number; // 0..1 for gray North sliding doors
  obstacles: ArenaObstacle[];
  statusLine: string;
  watermarkImage: HTMLImageElement | null;
  watermarkFingerprintTag?: string;
}

/** Deterministic path-based arena obstacles per level so players must steer around them. */
export function getArenaObstaclesForLevel(level: number): ArenaObstacle[] {
  const kinds: ArenaObstacle['kind'][] = ['CRATE', 'ROCK', 'BARREL'];
  const count = Math.min(4, 2 + (level % 3));
  const list: ArenaObstacle[] = [];
  for (let i = 0; i < count; i++) {
    const xFeet = Math.min(86, 26 + i * 19 + ((level * 3) % 7));
    const lane = ((level + i * 2) % 3) as 0 | 1 | 2;
    list.push({
      xFeet,
      lane,
      kind: kinds[(level + i) % kinds.length],
    });
  }
  return list;
}

const CHRISTIAN_ATTIRE_PALETTES: Record<
  DegradedRiderName,
  { top: string; accent: string; hair: string; skin: string; hat?: string }
> = {
  Josh: { top: '#f8fafc', accent: '#1e3a8a', hair: '#3b2416', skin: '#e0ac69' },
  Simone: { top: '#1e3a8a', accent: '#f8fafc', hair: '#1c1917', skin: '#8d5524' },
  Joseph: { top: '#334155', accent: '#eab308', hair: '#451a03', skin: '#f1c27d' },
  Susan: { top: '#e9d5ff', accent: '#facc15', hair: '#78350f', skin: '#ffdbac', hat: '#fef08a' },
};

/**
 * Draws the 6 ft 12 in (7 ft) tall fairy girl on Level 1:
 * - Large rainbow-colored butterfly wings
 * - "Babylon-Free" onesie with purple and yellow horizontal stripes
 * - Flat white shoes
 * - Gold tiara with red and green gems embedded
 * - Pair of pink earrings
 * - Carrying a large wooden sign reading "PLAYING THIS GAME?"
 */
function drawLevel1TallFairyWithSign(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  groundY: number,
  stepPhase: number
) {
  const wingFlap = Math.round(Math.sin(stepPhase * 0.4) * 2);

  // 1. Large Rainbow Butterfly Wings
  const rainbowBands = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
  const torsoTopY = groundY - 58;
  rainbowBands.forEach((color, idx) => {
    const bandY = torsoTopY - 8 + idx * 5;
    const upperWidth = 22 - Math.abs(idx - 2) * 2 + wingFlap;
    const lowerWidth = 17 - Math.abs(idx - 3) * 2 + wingFlap;
    ctx.fillStyle = color;
    ctx.fillRect(baseX - 6 - upperWidth, bandY, upperWidth, 5);
    ctx.fillRect(baseX - 5 - lowerWidth, bandY + 12, lowerWidth, 4);
    ctx.fillRect(baseX + 6, bandY, upperWidth, 5);
    ctx.fillRect(baseX + 5, bandY + 12, lowerWidth, 4);
  });

  // 2. Flat White Shoes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(baseX - 7, groundY - 4, 6, 4);
  ctx.fillRect(baseX + 1, groundY - 4, 6, 4);
  ctx.fillStyle = '#d4d4d8';
  ctx.fillRect(baseX - 7, groundY - 1, 6, 1);
  ctx.fillRect(baseX + 1, groundY - 1, 6, 1);

  // 3. "Babylon-Free" Onesie with Purple & Yellow Horizontal Stripes
  const onesieTopY = groundY - 58;
  const onesieBottomY = groundY - 4;
  for (let y = onesieTopY; y < onesieBottomY; y += 3) {
    const stripeIdx = Math.floor((y - onesieTopY) / 3);
    ctx.fillStyle = stripeIdx % 2 === 0 ? '#7e22ce' : '#facc15';
    if (y < groundY - 28) {
      ctx.fillRect(baseX - 7, y, 14, 3);
    } else {
      ctx.fillRect(baseX - 6, y, 5, 3);
      ctx.fillRect(baseX + 1, y, 5, 3);
    }
  }

  // Chest "BABYLON-FREE" strip
  ctx.fillStyle = '#111827';
  ctx.fillRect(baseX - 6, onesieTopY + 8, 12, 7);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(baseX - 5, onesieTopY + 10, 10, 1);
  ctx.fillRect(baseX - 4, onesieTopY + 12, 8, 1);

  // Arms
  ctx.fillStyle = '#7e22ce';
  ctx.fillRect(baseX + 7, onesieTopY + 6, 9, 4);
  ctx.fillRect(baseX - 11, onesieTopY + 6, 4, 14);
  ctx.fillStyle = '#c68642';
  ctx.fillRect(baseX + 15, onesieTopY + 6, 3, 4);

  // Head & Hair
  const headY = onesieTopY - 14;
  ctx.fillStyle = '#c68642';
  ctx.fillRect(baseX - 2, onesieTopY - 3, 4, 3);
  ctx.fillRect(baseX - 6, headY, 12, 11);
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(baseX - 7, headY - 1, 14, 4);
  ctx.fillRect(baseX - 7, headY + 2, 2, 10);
  ctx.fillRect(baseX + 5, headY + 2, 2, 10);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(baseX - 3, headY + 4, 2, 2);
  ctx.fillRect(baseX + 1, headY + 4, 2, 2);

  // Pair of Pink Earrings
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(baseX - 8, headY + 6, 2, 3);
  ctx.fillRect(baseX + 6, headY + 6, 2, 3);

  // Gold Tiara with Red & Green Gems Embedded
  ctx.fillStyle = '#eab308';
  ctx.fillRect(baseX - 6, headY - 4, 12, 3);
  ctx.fillRect(baseX - 4, headY - 6, 2, 2);
  ctx.fillRect(baseX - 1, headY - 7, 2, 3);
  ctx.fillRect(baseX + 2, headY - 6, 2, 2);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(baseX - 4, headY - 4, 2, 2);
  ctx.fillRect(baseX + 2, headY - 4, 2, 2);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(baseX - 1, headY - 5, 2, 2);

  // Large Sign
  const poleX = baseX + 17;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(poleX, onesieTopY - 26, 3, 42);
  const signX = poleX - 22;
  const signY = onesieTopY - 44;
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(signX, signY, 64, 24);
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2;
  ctx.strokeRect(signX, signY, 64, 24);
  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 6px monospace';
  ctx.fillText('PLAYING THIS', signX + 6, signY + 8);
  ctx.fillText('GAME? (DRM!)', signX + 6, signY + 15);
  ctx.fillStyle = '#7e22ce';
  ctx.fillText('BABYLON-FREE', signX + 6, signY + 21);
}

/** Draws a tiny golden cross emblem on Christian-themed Babylonian attire or foyer decor. */
function drawPixelCross(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string = '#facc15') {
  ctx.fillStyle = color;
  ctx.fillRect(cx, cy - 2, 1, 6);
  ctx.fillRect(cx - 2, cy, 5, 1);
}

/** Draws Olga-Olivia or Chloe harnessed to a 2-D carriage (Joseph/Susan, Rider View locked) OR ridden directly (Josh/Simone). */
function drawPlayerMountOrCarriage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rider: DegradedRiderName,
  poodle: DegradedPoodleName,
  stepPhase: number,
  hopOffsetPx: number
) {
  const spec = getDegradedCharacterSpec(rider);
  const palette = CHRISTIAN_ATTIRE_PALETTES[rider];
  const isOlga = poodle === 'Olga-Olivia';
  const furMain = isOlga ? '#e5e7eb' : '#eab308';
  const furAccent = isOlga ? '#9ca3af' : '#ca8a04';
  const pawShift = stepPhase % 2 === 0 ? 0 : 2;
  const drawY = y - hopOffsetPx;

  if (spec.role === 'CARRIAGE_PASSENGER') {
    // --- Wooden Carriage with Christian-attired rider (Joseph / Susan) seated inside ---
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x, drawY - 26, 40, 20);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x + 2, drawY - 24, 36, 16);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(x + 9, drawY - 22, 22, 11);

    // Seated rider inside carriage (locked Rider View)
    ctx.fillStyle = palette.top;
    ctx.fillRect(x + 15, drawY - 16, 10, 5);
    drawPixelCross(ctx, x + 20, drawY - 14, palette.accent);
    ctx.fillStyle = palette.skin;
    ctx.fillRect(x + 17, drawY - 21, 6, 5);
    ctx.fillStyle = palette.hat ?? palette.hair;
    ctx.fillRect(x + 16, drawY - 23, 8, 3);

    // Carriage roof & wheels
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x - 2, drawY - 29, 44, 4);
    for (const wx of [x + 8, x + 32]) {
      ctx.fillStyle = '#292524';
      ctx.fillRect(wx - 5, drawY - 8, 10, 8);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(wx - 3, drawY - 6, 6, 4);
    }

    // Harness to intentionally shrunken Olga-Olivia or Chloe
    ctx.fillStyle = '#57534e';
    ctx.fillRect(x + 40, drawY - 13, 14, 2);

    const px = x + 52;
    ctx.fillStyle = furAccent;
    ctx.fillRect(px + 2 + pawShift, drawY - 6, 2, 6);
    ctx.fillRect(px + 14 - pawShift, drawY - 6, 2, 6);
    ctx.fillStyle = furMain;
    ctx.fillRect(px, drawY - 15, 20, 9);
    ctx.fillRect(px + 16, drawY - 21, 8, 8);
    ctx.fillStyle = isOlga ? '#52525b' : '#f472b6';
    ctx.fillRect(px + 15, drawY - 15, 3, 5);
  } else {
    // --- Josh or Simone riding directly on Olga-Olivia or Chloe ---
    const px = x + 10;
    // Poodle legs & body
    ctx.fillStyle = furAccent;
    ctx.fillRect(px + 2 + pawShift, drawY - 8, 3, 8);
    ctx.fillRect(px + 8 - pawShift, drawY - 8, 3, 8);
    ctx.fillRect(px + 16 + pawShift, drawY - 8, 3, 8);
    ctx.fillRect(px + 21 - pawShift, drawY - 8, 3, 8);
    ctx.fillStyle = furMain;
    ctx.fillRect(px, drawY - 19, 26, 12);
    ctx.fillRect(px - 4, drawY - 22, 5, 5);
    ctx.fillRect(px + 20, drawY - 27, 10, 10);
    ctx.fillRect(px + 29, drawY - 23, 5, 4);
    ctx.fillStyle = isOlga ? '#52525b' : '#f472b6';
    ctx.fillRect(px + 19, drawY - 19, 4, 7);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(px + 26, drawY - 24, 2, 2);

    // Rider seated atop poodle in Christian attire
    ctx.fillStyle = palette.top;
    ctx.fillRect(px + 7, drawY - 30, 10, 12);
    drawPixelCross(ctx, px + 12, drawY - 26, palette.accent);
    ctx.fillStyle = palette.skin;
    ctx.fillRect(px + 9, drawY - 37, 6, 7);
    ctx.fillStyle = palette.hair;
    ctx.fillRect(px + 8, drawY - 38, 8, 3);
  }
}

/**
 * Visual HUD rendered directly inside the top strip of the 2-D canvas
 * (replaces the dedicated HTML HUD bar in Switch DRM mode).
 */
function drawCanvasVisualHud(ctx: CanvasRenderingContext2D, W: number, state: DegradedRenderState) {
  const spec = getDegradedCharacterSpec(state.rider);
  ctx.fillStyle = 'rgba(9, 9, 11, 0.88)';
  ctx.fillRect(0, 0, W, 24);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 23, W, 1);

  ctx.font = 'bold 6px monospace';
  ctx.fillStyle = '#fde047';
  const modeLabel =
    state.zone === 'RASTA_MANOR_FOYER'
      ? 'RASTA-MANOR FOYER (100x100FT)'
      : state.zone === 'PATH_ARENA'
      ? `PATH ARENA L${state.level}/${state.maxLevel}`
      : 'EXPLORATORY ARENA (GB 4-WAY)';
  ctx.fillText(modeLabel, 6, 9);

  ctx.fillStyle = '#e4e4e7';
  const roleLabel =
    spec.role === 'CARRIAGE_PASSENGER' ? 'CARRIAGE (RIDER VIEW)' : 'POODLE RIDER';
  ctx.fillText(
    `${state.rider} [${roleLabel}] | ${state.poodle === 'Olga-Olivia' ? 'Olga-Olivia' : 'Chloe'}`,
    6,
    18
  );

  ctx.fillStyle = '#a1a1aa';
  ctx.fillText(`SYNTH:${state.synthPreset.replace('GENERIC_', '')}`, W - 118, 9);
  ctx.fillText(`X:${Math.round(state.xFeet)} Y:${Math.round(state.yFeet)} | A:JMP B:BRK`, W - 118, 18);
}

/**
 * Bottom-Right DRM Watermark rendered directly onto the Switch DRM canvas,
 * stamped with the unique counterfeit cartridge Trace Fingerprint tag so
 * bad media is immediately identifiable for consumers and investigators.
 * NEVER drawn in DRM-Free games.
 */
function drawBottomRightDrmWatermark(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  watermarkImage: HTMLImageElement | null,
  watermarkFingerprintTag: string = 'WM:DRM-CART-NX-GAMECARD'
) {
  const size = 32;
  const pad = 4;
  const wx = W - size - pad;
  const wy = H - size - 12;

  ctx.save();
  ctx.globalAlpha = 0.86;
  if (watermarkImage && watermarkImage.complete && watermarkImage.naturalWidth > 0) {
    ctx.drawImage(watermarkImage, wx, wy, size, size);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fillRect(wx - 24, wy + 12, 56, 16);
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 5px monospace';
    ctx.fillText('FDF DRM CART', wx - 21, wy + 22);
  }

  // Unique counterfeit trace fingerprint stamp directly below watermark emblem
  const stampText = watermarkFingerprintTag.slice(0, 28);
  const stampW = Math.min(126, Math.max(66, stampText.length * 3.4 + 6));
  const sx = W - stampW - pad;
  const sy = H - 10;
  ctx.fillStyle = 'rgba(9, 9, 11, 0.88)';
  ctx.fillRect(sx, sy, stampW, 8);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 4.5px monospace';
  ctx.fillText(stampText, sx + 3, sy + 6);
  ctx.restore();
}

/**
 * Renders the shrunk 100 ft x 100 ft Rasta-Manor Foyer:
 * - Plain rental-apartment flooring (no checkered floor)
 * - Hardcoded Christian foyer theme (wall crosses & plain plaster)
 * - No sky foyer / no perimeter walkway
 * - Intentionally shrunk standard-sized Abigay, Anninne-Amelia, Dymond, and Abigail playing normally
 * - Gray North sliding doors with horizontal lines at bottom and square windows at top
 */
function renderShrunkRastaManorFoyer(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: DegradedRenderState
) {
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 24, W, H - 24);

  const roomW = 240;
  const roomH = 166;
  const rx = Math.floor((W - roomW) / 2);
  const ry = 32;

  // Plain rental-apartment beige vinyl/linoleum plank flooring (NO checkered floor)
  ctx.fillStyle = '#d6c7b2';
  ctx.fillRect(rx, ry, roomW, roomH);
  ctx.fillStyle = '#c4b39c';
  for (let py = ry + 8; py < ry + roomH; py += 8) {
    ctx.fillRect(rx, py, roomW, 1);
  }
  for (let px = rx + 24; px < rx + roomW; px += 24) {
    ctx.fillRect(px, ry, 1, roomH);
  }

  // Plain dull apartment walls
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(rx - 6, ry - 6, roomW + 12, 16); // North wall
  ctx.fillRect(rx - 6, ry, 6, roomH + 6); // West wall
  ctx.fillRect(rx + roomW, ry, 6, roomH + 6); // East wall
  ctx.fillRect(rx - 6, ry + roomH, roomW + 12, 6); // South wall

  // Hardcoded Christian Foyer Theme (wall crosses on North wall flanking doors)
  drawPixelCross(ctx, rx + 36, ry + 1, '#facc15');
  drawPixelCross(ctx, rx + roomW - 36, ry + 1, '#facc15');

  // Gray North Sliding Doors (horizontal lines at bottom, square windows at top)
  const doorTotalW = 54;
  const doorCenterX = rx + Math.floor(roomW / 2);
  const slideOffset = Math.round(state.doorOpenProgress * 22);
  const doorTopY = ry - 6;
  const doorH = 16;

  // Dark doorway opening leading straight to Level 1
  ctx.fillStyle = '#09090b';
  ctx.fillRect(doorCenterX - 27, doorTopY, doorTotalW, doorH);
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 5px monospace';
  ctx.fillText('LEVEL 1', doorCenterX - 13, doorTopY + 10);

  // Left & Right Gray Steel Door Leaves
  const drawDoorLeaf = (lx: number) => {
    ctx.fillStyle = '#6b7280'; // Gray door leaf
    ctx.fillRect(lx, doorTopY, 27, doorH);
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    ctx.strokeRect(lx, doorTopY, 27, doorH);
    // Square windows at the top
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(lx + 4, doorTopY + 2, 7, 5);
    ctx.fillRect(lx + 15, doorTopY + 2, 7, 5);
    // Horizontal lines at the bottom
    ctx.fillStyle = '#374151';
    ctx.fillRect(lx + 2, doorTopY + 10, 23, 1);
    ctx.fillRect(lx + 2, doorTopY + 12, 23, 1);
    ctx.fillRect(lx + 2, doorTopY + 14, 23, 1);
  };
  drawDoorLeaf(doorCenterX - 27 - slideOffset);
  drawDoorLeaf(doorCenterX + slideOffset);

  // Intentionally shrunk real-world standard-sized Abigay, Anninne-Amelia, Dymond, and Abigail playing normally
  const bounce = state.stepPhase % 2 === 0 ? 0 : -2;
  const shrunkCompanions = [
    { name: 'Abigay', x: rx + 36, y: ry + 48 + bounce, coat: '#ffffff' },
    { name: 'Anninne', x: rx + 190, y: ry + 52 - bounce, coat: '#f5d0a9' },
    { name: 'Dymond', x: rx + 42, y: ry + 130 - bounce, coat: '#f8fafc' },
    { name: 'Abigail', x: rx + 186, y: ry + 128 + bounce, coat: '#fde68a' },
  ];
  for (const p of shrunkCompanions) {
    // Tiny real-world standard poodle sprite (non-rideable)
    ctx.fillStyle = p.coat;
    ctx.fillRect(p.x, p.y - 4, 8, 4);
    ctx.fillRect(p.x + 6, p.y - 7, 4, 4);
    ctx.fillStyle = '#78716c';
    ctx.fillRect(p.x + 1, p.y, 1, 3);
    ctx.fillRect(p.x + 6, p.y, 1, 3);
    ctx.fillStyle = '#27272a';
    ctx.font = '5px monospace';
    ctx.fillText(p.name, p.x - 4, p.y + 8);
  }

  // Player position mapped inside 100 ft x 100 ft foyer (50,50 center; y=100 North doors)
  const px = rx + 12 + Math.round((state.xFeet / 100) * (roomW - 60));
  const py = ry + roomH - 12 - Math.round((state.yFeet / 100) * (roomH - 36));
  drawPlayerMountOrCarriage(ctx, px - 16, py, state.rider, state.poodle, state.stepPhase, state.hopOffsetPx);

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 5px monospace';
  ctx.fillText('WALK NORTH TO GRAY DOORS -> LEVEL 1', rx + 52, ry + roomH - 4);
}

/**
 * Renders the Path-Based Arena (Levels 1-26 for Josh/Simone; Levels 1-13 for Joseph/Susan)
 * with 3 lanes of obstacles to steer around and Level 1's tall rainbow-winged fairy.
 */
function renderPathArena(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: DegradedRenderState
) {
  // Plain retro sky & ground
  ctx.fillStyle = '#60a5fa';
  ctx.fillRect(0, 24, W, 68);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, 92, W, H - 92);

  // 3-lane dirt/cobble arena track
  const trackTop = 104;
  const laneH = 26;
  ctx.fillStyle = '#d6d3d1';
  ctx.fillRect(0, trackTop, W, laneH * 3);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(0, trackTop, W, 2);
  ctx.fillRect(0, trackTop + laneH, W, 1);
  ctx.fillRect(0, trackTop + laneH * 2, W, 1);
  ctx.fillRect(0, trackTop + laneH * 3, W, 2);

  // Finish banner at right edge
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(W - 18, trackTop - 16, 4, laneH * 3 + 18);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(W - 34, trackTop - 20, 30, 11);
  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 6px monospace';
  ctx.fillText(`L${state.level}`, W - 27, trackTop - 12);

  // Level 1 Tall 6ft 12in Rainbow-Winged Fairy holding the Anti-DRM Sign
  if (state.level === 1) {
    drawLevel1TallFairyWithSign(ctx, 248, trackTop, state.stepPhase);
  }

  // Obstacles along the 3 lanes to steer around
  for (const obs of state.obstacles) {
    const ox = Math.round(24 + (obs.xFeet / 100) * (W - 76));
    const oy = trackTop + obs.lane * laneH + 8;
    if (obs.kind === 'CRATE') {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(ox, oy, 14, 14);
      ctx.strokeStyle = '#451a03';
      ctx.strokeRect(ox, oy, 14, 14);
    } else if (obs.kind === 'ROCK') {
      ctx.fillStyle = '#57534e';
      ctx.fillRect(ox + 2, oy + 3, 12, 10);
      ctx.fillStyle = '#78716c';
      ctx.fillRect(ox + 4, oy + 1, 8, 4);
    } else {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(ox + 2, oy + 1, 10, 13);
      ctx.fillStyle = '#292524';
      ctx.fillRect(ox + 2, oy + 4, 10, 2);
      ctx.fillRect(ox + 2, oy + 10, 10, 2);
    }
  }

  // Player carriage or mounted rider in active lane
  const playerX = Math.round(12 + (Math.min(100, Math.max(0, state.xFeet)) / 100) * (W - 108));
  const playerY = trackTop + state.lane * laneH + 22;
  drawPlayerMountOrCarriage(
    ctx,
    playerX,
    playerY,
    state.rider,
    state.poodle,
    state.stepPhase,
    state.hopOffsetPx
  );
}

/**
 * Renders the Exploratory Arena (always available) using Game Boy / Pokemon-era
 * centered scrolling: rider stays dead-center while the 100x100 ft tile world scrolls underneath!
 */
function renderGameBoyExploratoryArena(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: DegradedRenderState
) {
  const tilePx = 16;
  const centerX = Math.floor(W / 2);
  const centerY = Math.floor((H + 24) / 2);

  // Classic Game Boy muted emerald-olive overworld tile grass
  ctx.fillStyle = '#86efac';
  ctx.fillRect(0, 24, W, H - 24);

  // Scroll offset relative to player's world coordinates (0..100 ft -> 0..100 tiles * 4px)
  const worldPxX = state.xFeet * 6;
  const worldPxY = (100 - state.yFeet) * 6;

  // Draw scrolling tile grid & shrubs/fences (100x100 ft world = 600x600 px)
  for (let gx = 0; gx <= 600; gx += tilePx) {
    const sx = centerX + (gx - worldPxX);
    if (sx < -tilePx || sx > W + tilePx) continue;
    ctx.fillStyle = 'rgba(22, 101, 52, 0.14)';
    ctx.fillRect(sx, 24, 1, H - 24);
  }
  for (let gy = 0; gy <= 600; gy += tilePx) {
    const sy = centerY + (gy - worldPxY);
    if (sy < 24 - tilePx || sy > H + tilePx) continue;
    ctx.fillStyle = 'rgba(22, 101, 52, 0.14)';
    ctx.fillRect(0, sy, W, 1);
  }

  // World boundary fence (100 ft x 100 ft shrunk world)
  const fenceX = centerX - worldPxX;
  const fenceY = centerY - worldPxY;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4;
  ctx.strokeRect(fenceX, fenceY, 600, 600);

  // Scattered Game Boy bushes & rocks to steer around in exploratory arena
  for (let i = 1; i <= 14; i++) {
    const bx = fenceX + ((i * 83) % 520) + 40;
    const by = fenceY + ((i * 119) % 520) + 40;
    if (bx < -20 || bx > W + 20 || by < 20 || by > H + 20) continue;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(bx, by, 14, 12);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(bx + 2, by + 2, 10, 6);
  }

  // Player & Poodle DEAD-CENTERED (Game Boy / Pokemon camera!)
  drawPlayerMountOrCarriage(
    ctx,
    centerX - 24,
    centerY + 12,
    state.rider,
    state.poodle,
    state.stepPhase,
    state.hopOffsetPx
  );

  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillRect(6, H - 18, 210, 12);
  ctx.fillStyle = '#bbf7d0';
  ctx.font = 'bold 5px monospace';
  ctx.fillText(`GB 4-WAY STEER (${state.facing.toUpperCase()}) | UP/DN/LT/RT`, 10, H - 10);
}

/** Main 2-D Pixelated Render Entry Point (384 x 216 low-res pixel grid). */
export function renderDegradedPixelScene(
  canvas: HTMLCanvasElement,
  state: DegradedRenderState
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  ctx.imageSmoothingEnabled = false;

  if (state.zone === 'RASTA_MANOR_FOYER') {
    renderShrunkRastaManorFoyer(ctx, W, H, state);
  } else if (state.zone === 'PATH_ARENA') {
    renderPathArena(ctx, W, H, state);
  } else {
    renderGameBoyExploratoryArena(ctx, W, H, state);
  }

  // Visual HUD drawn inside the canvas
  drawCanvasVisualHud(ctx, W, state);

  // Bottom-Right Watermark (Switch DRM ONLY — NEVER drawn on DRM-Free games)
  drawBottomRightDrmWatermark(
    ctx,
    W,
    H,
    state.watermarkImage,
    state.watermarkFingerprintTag
  );
}
