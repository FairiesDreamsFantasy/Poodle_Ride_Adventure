/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { GameState } from '@/src/System/Engine/Core/Types';
import { computeOlgaNonElegantMotion } from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Animations/OlgaAnimationSystem';
import {
  getCachedLocalLinearGradient,
  getCachedLocalRadialGradient,
} from '@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache';

/**
 * PRISCILLA RIDER RENDERER: DISTINCT POV & RIDER VISUALS
 * This file contains the drawing routines for Priscilla riding Olga-Olivia,
 * completely separate from the Fairy-Rider & Abigay Rose Kone visuals.
 * No Babylonian shortcuts, but fully honoring the chaotic, vain, and non-elegant Babylonian theme.
 */

// Simple helper for generating static-looking mottled fur texture
const MOTTLED_TEXTURE_OFFSETS_X = [
  -30, 20, -50, 45, -15, 35, -25, 10, -40, 5, 25, -5, -35, 15, -45, 30, -20, 40, -10, 50
];
const MOTTLED_TEXTURE_OFFSETS_Y = [
  -10, 25, 40, -35, -15, 20, 30, -45, -5, -20, 15, 45, -30, 10, 5, -25, -40, 35, 20, -15
];

const PRISCILLA_HAND_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#ffe4c4'], [1, '#ebd0b0']];
const OLGA_POV_BODY_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#555555'], [1, '#333333']];
const OLGA_POV_NECK_STOPS: readonly [readonly [number, string], readonly [number, string], readonly [number, string]] = [
  [0, '#3a3a3a'],
  [0.5, '#505050'],
  [1, '#3a3a3a'],
];
const OLGA_POV_HEAD_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#5a5a5a'], [1, '#404040']];
const OLGA_RIDER_FRONT_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#505050'], [1, '#333333']];
const OLGA_RIDER_BACK_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#484848'], [1, '#2b2b2b']];
const OLGA_RIDER_HEAD_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#555555'], [1, '#3c3c3c']];

const RIDER_SPIKE_COS: number[] = [];
const RIDER_SPIKE_SIN: number[] = [];
for (let deg = 0; deg < 360; deg += 30) {
  const rad = (deg * Math.PI) / 180;
  RIDER_SPIKE_COS.push(Math.cos(rad));
  RIDER_SPIKE_SIN.push(Math.sin(rad));
}

/**
 * Draws Priscilla's black jeans and yellow shoes sticking out under her vanity dress.
 */
