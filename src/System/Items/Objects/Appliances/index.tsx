/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Canonical Appliances Subsystem (System/Items/Objects/Appliances)
 * Houses commercial front-loading washers and household utility appliances.
 */

export interface ApplianceDefinition {
  id: string;
  name: string;
  category: 'Laundry' | 'Cooling' | 'Utility';
  color: string;
  drumColor: string;
}

export const APPLIANCES_REGISTRY: ApplianceDefinition[] = [
  {
    id: 'front_loading_washer',
    name: 'Commercial Front-Loading Washing Machine',
    category: 'Laundry',
    color: '#e0e0e0',
    drumColor: '#37474f',
  },
];

export const drawFrontLoadingWasher2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  time: number = 0
): void => {
  ctx.save();
  ctx.fillStyle = '#e0e0e0';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = '#9e9e9e';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, size, size);

  // Control strip
  ctx.fillStyle = '#455a64';
  ctx.fillRect(x + size * 0.1, y + size * 0.08, size * 0.8, size * 0.14);

  // Circular drum window
  ctx.fillStyle = '#333333';
  ctx.beginPath();
  ctx.arc(x + size * 0.5, y + size * 0.56, size * 0.28, 0, Math.PI * 2);
  ctx.fill();

  // Gentle water shimmer inside drum
  const shimmer = 0.3 + 0.2 * Math.sin(time * 0.004);
  ctx.fillStyle = `rgba(129, 212, 250, ${shimmer.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(x + size * 0.5, y + size * 0.56, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const drawFrontLoadingWasher3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number,
  time: number = 0
): void => {
  ctx.save();
  const topY = baseY - h;
  // Cabinet body
  ctx.fillStyle = '#eceff1';
  ctx.fillRect(cx - w / 2, topY, w, h);
  ctx.strokeStyle = '#90a4ae';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2, topY, w, h);

  // Top control fascia
  ctx.fillStyle = '#cfd8dc';
  ctx.fillRect(cx - w / 2 + 2, topY + 2, w - 4, h * 0.2);
  // Status LED
  ctx.fillStyle = '#4caf50';
  ctx.beginPath();
  ctx.arc(cx + w * 0.3, topY + h * 0.11, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Cycle dial
  ctx.fillStyle = '#455a64';
  ctx.beginPath();
  ctx.arc(cx - w * 0.24, topY + h * 0.11, 6, 0, Math.PI * 2);
  ctx.fill();

  // Chrome door ring & glass porthole
  const drumR = Math.min(w, h) * 0.31;
  const drumY = topY + h * 0.6;
  ctx.fillStyle = '#b0bec5';
  ctx.beginPath();
  ctx.arc(cx, drumY, drumR + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#263238';
  ctx.beginPath();
  ctx.arc(cx, drumY, drumR, 0, Math.PI * 2);
  ctx.fill();

  // Rotating drum highlight
  const angle = (time * 0.004) % (Math.PI * 2);
  ctx.strokeStyle = 'rgba(179, 229, 252, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, drumY, drumR * 0.72, angle, angle + Math.PI * 0.8);
  ctx.stroke();
  ctx.restore();
};

export const drawVendingMachineRow = (
  ctx: CanvasRenderingContext2D,
  startX: number,
  topY: number,
  count: number = 3
): void => {
  const palette = ['#dc2626', '#2563eb', '#16a34a'];
  ctx.save();
  for (let i = 0; i < count; i++) {
    const vx = startX + i * 40;
    ctx.fillStyle = palette[i % palette.length];
    ctx.fillRect(vx, topY, 30, 60);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(vx + 5, topY + 5, 20, 20);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(vx + 6, topY + 42, 18, 10);
  }
  ctx.restore();
};

export const drawLibraryWorkstationCluster = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  kind: 'printers' | 'monitors',
  time: number = 0
): void => {
  ctx.save();
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  if (kind === 'printers') {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + w * 0.12, y + h * 0.22, w * 0.34, h * 0.56);
    ctx.fillRect(x + w * 0.54, y + h * 0.22, w * 0.34, h * 0.56);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x + w * 0.4, y + h * 0.3, 4, 4);
  } else {
    const glow = 0.72 + 0.28 * Math.sin(time * 0.004);
    for (let m = 0; m < 3; m++) {
      ctx.fillStyle = `rgba(56, 189, 248, ${glow.toFixed(2)})`;
      ctx.fillRect(x + w * (0.1 + m * 0.28), y + h * 0.24, w * 0.22, h * 0.48);
    }
  }
  ctx.restore();
};

