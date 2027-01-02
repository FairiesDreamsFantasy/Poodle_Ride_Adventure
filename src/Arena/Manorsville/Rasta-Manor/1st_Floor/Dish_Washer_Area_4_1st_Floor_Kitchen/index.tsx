/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/Arena/Manorsville/Rasta-Manor/1st_Floor/Dish_Washer_Area_4_1st_Floor_Kitchen/index.tsx
 *
 * Finalized, Flattened Rasta-Manor 1st-Floor Dishwasher Room Module.
 *
 * Protected Craftsmanship Preserved (AGENTS.md Section 1):
 * - Insulated pipes along the North wall connected via insulated drop-lines
 *   directly into each commercial dishwasher.
 * - Red shutoff valve on the North wall labeled "Hot water supply On/Off"
 *   with the valve indicator rendering "ON".
 * - Floor surface: Vitrified utility ceramic tile (`dishwasher_ceramic_tile`),
 *   distinct acoustically from the Kitchen's matte non-slip ceramic tile.
 */

import { GameState } from '@/src/System/AI/In-Game/Logic/GameLogic';
import {
  createScientificManor2DModule,
  createScientificManor3DModule,
  createScientificManorPixelationModule,
  createScientificManorPolygonModule,
} from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D';

export const DishWasher3D = createScientificManor3DModule({
  id: 'DishWasherArea',
  name: 'Dishwasher Room 3-D',
  manor: 'Rasta-Manor',
  ceilingHeightFeet: 22,
  floorPattern: 'ceramic_white',
  floorPrimaryColor: '#64748b',
  floorSecondaryColor: '#475569',
  wallColorDay: '#52525b',
  wallColorNight: '#1f2937',
  trimColor: '#cbd5e1',
  lighting: {
    ambientDay: '#f8fafc',
    ambientNight: '#111827',
    ceilingColorDay: '#e2e8f0',
    ceilingColorNight: '#0f172a',
    lampCount: 4,
    lampColors: ['#e0f2fe', '#ffffff'],
    skylightCount: 0,
  },
  features: [
    {
      wall: 'North',
      kind: 'furniture',
      label: 'Insulated Hot Water Pipes, Red "Hot water supply On/Off" (ON) Valve & 4 Commercial Dishwashers',
      primaryColor: '#dddddd',
      accentColor: '#ff0000',
    },
    {
      wall: 'South',
      kind: 'furniture',
      label: 'Commercial Stainless-Steel Rinse Sinks & Overhead Dish-Drying Racks',
      primaryColor: '#cbd5e1',
      accentColor: '#64748b',
    },
    {
      wall: 'West',
      kind: 'door',
      label: 'Kitchen Connecting Doorway',
      primaryColor: '#64748b',
      accentColor: '#d4af37',
    },
  ],
});

export const DishWasher2D = createScientificManor2DModule(DishWasher3D.spec);
export const DishWasherPolygons = createScientificManorPolygonModule(DishWasher3D.spec);
export const DishWasherPixelations = createScientificManorPixelationModule(DishWasher3D.spec, 4);

