/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Blue_Sliding_Doors/index.tsx
 * Finalized, Flattened Crafted Blue Sliding Doors Module.
 */
import {
  playBlueDoorOpenAction,
  playBlueDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Blue_Door';

export const BLUE_DOOR_DIMENSIONS = {
  totalWidthFeet: 20,
  heightFeet: 20,
  panelWidthFeet: 10,
  duration: 0.7,
  baseFrequency: 120,
  colors: {
    door: '#0044cc',
    accent: '#ffd700',
  },
};

export const BLUE_DOOR_DESCRIPTION = {
  name: 'Blue Sliding Doors',
  style: 'Bi-parting Sliding',
  material: 'Deep Royal Blue Hardwood/Steel with Gold Trim',
  description:
    'Massive 20-foot wide bi-parting royal blue sliding doors accented with polished gold/brass moldings and recessed panel trims.',
};

export const BlueDoorSoundSynthesizer = {
  playOpen: playBlueDoorOpenAction,
  playClose: playBlueDoorCloseAction,
};

export interface BlueSlidingDoorProps {
  x: number;
  y: number;
  width: number;
  height: number;
  openProgress: number; // 0 to 1
  doorColor?: string;
  accentColor?: string;
}

export const renderBlueSlidingDoors = (
  ctx: CanvasRenderingContext2D,
  props: BlueSlidingDoorProps
) => {
  const {
    x,
    y,
    width,
    height,
    openProgress,
    doorColor = BLUE_DOOR_DIMENSIONS.colors.door,
    accentColor = BLUE_DOOR_DIMENSIONS.colors.accent,
  } = props;

  const panelWidth = width / 2;
  const leftOffset = -panelWidth * openProgress;
  const rightOffset = panelWidth * openProgress;
  const doorOpacity = Math.max(0, 1 - openProgress * 0.9);

  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(4, width * 0.02);
  ctx.strokeRect(x, y, width, height);

  ctx.fillStyle = '#000000';
  ctx.fillRect(x, y, width, height);

  if (doorOpacity > 0.02) {
    ctx.globalAlpha = doorOpacity;

    const leftPanelX = x + leftOffset;
    const lGrad = ctx.createLinearGradient(leftPanelX, y, leftPanelX + panelWidth, y);
    lGrad.addColorStop(0, '#002266');
    lGrad.addColorStop(0.5, doorColor);
    lGrad.addColorStop(1, '#001a4d');

    ctx.fillStyle = lGrad;
    ctx.fillRect(leftPanelX, y, panelWidth, height);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(leftPanelX, y, panelWidth, height);
    ctx.strokeRect(leftPanelX + 6, y + 8, panelWidth - 12, height * 0.4);
    ctx.strokeRect(leftPanelX + 6, y + height * 0.5 + 4, panelWidth - 12, height * 0.42);
    ctx.fillStyle = accentColor;
    ctx.fillRect(leftPanelX + panelWidth - 8, y + height * 0.45, 5, height * 0.12);

    const rightPanelX = x + panelWidth + rightOffset;
    const rGrad = ctx.createLinearGradient(rightPanelX, y, rightPanelX + panelWidth, y);
    rGrad.addColorStop(0, '#001a4d');
    rGrad.addColorStop(0.5, doorColor);
    rGrad.addColorStop(1, '#002266');

    ctx.fillStyle = rGrad;
    ctx.fillRect(rightPanelX, y, panelWidth, height);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(rightPanelX, y, panelWidth, height);
    ctx.strokeRect(rightPanelX + 6, y + 8, panelWidth - 12, height * 0.4);
    ctx.strokeRect(rightPanelX + 6, y + height * 0.5 + 4, panelWidth - 12, height * 0.42);
    ctx.fillStyle = accentColor;
    ctx.fillRect(rightPanelX + 3, y + height * 0.45, 5, height * 0.12);
  }
  ctx.restore();
};

export const BlueSlidingDoors = {
  description: BLUE_DOOR_DESCRIPTION,
  dimensions: BLUE_DOOR_DIMENSIONS,
  render: renderBlueSlidingDoors,
  sound: BlueDoorSoundSynthesizer,
  totalWidthFeet: BLUE_DOOR_DIMENSIONS.totalWidthFeet,
  heightFeet: BLUE_DOOR_DIMENSIONS.heightFeet,
  panelWidthFeet: BLUE_DOOR_DIMENSIONS.panelWidthFeet,
  primaryColor: BLUE_DOOR_DIMENSIONS.colors.door,
  accentColor: BLUE_DOOR_DIMENSIONS.colors.accent,
  playOpenSound: BlueDoorSoundSynthesizer.playOpen,
  playCloseSound: BlueDoorSoundSynthesizer.playClose,
};

export default BlueSlidingDoors;
