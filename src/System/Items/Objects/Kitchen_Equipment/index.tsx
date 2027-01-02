/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Canonical Kitchen Equipment Subsystem (System/Items/Objects/Kitchen_Equipment)
 * Preserves the insulated North-wall hot-water pipes and red "Hot water supply On/Off"
 * valve rendering "ON", plus industrial dishwashers and stainless steel counters.
 */

export interface KitchenEquipment {
  id: string;
  name: string;
  status: 'ON' | 'OFF';
  features: string[];
}

export const KITCHEN_EQUIPMENT_REGISTRY: KitchenEquipment[] = [
  {
    id: 'dishwasher_unit_1',
    name: 'Industrial Dishwasher',
    status: 'ON',
    features: ['Insulated Pipes', 'Red Valve Hot Water Supply'],
  },
  {
    id: 'north_wall_insulated_hot_water_valve',
    name: 'Hot water supply On/Off',
    status: 'ON',
    features: ['Insulated North Wall Conduit', 'Red Gate Valve', 'Status Label: ON'],
  },
  {
    id: 'stainless_kitchen_counter',
    name: 'Stainless Steel Staff Kitchen Counter',
    status: 'ON',
    features: ['Brushed Steel Top', 'Double Sink Basin'],
  },
];

export const drawInsulatedPipesAndHotWaterValve2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pipeLen: number,
  pipeThickness: number
): void => {
  ctx.save();
  // Insulated pipe jacket along North wall
  ctx.fillStyle = '#a0a0a0';
  ctx.fillRect(x, y, pipeLen, pipeThickness);
  ctx.strokeStyle = '#606060';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, pipeLen, pipeThickness);

  // Red Hot Water Supply Valve (always ON)
  const valveX = x + pipeLen * 0.25;
  const valveY = y + pipeThickness * 0.5;
  const r = Math.max(4, pipeThickness * 0.75);
  ctx.fillStyle = '#ff0000';
  ctx.beginPath();
  ctx.arc(valveX, valveY, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7f0000';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.max(7, Math.round(r * 0.9))}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('HOT WATER SUPPLY ON', valveX + r + 4, valveY + 3);
  ctx.restore();
};

export const drawInsulatedPipesAndHotWaterValve3D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number
): void => {
  ctx.save();
  // Horizontal insulated metal conduit
  const pipeGrad = ctx.createLinearGradient(x, y - 8, x, y + 8);
  pipeGrad.addColorStop(0, '#cfd8dc');
  pipeGrad.addColorStop(0.5, '#90a4ae');
  pipeGrad.addColorStop(1, '#546e7a');
  ctx.fillStyle = pipeGrad;
  ctx.fillRect(x, y - 7, width, 14);
  ctx.strokeStyle = '#37474f';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y - 7, width, 14);

  // Insulation clamp bands
  ctx.fillStyle = '#455a64';
  for (let cx = x + 30; cx < x + width - 20; cx += 55) {
    ctx.fillRect(cx, y - 8, 6, 16);
  }

  // Red gate valve wheel
  const vx = x + width * 0.28;
  ctx.fillStyle = '#e53935';
  ctx.beginPath();
  ctx.arc(vx, y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8e0000';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(vx, y, 4, 0, Math.PI * 2);
  ctx.fill();

  // Official valve status placard
  ctx.fillStyle = 'rgba(20, 20, 20, 0.85)';
  ctx.fillRect(vx + 20, y - 12, 168, 22);
  ctx.strokeStyle = '#ff5252';
  ctx.lineWidth = 1;
  ctx.strokeRect(vx + 20, y - 12, 168, 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('Hot water supply: ON', vx + 28, y + 3);
  ctx.restore();
};

export const drawKitchenCounter2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void => {
  ctx.save();
  ctx.fillStyle = '#b0bec5';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#546e7a';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  // Sink basin
  ctx.fillStyle = '#78909c';
  ctx.fillRect(x + w * 0.62, y + h * 0.2, w * 0.24, h * 0.6);
  ctx.restore();
};