export function drawPriscillaJeansAndShoes(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  bottomY: number,
  leanOffset: number
) {
  // Black jeans legs stretching down
  ctx.fillStyle = "#111111"; // Black jeans
  ctx.beginPath();
  ctx.ellipse(centerX - 35, bottomY - 32 + leanOffset, 11, 25, Math.PI / 15, 0, Math.PI * 2);
  ctx.ellipse(centerX + 35, bottomY - 32 + leanOffset, 11, 25, -Math.PI / 15, 0, Math.PI * 2);
  ctx.fill();

  // Yellow shoes
  ctx.fillStyle = "#f39c12"; // Yellow shoes matching her theme
  ctx.strokeStyle = "#b77c0f";
  ctx.lineWidth = 1.5;

  // Left Shoe
  ctx.beginPath();
  ctx.ellipse(centerX - 38, bottomY - 8 + leanOffset, 16, 7, Math.PI / 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right Shoe
  ctx.beginPath();
  ctx.ellipse(centerX + 38, bottomY - 8 + leanOffset, 16, 7, -Math.PI / 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Draws Priscilla's elegant vanity dress skirt draped over Olga-Olivia's back.
 * Styled in high-contrast yellow with gray and purple borders, and slanted brown stripes.
 */
export function drawPriscillaDressSkirt(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  bottomY: number,
  leanOffset: number
) {
  ctx.save();

  ctx.beginPath();
  ctx.moveTo(centerX - 24, bottomY - 142 + leanOffset);
  ctx.bezierCurveTo(
    centerX - 75, bottomY - 115 + leanOffset,
    centerX - 92, bottomY - 82 + leanOffset,
    centerX - 88, bottomY - 48 + leanOffset
  );
  ctx.bezierCurveTo(
    centerX - 45, bottomY - 40 + leanOffset,
    centerX + 45, bottomY - 40 + leanOffset,
    centerX + 88, bottomY - 48 + leanOffset
  );
  ctx.bezierCurveTo(
    centerX + 92, bottomY - 82 + leanOffset,
    centerX + 75, bottomY - 115 + leanOffset,
    centerX + 24, bottomY - 142 + leanOffset
  );
  ctx.closePath();

  // Fill base color: Rich Yellow vanity dress color
  ctx.fillStyle = "#ffd54f"; // Bright golden yellow
  ctx.fill();

  // Clip to the skirt path to draw slanted brown stripes (batched into 1 stroke)
  ctx.save();
  ctx.clip();

  ctx.strokeStyle = "#5d4037"; // Slanted brown lines
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const yTop = bottomY - 200 + leanOffset;
  const yBot = bottomY - 20 + leanOffset;
  for (let xOffset = -180; xOffset < 180; xOffset += 24) {
    ctx.moveTo(centerX + xOffset - 40, yTop);
    ctx.lineTo(centerX + xOffset + 40, yBot);
  }
  ctx.stroke();

  ctx.restore(); // Exit clipping region

  // Gray and Purple Borders at the bottom hem curve
  ctx.lineWidth = 3.5;

  // Gray hem border
  ctx.strokeStyle = "#7f8c8d"; // Gray line
  ctx.beginPath();
  ctx.moveTo(centerX - 87, bottomY - 51 + leanOffset);
  ctx.bezierCurveTo(
    centerX - 45, bottomY - 43 + leanOffset,
    centerX + 45, bottomY - 43 + leanOffset,
    centerX + 87, bottomY - 51 + leanOffset
  );
  ctx.stroke();

  // Purple hem border (placed slightly below gray border)
  ctx.strokeStyle = "#7b1fa2"; // Purple line
  ctx.beginPath();
  ctx.moveTo(centerX - 88, bottomY - 48 + leanOffset);
  ctx.bezierCurveTo(
    centerX - 45, bottomY - 40 + leanOffset,
    centerX + 45, bottomY - 40 + leanOffset,
    centerX + 88, bottomY - 48 + leanOffset
  );
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws Priscilla's POV arms and hands (Yellow vanity dress sleeves with gray/purple accents, biscuit skin hands)
 */
export function drawPriscillaPOVHands(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  isGraspingCollar: boolean,
  isPetting: boolean = false,
  lastPetTime: number = 0,
  time: number = 0
) {
  let leftHandY = isGraspingCollar ? centerY - 90 : centerY + 60;
  const rightHandY = isGraspingCollar ? centerY - 90 : centerY + 60;

  if (isPetting) {
    const petDuration = 0.8;
    const elapsedTime = Math.max(0, time - (lastPetTime / 1000));
    const progress = Math.min(elapsedTime / petDuration, 1);
    const startY = leftHandY;
    const peakY = centerY - 180; // Behind ears level for Olga-Olivia
    const strokeEndY = centerY - 90;

    if (progress < 0.25) {
      leftHandY = startY + (peakY - startY) * (progress / 0.25);
    } else {
      const strokeProgress = (progress - 0.25) / 0.75;
      leftHandY = peakY + (strokeEndY - peakY) * strokeProgress;
    }
  }

  // Shaded biscuit skin hands (#ffe4c4) using cached local radial gradient
  const handGrad = getCachedLocalRadialGradient(
    ctx,
    'priscilla|hand_skin',
    -3, -5, 5,
    0, 0, 25,
    PRISCILLA_HAND_STOPS
  );

  // Left Arm
  ctx.save();
  ctx.translate(centerX - 87, leftHandY + 25);
  ctx.fillStyle = handGrad;
  ctx.fillRect(-21, -25, 40, 100);
  ctx.restore();

  // Right Arm
  ctx.save();
  ctx.translate(centerX + 88, rightHandY + 25);
  ctx.fillStyle = handGrad;
  ctx.fillRect(-20, -25, 40, 100);
  ctx.restore();

  // Yellow Vanity Dress Sleeves with slanted brown lines
  const sleeveWidth = 60;
  const sleeveHeight = 150;

  // Left Sleeve
  ctx.save();
  ctx.beginPath();
  ctx.rect(centerX - 118, leftHandY + 45, sleeveWidth, sleeveHeight);
  ctx.clip();
  ctx.fillStyle = "#ffd54f"; // Yellow base
  ctx.fill();
  ctx.strokeStyle = "#5d4037";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let offset = -40; offset < 100; offset += 20) {
    ctx.moveTo(centerX - 118 + offset - 20, leftHandY + 40);
    ctx.lineTo(centerX - 118 + offset + 20, leftHandY + 200);
  }
  ctx.stroke();
  ctx.restore();

  // Right Sleeve
  ctx.save();
  ctx.beginPath();
  ctx.rect(centerX + 58, rightHandY + 45, sleeveWidth, sleeveHeight);
  ctx.clip();
  ctx.fillStyle = "#ffd54f"; // Yellow base
  ctx.fill();
  ctx.strokeStyle = "#5d4037";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let offset = -40; offset < 100; offset += 20) {
    ctx.moveTo(centerX + 58 + offset - 20, rightHandY + 40);
    ctx.lineTo(centerX + 58 + offset + 20, rightHandY + 200);
  }
  ctx.stroke();
  ctx.restore();

  // Gray and Purple Border lines at the cuff hems of the sleeves (batched per color)
  ctx.lineWidth = 3;

  ctx.strokeStyle = "#7f8c8d"; // Gray border
  ctx.beginPath();
  ctx.moveTo(centerX - 118, leftHandY + 47);
  ctx.lineTo(centerX - 58, leftHandY + 47);
  ctx.moveTo(centerX + 58, rightHandY + 47);
  ctx.lineTo(centerX + 118, rightHandY + 47);
  ctx.stroke();

  ctx.strokeStyle = "#7b1fa2"; // Purple border
  ctx.beginPath();
  ctx.moveTo(centerX - 118, leftHandY + 50);
  ctx.lineTo(centerX - 58, leftHandY + 50);
  ctx.moveTo(centerX + 58, rightHandY + 50);
  ctx.lineTo(centerX + 118, rightHandY + 50);
  ctx.stroke();

  // Static/irregular stitch lines for sleeves (Babylonian/un-elegant, batched)
  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 2; i++) {
    ctx.moveTo(centerX - 110 + i * 15, leftHandY + 55);
    ctx.lineTo(centerX - 110 + i * 15, leftHandY + 180);
    ctx.moveTo(centerX + 75 + i * 15, rightHandY + 55);
    ctx.lineTo(centerX + 75 + i * 15, rightHandY + 180);
  }
  ctx.stroke();
}

/**
 * Draws Olga-Olivia from Priscilla's First Person POV
 */
export function drawPriscillaPOV(
  ctx: CanvasRenderingContext2D,
  GAME_WIDTH: number,
  GAME_HEIGHT: number,
  isJumping: boolean,
  isLeaning: boolean,
  isGraspingCollar: boolean,
  time: number,
  isPetting: boolean = false,
  lastPetTime: number = 0,
  isRunningJump: boolean = false,
  movementMode: string = 'Walk'
) {
  ctx.save();
  const centerX = GAME_WIDTH / 2;
  const motion = computeOlgaNonElegantMotion(time, movementMode, isJumping, isRunningJump, isLeaning);
  const bobbingOffset = motion.bobOffsetY;

  const centerY = GAME_HEIGHT - 90 + motion.jumpOffsetY + (isLeaning ? 40 : 0);
  const poodleYOffset = motion.jumpOffsetY + bobbingOffset;

  if (isJumping) {
    ctx.translate(centerX, centerY + 45 + poodleYOffset);
    ctx.rotate(motion.jumpPitchRad * 0.65);
    ctx.scale(motion.bodyScaleX, motion.bodyScaleY);
    ctx.translate(-centerX, -(centerY + 45 + poodleYOffset));
  }

  // 1. Olga-Olivia body sphere (Mottled Dark Grey, cached local radial gradient)
  const breathing = Math.sin(time * 4) * 3; // Chaotic/fast breathing
  const bodyCenterY = centerY + 45 + poodleYOffset;
  const bodyGrad = getCachedLocalRadialGradient(
    ctx,
    'olga_pov|body',
    -20, -15, 10,
    0, 0, 100,
    OLGA_POV_BODY_STOPS
  );
  ctx.save();
  ctx.translate(centerX, bodyCenterY);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 90 + breathing * 0.4, 75 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Draw mottled static speckles on her body (coarse texture)
  ctx.fillStyle = "rgba(10, 10, 10, 0.45)";
  for (let i = 0; i < MOTTLED_TEXTURE_OFFSETS_X.length; i++) {
    const px = centerX + MOTTLED_TEXTURE_OFFSETS_X[i] * 1.5;
    const py = bodyCenterY + MOTTLED_TEXTURE_OFFSETS_Y[i] * 1.2;
    ctx.fillRect(px, py, 3, 3);
  }

  // 2. Neck & Head (cached local linear gradient)
  const neckWidth = 65;
  const neckTopY = centerY - 130 + poodleYOffset;
  const neckGrad = getCachedLocalLinearGradient(
    ctx,
    'olga_pov|neck',
    -neckWidth / 2, 0,
    neckWidth / 2, 0,
    OLGA_POV_NECK_STOPS
  );
  ctx.save();
  ctx.translate(centerX, neckTopY);
  ctx.fillStyle = neckGrad;
  ctx.fillRect(-neckWidth / 2, 0, neckWidth, 90);
  ctx.restore();

  // Head (Mottled dark grey, slightly smaller than Abigay, standing around 4ft)
  const headRadius = 65;
  const headY = centerY - 165 + poodleYOffset + motion.headDipOffsetY;
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'olga_pov|head',
    -15, -10, 5,
    0, 0, headRadius,
    OLGA_POV_HEAD_STOPS
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Shorter "Babylonian Static" hair strands surrounding the head (batched into 1 stroke)
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 2.5;
  const headHairSway = Math.sin(time * 5) * 0.08;
  ctx.beginPath();
  for (let i = 0; i < 360; i += 24) {
    const angle = (i * Math.PI / 180) + headHairSway;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    ctx.moveTo(centerX + ca * headRadius, headY + sa * headRadius);
    ctx.lineTo(centerX + ca * (headRadius + 14), headY + sa * (headRadius + 14));
  }
  ctx.stroke();

  // 3. Eyebrows (Easy to see, thick, dark, and slightly furrowed/vain, batched)
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3.5;
  const browOffset = isPetting ? -2 : 0;
  ctx.beginPath();
  ctx.moveTo(centerX - 28, headY - 18 + browOffset);
  ctx.lineTo(centerX - 10, headY - 22 + browOffset);
  ctx.moveTo(centerX + 10, headY - 22 + browOffset);
  ctx.lineTo(centerX + 28, headY - 18 + browOffset);
  ctx.stroke();

  // Eyes (Simple dark eyes)
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(centerX - 18, headY - 5, 6, 0, Math.PI * 2);
  ctx.arc(centerX + 18, headY - 5, 6, 0, Math.PI * 2);
  ctx.fill();

  // Eye reflection (Dull highlight)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.arc(centerX - 16, headY - 7, 2, 0, Math.PI * 2);
  ctx.arc(centerX + 20, headY - 7, 2, 0, Math.PI * 2);
  ctx.fill();

  // 4. Wet Nose (Standardization C: Cold and Wet Nose)
  const noseY = headY + 15;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(centerX, noseY, 11, 0, Math.PI * 2);
  ctx.fill();

  // Large gloss highlight for the wetness
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(centerX - 3, noseY - 3, 4, 0, Math.PI * 2);
  ctx.fill();

  // 5. Dull Gray Collar & Charm (Charm is absent of shine - Pure Babylonian style)
  const collarY = centerY - 80 + poodleYOffset;
  ctx.fillStyle = '#3a3a3a'; // Dull, dark gray collar
  ctx.fillRect(centerX - 35, collarY, 70, 18);

  // Dull Gray Charm (Absent of shine, simple flat geometry)
  const charmY = collarY + 23;
  ctx.fillStyle = '#666666';
  ctx.fillRect(centerX - 8, charmY - 5, 16, 16);
  ctx.strokeStyle = '#444444';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(centerX - 8, charmY - 5, 16, 16);

  // 6. Draw Priscilla's hands/arms in POV
  drawPriscillaPOVHands(ctx, centerX, centerY, isGraspingCollar, isPetting, lastPetTime, time);

  ctx.restore();
}

/**
 * Draws Priscilla riding Olga-Olivia from 3rd-person Rider's View (Side/Rear POV)
 */
export function drawPriscillaRiderView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLeaning: boolean,
  isGraspingCollar: boolean,
  time: number,
  isPetting: boolean = false,
  lastPetTime: number = 0,
  isJumping: boolean = false,
  isRunningJump: boolean = false,
  movementMode: string = 'Walk'
) {
  const centerX = width / 2;
  const bottomY = height - 50;

  ctx.save();

  const motion = computeOlgaNonElegantMotion(time, movementMode, isJumping, isRunningJump, isLeaning);
  const bobbingOffset = motion.bobOffsetY;

  const leanOffset = isLeaning ? 40 : 0;
  const poodleYOffset = bobbingOffset + motion.jumpOffsetY;
  const riderYOffset = leanOffset + bobbingOffset + motion.jumpOffsetY;

  if (isJumping) {
    ctx.translate(centerX, bottomY - 120 + poodleYOffset);
    ctx.rotate(motion.jumpPitchRad);
    ctx.scale(motion.bodyScaleX, motion.bodyScaleY);
    ctx.translate(-centerX, -(bottomY - 120 + poodleYOffset));
  }

  // 1. Olga-Olivia's Body (Two mottled dark grey spheres, cached local gradients)
  const breathing = Math.sin(time * 4) * 4;

  // Front body sphere
  const frontY = bottomY - 130 + poodleYOffset;
  const frontGrad = getCachedLocalRadialGradient(
    ctx,
    'olga_rider|front',
    -30, -10, 15,
    0, 0, 110,
    OLGA_RIDER_FRONT_STOPS
  );
  ctx.save();
  ctx.translate(centerX, frontY);
  ctx.fillStyle = frontGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 95 + breathing * 0.4, 85 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rear body sphere
  const backY = bottomY - 100 + poodleYOffset;
  const backGrad = getCachedLocalRadialGradient(
    ctx,
    'olga_rider|back',
    -20, -10, 15,
    0, 0, 100,
    OLGA_RIDER_BACK_STOPS
  );
  ctx.save();
  ctx.translate(centerX, backY);
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 85 + breathing * 0.35, 75 + breathing * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Mottled dark grey skin details and static hair dashes (40 strokes batched into 1)
  ctx.strokeStyle = "rgba(15, 15, 15, 0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 40; i++) {
    const idx = i % 20;
    const lx = centerX + MOTTLED_TEXTURE_OFFSETS_X[idx] * 1.6;
    const ly = bottomY + (i < 20 ? -130 : -100) + poodleYOffset + MOTTLED_TEXTURE_OFFSETS_Y[idx] * 1.1;
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + 4, ly + 4);
  }
  ctx.stroke();

  // 2. Draw black jeans legs and yellow shoes beneath her dress hem
  drawPriscillaJeansAndShoes(ctx, centerX, bottomY, riderYOffset);

  // 3. Draw Priscilla's dress bodice (Yellow, with slanted brown stripes, gray/purple border at neck/belt)
  const riderY = bottomY - 175 + riderYOffset;
  const riderWidth = 65;
  const riderHeight = 85;

  // Bodice outline
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(centerX, riderY, riderWidth / 2, riderHeight / 2, 0, 0, Math.PI * 2);
  ctx.clip();

  // Fill yellow bodice
  ctx.fillStyle = "#ffd54f";
  ctx.fill();

  // Slanted brown stripes on bodice (batched into 1 stroke)
  ctx.strokeStyle = "#5d4037";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let sx = -40; sx < 80; sx += 18) {
    ctx.moveTo(centerX + sx - 15, riderY - 50);
    ctx.lineTo(centerX + sx + 15, riderY + 50);
  }
  ctx.stroke();
  ctx.restore();

  // Waist belt / border with purple and gray borders
  ctx.fillStyle = "#7f8c8d"; // Gray line
  ctx.fillRect(centerX - 24, riderY + 15, 48, 3);
  ctx.fillStyle = "#7b1fa2"; // Purple line
  ctx.fillRect(centerX - 24, riderY + 18, 48, 3);

  // Priscilla's Head (Back/Side view - Biscuit skin tone)
  ctx.fillStyle = "#ffe4c4";
  ctx.beginPath();
  ctx.arc(centerX, riderY - 55, 18, 0, Math.PI * 2);
  ctx.fill();

  // Brown bob cut hair ("Karen bob hair")
  ctx.fillStyle = "#5d4037"; // Rich Brown hair
  ctx.beginPath();
  ctx.arc(centerX, riderY - 58, 22, Math.PI, 0, false);
  ctx.lineTo(centerX + 26, riderY - 42);
  ctx.lineTo(centerX + 18, riderY - 38);
  ctx.quadraticCurveTo(centerX, riderY - 48, centerX - 18, riderY - 38);
  ctx.lineTo(centerX - 26, riderY - 42);
  ctx.closePath();
  ctx.fill();

  // Highlight stroke on the bob cut to show the layered feathered look
  ctx.strokeStyle = "#8d6e63";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(centerX - 10, riderY - 74);
  ctx.quadraticCurveTo(centerX, riderY - 71, centerX + 10, riderY - 74);
  ctx.stroke();

  // Vanity dress skirt drawing (representing her yellow vanity dress skirt draped over Olga-Olivia)
  drawPriscillaDressSkirt(ctx, centerX, bottomY, riderYOffset);

  // 4. Olga-Olivia's Head at Front (Un-elegant proportions, 4 feet high, cached local radial gradient)
  const headY = bottomY - 260 + poodleYOffset + motion.headDipOffsetY;
  const headRadius = 55;
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'olga_rider|head',
    -10, -10, 5,
    0, 0, headRadius,
    OLGA_RIDER_HEAD_STOPS
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hard spikes (static hair, batched into 1 stroke)
  ctx.strokeStyle = '#2d2d2d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < RIDER_SPIKE_COS.length; i++) {
    const cx = RIDER_SPIKE_COS[i];
    const sy = RIDER_SPIKE_SIN[i];
    ctx.moveTo(centerX + cx * headRadius, headY + sy * headRadius);
    ctx.lineTo(centerX + cx * (headRadius + 12), headY + sy * (headRadius + 12));
  }
  ctx.stroke();

  // Thick eyebrows (Easy to see)
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(centerX - 22, headY - 15); ctx.lineTo(centerX - 6, headY - 18);
  ctx.moveTo(centerX + 6, headY - 18); ctx.lineTo(centerX + 22, headY - 15);
  ctx.stroke();

  // Wet black nose (Standardization C)
  const noseY = headY + 18;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.arc(centerX, noseY, 10, 0, Math.PI * 2);
  ctx.fill();

  // Shine highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.arc(centerX - 3, noseY - 3, 3, 0, Math.PI * 2);
  ctx.fill();

  // Dull gray collar & dull charm
  const collarY = bottomY - 185 + poodleYOffset;
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(centerX - 30, collarY, 60, 16);

  const charmY = collarY + 22;
  ctx.fillStyle = '#666666';
  ctx.fillRect(centerX - 7, charmY - 4, 14, 14);

  // 5. Short non-elegant tail (No ball tip, standard thin straight-ish tail)
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX + 80, bottomY - 100 + poodleYOffset);
  const tailSway = Math.sin(time * 6) * 12;
  ctx.quadraticCurveTo(centerX + 110, bottomY - 120 + poodleYOffset, centerX + 125, bottomY - 150 + tailSway + poodleYOffset);
  ctx.stroke();

  ctx.restore();
}

