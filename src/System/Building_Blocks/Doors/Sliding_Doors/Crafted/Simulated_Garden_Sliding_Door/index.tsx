/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Simulated_Garden_Sliding_Door/index.tsx
 * Finalized, Flattened Crafted Simulated Garden Sliding Door Module.
 */
import {
  playSimulatedGardenSlidingDoorOpenAction,
  playSimulatedGardenSlidingDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Simulated_Garden_Sliding_Door';

export const SIMULATED_GARDEN_DOOR_DIMENSIONS = {
  totalWidthFeet: 20,
  heightFeet: 20,
  panelWidthFeet: 10,
  duration: 0.6,
  baseFrequency: 130,
  colors: {
    frame: '#c0c0c0',
    trim: '#d4af37',
    leftWin: '#1a365d',
    leftLattice: '#ffd700',
    rightWin: '#fefcbf',
    rightLattice: '#744210',
  },
};

export const SIMULATED_GARDEN_DOOR_DESCRIPTION = {
  name: 'Simulated Garden Sliding Door',
  style: 'Bi-parting Sliding',
  material: 'Steel & Brass frames with Ethiopian and Japanese House windows',
  description:
    'A beautifully crafted bi-parting sliding door featuring traditional Ethiopian cross lattice patterns on the left panel, and a Japanese Shoji paper screen lattice pattern on the right panel.',
};

export const SimulatedGardenSoundSynthesizer = {
  playOpen: playSimulatedGardenSlidingDoorOpenAction,
  playClose: playSimulatedGardenSlidingDoorCloseAction,
};

export interface SimulatedGardenDoorProps {
  x: number;
  y: number;
  width: number;
  height: number;
  openProgress: number; // 0 to 1
}

export const renderSimulatedGardenDoors = (
  ctx: CanvasRenderingContext2D,
  props: SimulatedGardenDoorProps
) => {
  const { x, y, width, height, openProgress } = props;
  const { colors } = SIMULATED_GARDEN_DOOR_DIMENSIONS;

  const panelWidth = width / 2;
  const leftOffset = -panelWidth * openProgress;
  const rightOffset = panelWidth * openProgress;
  const doorOpacity = Math.max(0, 1 - openProgress * 0.85);

  ctx.save();
  ctx.strokeStyle = colors.frame;
  ctx.lineWidth = Math.max(4, width * 0.02);
  ctx.strokeRect(x, y, width, height);

  ctx.fillStyle = '#000000';
  ctx.fillRect(x, y, width, height);

  if (doorOpacity > 0.02) {
    ctx.globalAlpha = doorOpacity;

    const lDoorX = x + leftOffset;
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(lDoorX, y, panelWidth, height);
    ctx.strokeStyle = colors.trim;
    ctx.lineWidth = 3;
    ctx.strokeRect(lDoorX, y, panelWidth, height);

    const winMargin = 8;
    const winW = panelWidth - winMargin * 2;
    const winH = height * 0.45;
    const lWinX = lDoorX + winMargin;
    const lWinY = y + winMargin;

    ctx.fillStyle = colors.leftWin;
    ctx.fillRect(lWinX, lWinY, winW, winH);
    ctx.strokeStyle = colors.leftLattice;
    ctx.strokeRect(lWinX, lWinY, winW, winH);

    ctx.beginPath();
    ctx.moveTo(lWinX + winW / 2, lWinY);
    ctx.lineTo(lWinX + winW / 2, lWinY + winH);
    ctx.moveTo(lWinX, lWinY + winH / 2);
    ctx.lineTo(lWinX + winW, lWinY + winH / 2);
    ctx.stroke();

    const rDoorX = x + panelWidth + rightOffset;
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(rDoorX, y, panelWidth, height);
    ctx.strokeStyle = colors.trim;
    ctx.lineWidth = 3;
    ctx.strokeRect(rDoorX, y, panelWidth, height);

    const rWinX = rDoorX + winMargin;
    const rWinY = y + winMargin;

    ctx.fillStyle = colors.rightWin;
    ctx.fillRect(rWinX, rWinY, winW, winH);
    ctx.strokeStyle = colors.rightLattice;
    ctx.strokeRect(rWinX, rWinY, winW, winH);

    ctx.beginPath();
    for (let g = 1; g < 4; g++) {
      ctx.moveTo(rWinX + (winW / 4) * g, rWinY);
      ctx.lineTo(rWinX + (winW / 4) * g, rWinY + winH);
      ctx.moveTo(rWinX, rWinY + (winH / 4) * g);
      ctx.lineTo(rWinX + winW, rWinY + (winH / 4) * g);
    }
    ctx.stroke();
  }
  ctx.restore();
};

export const SimulatedGardenSlidingDoors = {
  description: SIMULATED_GARDEN_DOOR_DESCRIPTION,
  dimensions: SIMULATED_GARDEN_DOOR_DIMENSIONS,
  render: renderSimulatedGardenDoors,
  sound: SimulatedGardenSoundSynthesizer,
  totalWidthFeet: SIMULATED_GARDEN_DOOR_DIMENSIONS.totalWidthFeet,
  heightFeet: SIMULATED_GARDEN_DOOR_DIMENSIONS.heightFeet,
  panelWidthFeet: SIMULATED_GARDEN_DOOR_DIMENSIONS.panelWidthFeet,
  playOpenSound: SimulatedGardenSoundSynthesizer.playOpen,
  playCloseSound: SimulatedGardenSoundSynthesizer.playClose,
};

export default SimulatedGardenSlidingDoors;