export function drawDishWasher(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  time: number
): void {
  const horizon = height / 2;
  const isNight = state.lightingMode === 'Night';

  ctx.save();

  // Floor: Vitrified utility ceramic tile with floor drainage grate
  ctx.fillStyle = isNight ? '#2d333b' : '#5e6670';
  ctx.fillRect(0, horizon, width, height - horizon);

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 48) {
    ctx.moveTo(x, horizon);
    ctx.lineTo(x, height);
  }
  for (let y = horizon; y <= height; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Stainless floor drainage trough centered in front of dishwashers
  const drainX = width * 0.12;
  const drainW = width * 0.76;
  const drainY = horizon + 26;
  ctx.fillStyle = '#334155';
  ctx.fillRect(drainX, drainY, drainW, 12);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(drainX, drainY, drainW, 12);
  for (let gx = drainX + 10; gx < drainX + drainW; gx += 16) {
    ctx.beginPath();
    ctx.moveTo(gx, drainY);
    ctx.lineTo(gx, drainY + 12);
    ctx.stroke();
  }

  // Moisture-sealed tiled North/Utility Walls
  ctx.fillStyle = isNight ? '#1f242b' : '#444b54';
  ctx.fillRect(0, 0, width, horizon);

  // Protected Feature: Insulated Pipes along the North wall (light-gray thermal jacket + clamp bands)
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#dddddd';
  const pipeYs = [40, 80, 120];
  for (let i = 0; i < pipeYs.length; i++) {
    const py = pipeYs[i];
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
    ctx.stroke();

    // Pipe insulation seam bands
    ctx.save();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    for (let bx = 60; bx < width; bx += 110) {
      ctx.beginPath();
      ctx.moveTo(bx, py - 5);
      ctx.lineTo(bx, py + 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Protected Feature: Individual Insulated Vertical Drop-Pipes connected to each of the 4 Dishwashers
  for (let i = 0; i < 4; i++) {
    const dx = width * 0.1 + i * (width * 0.2);
    const dropX = dx + 50;
    ctx.save();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#dddddd';
    ctx.beginPath();
    ctx.moveTo(dropX, 80);
    ctx.lineTo(dropX, horizon - 100);
    ctx.stroke();

    // Insulated collar joint at manifold
    ctx.fillStyle = '#b8c0cc';
    ctx.fillRect(dropX - 7, 74, 14, 12);
    ctx.restore();
  }

  // Protected Feature: Red Valve on North wall labeled "Hot water supply On/Off" rendering "ON"
  const valveX = width * 0.7;
  const valveY = 80;
  // Identification plaque directly above the red valve
  ctx.fillStyle = '#18181b';
  ctx.fillRect(valveX - 66, valveY - 36, 132, 16);
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  ctx.strokeRect(valveX - 66, valveY - 36, 132, 16);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Hot water supply On/Off', valveX, valveY - 25);

  // Red handwheel & "ON" indicator
  ctx.fillStyle = '#ff0000';
  ctx.beginPath();
  ctx.arc(valveX, valveY, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#aa0000';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 8px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('ON', valveX, valveY + 3);

  // 4 Commercial Dishwashing Machines with temperature dials, wash-cycle LEDs & steam venting
  for (let i = 0; i < 4; i++) {
    const dx = width * 0.1 + i * (width * 0.2);
    ctx.fillStyle = isNight ? '#6b7280' : '#8b939e';
    ctx.fillRect(dx, horizon - 100, 102, 100);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx, horizon - 100, 102, 100);

    // Hood latch bar
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx + 14, horizon - 54, 74, 7);

    // Analog sanitize temperature gauge
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(dx + 24, horizon - 80, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx + 24, horizon - 80);
    ctx.lineTo(dx + 29, horizon - 84);
    ctx.stroke();

    // Active wash/sanitize indicator LED
    const cyclePulse = Math.sin(time * 2.2 + i * 1.1) > -0.2;
    ctx.fillStyle = cyclePulse ? '#22c55e' : '#0ea5e9';
    ctx.beginPath();
    ctx.arc(dx + 84, horizon - 82, 4, 0, Math.PI * 2);
    ctx.fill();

    // Steam Venting (identical across SD, HD, and UHD — never dropped on low pixelRatio)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let j = 0; j < 3; j++) {
      const sx = dx + 22 + j * 24 + Math.sin(time * 1.8 + i + j) * 4;
      const sy = horizon - 118 - ((time * 26 + i * 17 + j * 19) % 36);
      ctx.beginPath();
      ctx.arc(sx, sy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Commercial Stainless-Steel Soak & Rinse Sinks + Overhead Drying Rack (Foreground/South)
  ctx.fillStyle = isNight ? '#71717a' : '#aeb6c0';
  ctx.fillRect(width * 0.1, height - 120, width * 0.8, 82);
  ctx.strokeStyle = '#d4d4d8';
  ctx.lineWidth = 2;
  ctx.strokeRect(width * 0.1, height - 120, width * 0.8, 82);

  // Three deep stainless sink basins
  const basinW = (width * 0.8 - 48) / 3;
  for (let b = 0; b < 3; b++) {
    const bx = width * 0.1 + 12 + b * (basinW + 12);
    ctx.fillStyle = isNight ? '#475569' : '#858f9b';
    ctx.fillRect(bx, height - 108, basinW, 56);
    // Clean dish rack slats on right basin
    if (b === 2) {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      for (let r = bx + 12; r < bx + basinW - 8; r += 14) {
        ctx.beginPath();
        ctx.moveTo(r, height - 104);
        ctx.lineTo(r, height - 56);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}
