/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Red_Emerald-and-Gold_Decorated_Sliding_Door/index.tsx
 * Finalized, Flattened Crafted Red Emerald-and-Gold Decorated Sliding Door Module.
 */
import {
  playRedEmeraldSlidingDoorOpenAction,
  playRedEmeraldSlidingDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Red_Emerald_-and-Gold_Decorated_Sliding_Door';

export const RED_EMERALD_DOOR_DIMENSIONS = {
  panelWidth: 10, // feet (Total 20ft width for dual bi-parting panels)
  height: 20, // feet
  windowDiameter: 8, // feet
  windowFrameWidth: 0.5, // 6 inches (0.5 feet)
  emeraldCount: 12,
  diamondCount: 12,
  colors: {
    door: '#FF0000',
    emerald: '#50C878',
    diamond: '#D4AF37',
    frame: '#000000',
  },
};

export const RED_EMERALD_DOOR_METRICS = RED_EMERALD_DOOR_DIMENSIONS;

export const RED_EMERALD_DOOR_DESCRIPTION = {
  name: 'Red Emerald-and-Gold Decorated Sliding Door',
  style: 'Pocket Bi-parting Sliding',
  material: 'Crimson Lacquered Hardwood, Emeralds, Gold Diamonds, Black Trim',
  description:
    'A richly crafted bi-parting pocket sliding door with a crimson foundation, bordered by absolute black frame trims, inlaid with emeralds and rotating golden diamonds.',
};

export const RedEmeraldSoundSynthesizer = {
  playOpen: playRedEmeraldSlidingDoorOpenAction,
  playClose: playRedEmeraldSlidingDoorCloseAction,
};

export const drawRedEmeraldPane = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scale: number
) => {
  const { colors, windowDiameter, windowFrameWidth, emeraldCount } = RED_EMERALD_DOOR_DIMENSIONS;

  ctx.fillStyle = colors.door;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2 * scale;
  ctx.strokeRect(x, y, w, h);

  const winR = (windowDiameter / 2) * 10 * scale;
  const winX = x + w / 2;
  const winY = y + h * 0.3;

  ctx.beginPath();
  ctx.arc(winX, winY, winR, 0, Math.PI * 2);
  ctx.strokeStyle = colors.frame;
  ctx.lineWidth = windowFrameWidth * 12 * scale;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(winX, winY, Math.max(1, winR - windowFrameWidth * 6 * scale), 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(100, 200, 255, 0.3)';
  ctx.fillRect(winX - winR, winY - winR, winR * 2, winR * 2);
  ctx.restore();

  const decorR = winR + windowFrameWidth * 10 * scale;
  for (let i = 0; i < emeraldCount; i++) {
    const angle = (i / emeraldCount) * Math.PI * 2;
    const ex = winX + Math.cos(angle) * decorR;
    const ey = winY + Math.sin(angle) * decorR;
    ctx.beginPath();
    ctx.arc(ex, ey, 5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = colors.emerald;
    ctx.fill();

    const dAngle = angle + Math.PI / emeraldCount;
    const dx = winX + Math.cos(dAngle) * decorR;
    const dy = winY + Math.sin(dAngle) * decorR;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = colors.diamond;
    ctx.fillRect(-4 * scale, -4 * scale, 8 * scale, 8 * scale);
    ctx.restore();
  }
};

export const RedEmeraldSlidingDoor = {
  description: RED_EMERALD_DOOR_DESCRIPTION,
  dimensions: RED_EMERALD_DOOR_DIMENSIONS,
  drawPane: drawRedEmeraldPane,
  sound: RedEmeraldSoundSynthesizer,
  getMetrics: () => RED_EMERALD_DOOR_DIMENSIONS,
  getPanelOffset: (progress: number) => RED_EMERALD_DOOR_DIMENSIONS.panelWidth * progress,
};

export default RedEmeraldSlidingDoor;
