/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/Kitchen/index.tsx
 *
 * Finalized, Flattened Rasta-Manor 1st-Floor Kitchen Module.
 * Consolidates 2-D/3-D architectural specs, procedural culinary craftsmanship,
 * commercial equipment, and Rastafarian kitchen staff into a single module.
 *
 * Floor surface: Non-slip commercial ceramic tile (`kitchen_ceramic_tile`).
 */

import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import { drawKitchenCook, drawKitchenStaff } from '@/src/Characters/Kitchen_Staff/KitchenStaff';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const Kitchen3D = createScientificManor3DModule({
  id: 'Kitchen',
  name: 'Kitchen 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#9ca3af',
  floorSecondaryColor: '#6b7280',
  wallColorDay: '#e5e7eb',
  wallColorNight: '#292524',
  trimColor: '#94a3b8',
  lighting: {
    ambientDay: '#ffffff',
    ambientNight: '#1c1917',
    ceilingColorDay: '#f3f4f6',
    ceilingColorNight: '#171412',
    lampCount: 6,
    lampColors: ['#fff7ed', '#ffffff'],
    skylightCount: 8,
  },
  features: [
    { wall: 'North', kind: 'furniture', label: 'Commercial Counters, Wall Ovens, Exhaust Hood & Japanese Cooking Range', primaryColor: '#cbd5e1', accentColor: '#475569' },
    { wall: 'East', kind: 'door', label: 'Dishwasher Room Doorway', primaryColor: '#64748b', accentColor: '#d4af37' },
    { wall: 'South', kind: 'door', label: 'Back Porch Connecting Doorway & Serving Cutout', primaryColor: '#6b3e26', accentColor: '#d4af37' },
  ],
});

export const Kitchen2D = createScientificManor2DModule(Kitchen3D.spec);
export const KitchenPolygons = createScientificManorPolygonModule(Kitchen3D.spec);
export const KitchenPixelations = createScientificManorPixelationModule(Kitchen3D.spec, 4);

export const KitchenColorPalette = {
  floorTileDay: '#8a8d91',
  floorTileNight: '#3f4246',
  groutLine: 'rgba(0, 0, 0, 0.14)',
  fireResistantWallDay: '#6b7280',
  fireResistantWallNight: '#2c2f33',
  stainlessSteel: '#cbd5e1',
  stainlessShadow: '#64748b',
  copperPot: '#b45309',
  burnerGlow: '#ff5722',
} as const;

export const KitchenAnimations = {
  name: 'Kitchen Finalized Module',
  Kitchen3D,
  Kitchen2D,
  KitchenPolygons,
  KitchenPixelations,
  KitchenColorPalette,
} as const;

