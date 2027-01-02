/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Canonical Recreation Subsystem (System/Items/Objects/Recreation)
 * Houses retro arcade cabinets and staff recreation room items.
 */

export interface RecreationObject {
  id: string;
  name: string;
  category: 'Arcade' | 'Tabletop' | 'Music';
  primaryColor: string;
  accentColor: string;
}

export const RECREATION_REGISTRY: RecreationObject[] = [
  {
    id: 'retro_neon_arcade_cabinet',
    name: 'Retro Neon Arcade Cabinet',
    category: 'Arcade',
    primaryColor: '#1a1a2e',
    accentColor: '#00f2ff',
  },
];

export const drawRetroArcadeCabinet2D = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  time: number = 0
): void => {
  ctx.save();
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ff007f';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  // Pulsing neon CRT screen
  const pulse = 0.75 + 0.25 * Math.sin(time * 0.005);
  ctx.fillStyle = `rgba(0, 242, 255, ${pulse.toFixed(2)})`;
  ctx.fillRect(x + w * 0.14, y + h * 0.18, w * 0.72, h * 0.44);

  // Joystick & buttons deck
  ctx.fillStyle = '#ffea00';
  ctx.beginPath();
  ctx.arc(x + w * 0.3, y + h * 0.78, Math.max(1.5, w * 0.08), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff1744';
  ctx.beginPath();
  ctx.arc(x + w * 0.65, y + h * 0.78, Math.max(1.2, w * 0.06), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

export const drawRetroArcadeCabinet3D = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number,
  time: number = 0
): void => {
  ctx.save();
  const topY = baseY - h;
  // Cabinet silhouette
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(cx - w / 2, topY, w, h);
  ctx.strokeStyle = '#ff007f';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2, topY, w, h);

  // Illuminated marquee header
  ctx.fillStyle = '#ff007f';
  ctx.fillRect(cx - w * 0.44, topY + 6, w * 0.88, h * 0.13);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.max(8, Math.round(w * 0.14))}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('ARCADE', cx, topY + 6 + h * 0.1);

  // Animated CRT screen
  const screenX = cx - w * 0.4;
  const screenY = topY + h * 0.23;
  const screenW = w * 0.8;
  const screenH = h * 0.34;
  const glow = 0.7 + 0.3 * Math.sin(time * 0.006);
  ctx.fillStyle = '#071a26';
  ctx.fillRect(screenX, screenY, screenW, screenH);
  ctx.strokeStyle = `rgba(0, 242, 255, ${glow.toFixed(2)})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(screenX, screenY, screenW, screenH);

  // Mini pixel vector stars on CRT
  ctx.fillStyle = '#00f2ff';
  const bx = screenX + ((time * 0.04) % (screenW - 8)) + 4;
  ctx.fillRect(bx, screenY + screenH * 0.45, 6, 6);
  ctx.fillStyle = '#ffea00';
  ctx.fillRect(screenX + screenW * 0.2, screenY + screenH * 0.7, 10, 4);

  // Control shelf
  ctx.fillStyle = '#282848';
  ctx.fillRect(cx - w * 0.48, topY + h * 0.6, w * 0.96, h * 0.09);
  ctx.fillStyle = '#ff1744';
  ctx.beginPath();
  ctx.arc(cx - w * 0.2, topY + h * 0.63, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#00e676';
  ctx.beginPath();
  ctx.arc(cx + w * 0.15, topY + h * 0.64, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffea00';
  ctx.beginPath();
  ctx.arc(cx + w * 0.27, topY + h * 0.64, 3, 0, Math.PI * 2);
  ctx.fill();

  // Coin return slot
  ctx.fillStyle = '#ff6d00';
  ctx.fillRect(cx - 8, topY + h * 0.78, 16, 10);
  ctx.restore();
};
