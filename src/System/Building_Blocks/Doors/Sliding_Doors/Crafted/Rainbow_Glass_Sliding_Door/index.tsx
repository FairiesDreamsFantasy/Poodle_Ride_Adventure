/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Building_Blocks/Doors/Sliding_Doors/Crafted/Rainbow_Glass_Sliding_Door/index.tsx
 * Finalized, Flattened Crafted Rainbow Glass Sliding Door Module.
 */
import {
  playRainbowGlassSlidingDoorOpenAction,
  playRainbowGlassSlidingDoorCloseAction,
} from '@/src/System/Sound/SFX/Category/Building_Blocks/Doors/Sliding_Door/Crafted/Rainbow_Glass_Sliding_Door';

export const RAINBOW_GLASS_DOOR_DIMENSIONS = {
  totalWidthFeet: 20,
  heightFeet: 20,
  panelWidthFeet: 10,
  duration: 0.6,
  baseFrequency: 140,
  colors: {
    frame: '#ff00ff',
    rainbow: ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#8b00ff'],
  },
};

export const RAINBOW_GLASS_DOOR_DESCRIPTION = {
  name: 'Rainbow Glass Sliding Door',
  style: 'Bi-parting Sliding',
  material: 'Magenta Steel, 7-Color Rainbow Glass',
  description:
    'A gorgeous bi-parting sliding door featuring vibrant 7-color rainbow stained glass paneling enclosed in high-contrast magenta steel trims.',
};

export const RainbowGlassSoundSynthesizer = {
  playOpen: playRainbowGlassSlidingDoorOpenAction,
  playClose: playRainbowGlassSlidingDoorCloseAction,
};

export interface RainbowSlidingDoorProps {
  x: number;
  y: number;
  width: number;
  height: number;
  openProgress: number; // 0 = closed, 1 = fully open in wall
  frameColor?: string;
  glassColor?: string;
  alpha?: number;
}

export const renderRainbowSlidingDoors = (
  ctx: CanvasRenderingContext2D,
  props: RainbowSlidingDoorProps
) => {
  const {
    x,
    y,
    width,
    height,
    openProgress,
    frameColor = RAINBOW_GLASS_DOOR_DIMENSIONS.colors.frame,
    glassColor,
    alpha = 0.6,
  } = props;
  const { colors } = RAINBOW_GLASS_DOOR_DIMENSIONS;

  const panelWidth = width / 2;
  const leftOffset = -panelWidth * openProgress;
  const rightOffset = panelWidth * openProgress;
  const doorOpacity = Math.max(0, 1 - openProgress * 0.9);

  ctx.save();
  ctx.strokeStyle = frameColor;
  ctx.lineWidth = Math.max(4, width * 0.02);
  ctx.strokeRect(x, y, width, height);

  ctx.fillStyle = '#000000';
  ctx.fillRect(x, y, width, height);

  if (doorOpacity > 0.02) {
    ctx.globalAlpha = alpha * doorOpacity;

    const leftPanelX = x + leftOffset;
    if (glassColor) {
      ctx.fillStyle = glassColor;
    } else {
      const leftGrad = ctx.createLinearGradient(leftPanelX, y, leftPanelX + panelWidth, y + height);
      colors.rainbow.forEach((c, idx) => {
        leftGrad.addColorStop(idx / (colors.rainbow.length - 1), c);
      });
      ctx.fillStyle = leftGrad;
    }
    ctx.fillRect(leftPanelX, y, panelWidth, height);
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(leftPanelX, y, panelWidth, height);
    ctx.fillStyle = frameColor;
    ctx.fillRect(leftPanelX + panelWidth - 6, y + height * 0.4, 4, height * 0.2);

    const rightPanelX = x + panelWidth + rightOffset;
    if (glassColor) {
      ctx.fillStyle = glassColor;
    } else {
      const rightGrad = ctx.createLinearGradient(rightPanelX, y, rightPanelX + panelWidth, y + height);
      colors.rainbow.forEach((c, idx) => {
        rightGrad.addColorStop(idx / (colors.rainbow.length - 1), c);
      });
      ctx.fillStyle = rightGrad;
    }
    ctx.fillRect(rightPanelX, y, panelWidth, height);
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(rightPanelX, y, panelWidth, height);
    ctx.fillStyle = frameColor;
    ctx.fillRect(rightPanelX + 2, y + height * 0.4, 4, height * 0.2);
  }
  ctx.restore();
};

export const RainbowGlassSlidingDoors = {
  description: RAINBOW_GLASS_DOOR_DESCRIPTION,
  dimensions: RAINBOW_GLASS_DOOR_DIMENSIONS,
  render: renderRainbowSlidingDoors,
  sound: RainbowGlassSoundSynthesizer,
  totalWidthFeet: RAINBOW_GLASS_DOOR_DIMENSIONS.totalWidthFeet,
  heightFeet: RAINBOW_GLASS_DOOR_DIMENSIONS.heightFeet,
  panelWidthFeet: RAINBOW_GLASS_DOOR_DIMENSIONS.panelWidthFeet,
  playOpenSound: RainbowGlassSoundSynthesizer.playOpen,
  playCloseSound: RainbowGlassSoundSynthesizer.playClose,
};

export default RainbowGlassSlidingDoors;