export function drawKitchen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const horizon = height / 2;
  const isNight = state.lightingMode === 'Night';

  ctx.save();

  // Floor (Non-slip commercial ceramic tiles with subtle perspective depth bands)
  ctx.fillStyle = isNight ? KitchenColorPalette.floorTileNight : KitchenColorPalette.floorTileDay;
  ctx.fillRect(0, horizon, width, height - horizon);

  ctx.strokeStyle = KitchenColorPalette.groutLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= width; i += 50) {
    ctx.moveTo(i, horizon);
    ctx.lineTo(i, height);
  }
  for (let i = horizon; i <= height; i += 44) {
    ctx.moveTo(0, i);
    ctx.lineTo(width, i);
  }
  ctx.stroke();

  // Fire-resistant walls & stainless backsplash trim
  ctx.fillStyle = isNight ? KitchenColorPalette.fireResistantWallNight : KitchenColorPalette.fireResistantWallDay;
  ctx.fillRect(0, 0, width, horizon);
  ctx.fillStyle = isNight ? '#374151' : '#9ca3af';
  ctx.fillRect(0, horizon - 46, width, 46);

  // Overhead Commercial Exhaust Hood with warm culinary task lamps
  const hoodX = width * 0.36;
  const hoodW = 260;
  const hoodY = Math.max(18, horizon - 210);
  ctx.fillStyle = isNight ? '#475569' : '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(hoodX + 28, 0);
  ctx.lineTo(hoodX + hoodW - 28, 0);
  ctx.lineTo(hoodX + hoodW, hoodY + 62);
  ctx.lineTo(hoodX, hoodY + 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Recessed warm hood lamps
  for (let i = 0; i < 3; i++) {
    const lx = hoodX + 52 + i * 78;
    const ly = hoodY + 56;
    ctx.fillStyle = isNight ? 'rgba(254, 240, 138, 0.78)' : 'rgba(255, 251, 235, 0.9)';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hanging Copper & Steel Utensil / Pot Rack
  const rackX = width * 0.17;
  const rackY = Math.max(24, horizon - 185);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rackX, rackY);
  ctx.lineTo(rackX + 140, rackY);
  ctx.stroke();
  for (let p = 0; p < 4; p++) {
    const px = rackX + 20 + p * 34;
    ctx.fillStyle = p % 2 === 0 ? KitchenColorPalette.copperPot : '#94a3b8';
    ctx.beginPath();
    ctx.arc(px, rackY + 20, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, rackY);
    ctx.lineTo(px, rackY + 10);
    ctx.stroke();
  }

  // Walk-in Freezer (West-North corner)
  ctx.fillStyle = isNight ? '#94a3b8' : '#dddddd';
  ctx.fillRect(width * 0.04, horizon - 200, 82, 200);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.strokeRect(width * 0.04, horizon - 200, 82, 200);
  // Freezer handle & temperature badge
  ctx.fillStyle = '#334155';
  ctx.fillRect(width * 0.04 + 66, horizon - 110, 7, 36);
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(width * 0.04 + 24, horizon - 178, 34, 14);

  // Equipment: Electric wall ovens (double-deck)
  const ovenX = width * 0.14;
  ctx.fillStyle = '#222222';
  ctx.fillRect(ovenX, horizon - 156, 104, 132);
  ctx.strokeStyle = '#52525b';
  ctx.strokeRect(ovenX, horizon - 156, 104, 132);
  // Upper & lower oven windows with warm interior light
  ctx.fillStyle = isNight ? '#7c2d12' : '#444444';
  ctx.fillRect(ovenX + 12, horizon - 144, 80, 42);
  ctx.fillRect(ovenX + 12, horizon - 88, 80, 42);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(ovenX + 92, horizon - 148, 3, 0, Math.PI * 2);
  ctx.fill();

  // Japanese cooking range with 4 glowing burners & gentle simmering steam
  const rangeX = width * 0.39;
  ctx.fillStyle = '#2d3138';
  ctx.fillRect(rangeX, horizon - 102, 210, 102);
  ctx.strokeStyle = '#64748b';
  ctx.strokeRect(rangeX, horizon - 102, 210, 102);

  for (let i = 0; i < 4; i++) {
    const bx = rangeX + 38 + i * 44;
    const by = horizon - 90;
    const pulse = 0.8 + Math.sin(time * 3 + i) * 0.2;
    ctx.fillStyle = `rgba(255, 87, 34, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();

    // Subtle simmering steam wisps rising toward exhaust hood (identical across SD/HD/UHD)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let s = 0; s < 2; s++) {
      const sy = by - 16 - ((time * 22 + i * 19 + s * 28) % 52);
      const sx = bx + Math.sin(time * 2.4 + i + s) * 6;
      ctx.beginPath();
      ctx.arc(sx, sy, 6 + s * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Commercial Sinks (East-North section)
  const sinkX = width * 0.69;
  ctx.fillStyle = isNight ? '#71717a' : '#b8bec7';
  ctx.fillRect(sinkX, horizon - 82, 160, 64);
  ctx.fillStyle = isNight ? '#52525b' : '#8a919b';
  ctx.fillRect(sinkX + 12, horizon - 72, 62, 42);
  ctx.fillRect(sinkX + 86, horizon - 72, 62, 42);
  // Commercial gooseneck faucets
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  [sinkX + 43, sinkX + 117].forEach((fx) => {
    ctx.beginPath();
    ctx.moveTo(fx, horizon - 82);
    ctx.lineTo(fx, horizon - 102);
    ctx.arc(fx + 6, horizon - 102, 6, Math.PI, 0);
    ctx.stroke();
  });

  // East Doorway Frame leading to Dishwasher Room
  ctx.fillStyle = '#475569';
  ctx.fillRect(width - 28, horizon - 160, 28, 160);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(width - 28, horizon - 160, 28, 160);

  // Center Stainless Prep Island & Cutting Board
  const islandX = width * 0.44;
  const islandY = horizon + 44;
  ctx.fillStyle = isNight ? '#475569' : '#cbd5e1';
  ctx.fillRect(islandX, islandY, 170, 56);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.strokeRect(islandX, islandY, 170, 56);
  // Wooden chopping block on prep island
  ctx.fillStyle = '#b07d4f';
  ctx.fillRect(islandX + 22, islandY + 12, 54, 30);

  // Food Carts (foreground)
  ctx.fillStyle = '#555555';
  ctx.fillRect(width * 0.3, height - 100, 64, 80);
  ctx.strokeStyle = '#9ca3af';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(width * 0.3, height - 100, 64, 80);
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(width * 0.3 + 12, height - 15, 5, 0, Math.PI * 2);
  ctx.arc(width * 0.3 + 52, height - 15, 5, 0, Math.PI * 2);
  ctx.fill();

  // --- Render Kitchen Staff (Preserved Craftsmanship) ---
  // 8 Cooks (Female, White, Rastafarian, Vintage dresses) near ovens & range
  const cookPositions = [
    { x: 150, y: 520 }, { x: 250, y: 540 },
    { x: 400, y: 560 }, { x: 500, y: 580 }, { x: 600, y: 530 },
    { x: 450, y: 550 }, { x: 550, y: 570 }, { x: 200, y: 590 },
  ];

  cookPositions.forEach((pos, i) => {
    drawKitchenCook(ctx, pos.x, pos.y, 0.8, time + i * 100);
  });

  // 14 Other Staff Members near sinks, freezer, prep island, and carts
  const staffPositions = [
    { x: 750, y: 550 }, { x: 800, y: 600 }, { x: 850, y: 580 },
    { x: 100, y: 550 }, { x: 150, y: 530 },
    { x: 320, y: 850 }, { x: 380, y: 880 },
    { x: 700, y: 800 }, { x: 200, y: 820 }, { x: 500, y: 750 },
    { x: 900, y: 900 }, { x: 100, y: 920 }, { x: 600, y: 910 }, { x: 800, y: 850 },
  ];

  staffPositions.forEach((pos, i) => {
    drawKitchenStaff(ctx, pos.x, pos.y, 0.7, time + i * 200);
  });

  ctx.restore();
}
