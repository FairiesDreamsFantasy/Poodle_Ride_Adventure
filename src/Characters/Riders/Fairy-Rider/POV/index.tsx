/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Rider Point of View (POV) & Calibrated Hands/Sleeves Engine
 * Preserves Fairy-Rider's exact baseline POV geometry while calibrating skin, sleeve,
 * cuff pattern, and height offsets for all Babylon-Free & Uncategorized riders.
 */
import { ABIGAY_FUR_RANDOM as FUR_RANDOM_VALUES } from '@/src/Characters/Poodles/Abigay_Rose_Kone/Animations/2-D';
import { findRiderByNameOrId } from '@/src/Characters/Riders';
import { RiderPOVSpec } from '@/src/types';

function resolveRiderPOVSpec(characterName: string = 'Fairy-Rider'): RiderPOVSpec {
  const matched = findRiderByNameOrId(characterName);
  if (matched?.povSpec) {
    return matched.povSpec;
  }
  return {
    cameraHeightOffset: 64,
    eyeLevelOffset: 3.5,
    fieldOfView: 95,
    handsSkinColor: '#3b2219',
    handsShadowColor: '#2a1811',
    sleevesColor: '#00008b',
    sleevesHighlightColor: '#0000ff',
    sleevePattern: 'solid',
  };
}

/**
 * Draws the rider's hands and sleeves from the POV perspective,
 * calibrated dynamically to the active rider's skin tone, outfit color, and sleeve motif.
 */
export function drawRiderPOV(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  isGraspingCollar: boolean,
  isPetting: boolean = false,
  lastPetTime: number = 0,
  time: number = 0,
  ridingAnimal: string = 'Abigay Rose Kone',
  characterName: string = 'Fairy-Rider'
) {
  const povSpec = resolveRiderPOVSpec(characterName);

  let leftHandY = isGraspingCollar ? centerY - 100 : centerY + 50;
  const rightHandY = isGraspingCollar ? centerY - 100 : centerY + 50;

  if (isPetting) {
    const petDuration = 0.7;
    const elapsedTime = Math.max(0, time - lastPetTime / 1000);
    const progress = Math.min(elapsedTime / petDuration, 1);

    const startY = leftHandY;
    let peakY = centerY - 280;
    let strokeEndY = centerY - 150;

    if (ridingAnimal === 'Abigail Marigold Kenyatta' || ridingAnimal === 'Dymond Daisy Qin-Reynolds') {
      peakY = centerY - 210;
      strokeEndY = centerY - 100;
    }

    if (progress < 0.2) {
      leftHandY = startY + (peakY - startY) * (progress / 0.2);
    } else {
      const strokeProgress = (progress - 0.2) / 0.8;
      leftHandY = peakY + (strokeEndY - peakY) * strokeProgress;
    }
  }

  // Calibrated Hands (3D Radial Shading)
  const leftHandGrad = ctx.createRadialGradient(
    centerX - 90,
    leftHandY + 20,
    5,
    centerX - 87,
    leftHandY + 25,
    30
  );
  leftHandGrad.addColorStop(0, povSpec.handsSkinColor);
  leftHandGrad.addColorStop(1, povSpec.handsShadowColor);

  const rightHandGrad = ctx.createRadialGradient(
    centerX + 85,
    rightHandY + 20,
    5,
    centerX + 88,
    rightHandY + 25,
    30
  );
  rightHandGrad.addColorStop(0, povSpec.handsSkinColor);
  rightHandGrad.addColorStop(1, povSpec.handsShadowColor);

  // Left Forearm & Hand
  ctx.fillStyle = leftHandGrad;
  ctx.fillRect(centerX - 110, leftHandY, 45, 110);

  // Right Forearm & Hand
  ctx.fillStyle = rightHandGrad;
  ctx.fillRect(centerX + 65, rightHandY, 45, 110);

  // Calibrated Sleeves (3D Shaded)
  const leftSleeveGrad = ctx.createLinearGradient(
    centerX - 120,
    leftHandY + 50,
    centerX - 55,
    leftHandY + 50
  );
  leftSleeveGrad.addColorStop(0, povSpec.sleevesColor);
  leftSleeveGrad.addColorStop(0.5, povSpec.sleevesHighlightColor);
  leftSleeveGrad.addColorStop(1, povSpec.sleevesColor);

  const rightSleeveGrad = ctx.createLinearGradient(
    centerX + 55,
    rightHandY + 50,
    centerX + 120,
    rightHandY + 50
  );
  rightSleeveGrad.addColorStop(0, povSpec.sleevesColor);
  rightSleeveGrad.addColorStop(0.5, povSpec.sleevesHighlightColor);
  rightSleeveGrad.addColorStop(1, povSpec.sleevesColor);

  ctx.fillStyle = leftSleeveGrad;
  ctx.fillRect(centerX - 120, leftHandY + 50, 65, 160);

  ctx.fillStyle = rightSleeveGrad;
  ctx.fillRect(centerX + 55, rightHandY + 50, 65, 160);

  // Sleeve pattern / trim motifs calibrated per rider
  const drawSleeveMotifs = (sleeveX: number, sleeveY: number) => {
    const pattern = povSpec.sleevePattern || 'solid';
    if (pattern === 'flower_accents') {
      ctx.fillStyle = povSpec.sleeveAccentColor || '#FFD700';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(sleeveX + 18 + (i % 2) * 26, sleeveY + 25 + i * 38, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pattern === 'yellow_stripes') {
      ctx.fillStyle = povSpec.sleeveAccentColor || '#FACC15';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(sleeveX, sleeveY + 18 + i * 40, 65, 8);
      }
    } else if (pattern === 'indigo_horizontal_stripes') {
      ctx.fillStyle = povSpec.sleeveAccentColor || '#4B0082';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(sleeveX, sleeveY + 14 + i * 34, 65, 9);
      }
    } else if (pattern === 'beehive_hexagons_yellow') {
      ctx.fillStyle = povSpec.sleeveAccentColor || '#FACC15';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const cx = sleeveX + 32;
        const cy = sleeveY + 26 + i * 40;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 9);
        ctx.lineTo(cx + 9, cy);
        ctx.lineTo(cx, cy + 9);
        ctx.lineTo(cx - 9, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (pattern === 'pink_apron_trim' || pattern === 'silver_moon_trim') {
      ctx.fillStyle = povSpec.sleeveAccentColor || '#F472B6';
      ctx.fillRect(sleeveX, sleeveY, 65, 14);
      ctx.fillRect(sleeveX, sleeveY + 132, 65, 8);
    } else if (pattern === 'black_stripes_rainbow_dots') {
      ctx.fillStyle = '#000000';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(sleeveX, sleeveY + 18 + i * 42, 65, 6);
      }
      const rainbow = ['#FF0000', '#FFFF00', '#00FF00', '#0000FF'];
      rainbow.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sleeveX + 16 + (i % 2) * 32, sleeveY + 34 + i * 28, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(sleeveX + 5 + i * 10, sleeveY + 10);
        ctx.lineTo(sleeveX + 5 + i * 10, sleeveY + 150);
        ctx.stroke();
      }
    }
  };

  drawSleeveMotifs(centerX - 120, leftHandY + 50);
  drawSleeveMotifs(centerX + 55, rightHandY + 50);
}

/**
 * Renders the Poodle from the player's point of view (First-person view).
 */
export function drawPoodlePOV(
  ctx: CanvasRenderingContext2D,
  GAME_WIDTH: number,
  GAME_HEIGHT: number,
  isJumping: boolean,
  isLeaning: boolean,
  isGraspingCollar: boolean,
  time: number,
  ridingAnimal: string = 'Abigay Rose Kone',
  isPetting: boolean = false,
  lastPetTime: number = 0,
  characterName: string = 'Fairy-Rider'
) {
  ctx.save();
  const povSpec = resolveRiderPOVSpec(characterName);
  // Subtle camera elevation offset based on calibrated rider stature (baseline Fairy-Rider = 64in)
  const heightCalibrationShift = ((povSpec.cameraHeightOffset - 64) / 64) * 14;

  const centerX = GAME_WIDTH / 2;
  const centerY = GAME_HEIGHT - 100 + heightCalibrationShift + (isJumping ? -50 : 0) + (isLeaning ? 50 : 0);

  const isAnninneAmelia = ridingAnimal === 'Anninne-Amelia Rose Julisus';
  const isAbigail = ridingAnimal === 'Abigail Marigold Kenyatta';
  const isDymond = ridingAnimal === 'Dymond Daisy Qin-Reynolds';
  const isClassic = ridingAnimal === 'Classic White Poodle' || ridingAnimal === 'White Poodle';

  const headScale = isLeaning ? 1.1 : 1.0;
  const headOffset = isLeaning ? 20 : 0;

  const headColor = isAnninneAmelia
    ? '#ff7b3b'
    : isAbigail
    ? '#fffaf0'
    : isDymond
    ? '#fffff0'
    : '#ffffff';
  const earColor = isAnninneAmelia
    ? '#ff8c00'
    : isAbigail
    ? '#f5deb3'
    : isDymond
    ? '#fff8dc'
    : '#f5f5f5';
  const tiaraColor = isAnninneAmelia
    ? '#ffd700'
    : isAbigail
    ? '#b76e79'
    : isDymond
    ? '#ffb6c1'
    : isClassic
    ? '#ff69b4'
    : '#c71585';
  const noseColor = isAnninneAmelia
    ? '#ff6347'
    : isDymond
    ? '#d84a7e'
    : '#ffc0cb';
  const collarColor = isAnninneAmelia
    ? '#ffd700'
    : isAbigail
    ? '#b76e79'
    : '#c71585';

  const gallopCycle = isAbigail || isDymond ? 300 : 400;
  const gallopTime = (time * 1000) % gallopCycle;
  const gallopBounce = Math.sin((gallopTime / gallopCycle) * Math.PI) * 3;
  const poodleYOffset = (isJumping ? -50 : 0) + gallopBounce;

  const breathing = Math.sin(time * 3) * 2;
  const bodyGrad = ctx.createRadialGradient(
    centerX - 30,
    centerY + 30 + poodleYOffset,
    10,
    centerX,
    centerY + 50 + poodleYOffset,
    120 + breathing
  );
  bodyGrad.addColorStop(0, headColor);
  bodyGrad.addColorStop(1, isAnninneAmelia ? '#cc4400' : isAbigail ? '#f5deb3' : '#e0e0e0');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY + 50 + poodleYOffset, 100 + breathing * 0.5, 80 + breathing * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const shimmer = Math.sin(time * 2) * 0.1 + 0.5;
  ctx.strokeStyle = `rgba(255, 255, 255, ${shimmer})`;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 40; i++) {
    const { angle, r2 } = FUR_RANDOM_VALUES[i % 100];
    ctx.beginPath();
    ctx.moveTo(centerX + Math.cos(angle) * r2, centerY + 50 + poodleYOffset + Math.sin(angle) * r2);
    ctx.lineTo(centerX + Math.cos(angle) * (r2 + 12), centerY + 50 + poodleYOffset + Math.sin(angle) * (r2 + 12));
    ctx.stroke();
  }

  const neckWidth = 80 * headScale;
  const neckGrad = ctx.createLinearGradient(
    centerX - neckWidth / 2,
    centerY - 160 + headOffset + poodleYOffset,
    centerX + neckWidth / 2,
    centerY - 160 + headOffset + poodleYOffset
  );
  neckGrad.addColorStop(0, isAnninneAmelia ? '#e65100' : '#e0e0e0');
  neckGrad.addColorStop(0.5, headColor);
  neckGrad.addColorStop(1, isAnninneAmelia ? '#e65100' : '#e0e0e0');
  ctx.fillStyle = neckGrad;
  ctx.fillRect(centerX - neckWidth / 2, centerY - 160 + headOffset + poodleYOffset, neckWidth, 110 * headScale);

  const headRadius = 85 * headScale;
  const headY = centerY - 210 + headOffset + poodleYOffset;
  const headGrad = ctx.createRadialGradient(
    centerX - 20 * headScale,
    headY - 15 * headScale,
    5 * headScale,
    centerX,
    headY,
    headRadius
  );
  headGrad.addColorStop(0, headColor);
  headGrad.addColorStop(1, isAnninneAmelia ? '#e65100' : isAbigail ? '#f5deb3' : '#f0f0f0');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(centerX, headY, headRadius, 0, Math.PI * 2);
  ctx.fill();

  const earSway = Math.sin(time * 2) * 0.05 + (isJumping ? Math.sin(time * 10) * 0.1 : 0);

  const leftEarX = centerX - 85 * headScale;
  const leftEarY = centerY - 190 + headOffset + poodleYOffset;
  const leftEarGrad = ctx.createRadialGradient(leftEarX, leftEarY, 5 * headScale, leftEarX, leftEarY, 95 * headScale);
  leftEarGrad.addColorStop(0, earColor);
  leftEarGrad.addColorStop(1, isAnninneAmelia ? '#e67e22' : '#f5f5f5');
  ctx.fillStyle = leftEarGrad;
  ctx.beginPath();
  ctx.ellipse(leftEarX, leftEarY, 40 * headScale, 90 * headScale, Math.PI / 12 + earSway, 0, Math.PI * 2);
  ctx.fill();

  const rightEarX = centerX + 85 * headScale;
  const rightEarY = centerY - 190 + headOffset + poodleYOffset;
  const rightEarGrad = ctx.createRadialGradient(rightEarX, rightEarY, 5 * headScale, rightEarX, rightEarY, 95 * headScale);
  rightEarGrad.addColorStop(0, earColor);
  rightEarGrad.addColorStop(1, isAnninneAmelia ? '#e67e22' : '#f5f5f5');
  ctx.fillStyle = rightEarGrad;
  ctx.beginPath();
  ctx.ellipse(rightEarX, rightEarY, 40 * headScale, 90 * headScale, -Math.PI / 12 - earSway, 0, Math.PI * 2);
  ctx.fill();

  const tiaraWidth = 55 * headScale;
  const tiaraY = centerY - 270 + headOffset + poodleYOffset;
  const tiaraGrad = ctx.createLinearGradient(centerX - tiaraWidth, tiaraY - 50 * headScale, centerX + tiaraWidth, tiaraY);
  tiaraGrad.addColorStop(0, tiaraColor);
  tiaraGrad.addColorStop(0.5, isAnninneAmelia ? '#fffacd' : '#ff69b4');
  tiaraGrad.addColorStop(1, tiaraColor);
  ctx.fillStyle = tiaraGrad;
  ctx.beginPath();
  ctx.moveTo(centerX - tiaraWidth, tiaraY);
  ctx.lineTo(centerX, tiaraY - 50 * headScale);
  ctx.lineTo(centerX + tiaraWidth, tiaraY);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2 * headScale;
  ctx.stroke();

  const gemPulse = Math.sin(time * 4) * 0.5;
  const gemY = tiaraY - 30 * headScale;
  const gemRadius = 3.2 * headScale;

  if (isAnninneAmelia) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(centerX, gemY - 20 * headScale - gemPulse);
    ctx.lineTo(centerX + 12 * headScale, gemY);
    ctx.lineTo(centerX, gemY + 20 * headScale + gemPulse);
    ctx.lineTo(centerX - 12 * headScale, gemY);
    ctx.closePath();
    ctx.fill();
  } else {
    const gemGrad = ctx.createRadialGradient(
      centerX - 1 * headScale,
      gemY - 1 * headScale,
      0.5 * headScale,
      centerX,
      gemY,
      gemRadius + gemPulse
    );
    gemGrad.addColorStop(0, '#ff69b4');
    gemGrad.addColorStop(1, '#ff1493');
    ctx.fillStyle = gemGrad;
    ctx.beginPath();
    ctx.arc(centerX, gemY, gemRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  const blink = Math.sin(time * 0.5) > 0.98 ? 0.1 : 1.0;
  ctx.fillStyle = isDymond ? '#22c55e' : '#0000ff';
  ctx.beginPath();
  ctx.ellipse(centerX - 25 * headScale, centerY - 220 + headOffset + poodleYOffset, 8 * headScale, 8 * headScale * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX + 25 * headScale, centerY - 220 + headOffset + poodleYOffset, 8 * headScale, 8 * headScale * blink, 0, 0, Math.PI * 2);
  ctx.fill();

  if (blink > 0.5) {
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(centerX - 28 * headScale, centerY - 223 + headOffset + poodleYOffset, 3 * headScale, 0, Math.PI * 2);
    ctx.arc(centerX + 22 * headScale, centerY - 223 + headOffset + poodleYOffset, 3 * headScale, 0, Math.PI * 2);
    ctx.fill();
  }

  const noseY = centerY - 200 + headOffset + poodleYOffset;
  const noseWidth = 12 * headScale;
  const noseHeight = 8 * headScale;
  const noseGrad = ctx.createRadialGradient(centerX - 3 * headScale, noseY - 2 * headScale, 2 * headScale, centerX, noseY, noseWidth);
  noseGrad.addColorStop(0, noseColor);
  noseGrad.addColorStop(0.7, isAnninneAmelia ? '#ff7f50' : '#ffb6c1');
  noseGrad.addColorStop(1, isAnninneAmelia ? '#ff4500' : '#ff69b4');
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.ellipse(centerX, noseY, noseWidth, noseHeight, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(centerX - 4 * headScale, noseY - 3 * headScale, 5 * headScale, 3 * headScale, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  const collarY = centerY - 110 + headOffset * 0.5 + poodleYOffset;
  const collarGrad = ctx.createLinearGradient(centerX - 45 * headScale, collarY, centerX - 45 * headScale, collarY + 25 * headScale);
  collarGrad.addColorStop(0, collarColor);
  collarGrad.addColorStop(0.5, isAnninneAmelia ? '#fffacd' : '#ff69b4');
  collarGrad.addColorStop(1, collarColor);
  ctx.fillStyle = collarGrad;
  ctx.fillRect(centerX - 45 * headScale, collarY, 90 * headScale, 25 * headScale);

  const sparkle = Math.sin(time * 5) * 0.2 + 0.8;
  ctx.fillStyle = `rgba(255, 255, 255, ${sparkle})`;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(centerX - (30 - i * 30) * headScale, collarY + 12 * headScale);
    ctx.lineTo(centerX - (25 - i * 30) * headScale, collarY + 6 * headScale);
    ctx.lineTo(centerX - (20 - i * 30) * headScale, collarY + 12 * headScale);
    ctx.lineTo(centerX - (25 - i * 30) * headScale, collarY + 18 * headScale);
    ctx.closePath();
    ctx.fill();
  }

  const charmY = collarY + 35 * headScale;
  const charmSparkle = Math.cos(time * 4) * 0.3 + 0.7;
  const charmGrad = ctx.createRadialGradient(centerX - 5 * headScale, charmY - 5 * headScale, 2 * headScale, centerX, charmY, 15 * headScale);
  charmGrad.addColorStop(0, `rgba(255, 255, 255, ${charmSparkle})`);
  charmGrad.addColorStop(0.5, '#e0ffff');
  charmGrad.addColorStop(1, '#afeeee');
  ctx.fillStyle = charmGrad;

  if (isAnninneAmelia || isDymond) {
    ctx.beginPath();
    ctx.moveTo(centerX - 25 * headScale, charmY);
    ctx.lineTo(centerX, charmY - 15 * headScale);
    ctx.lineTo(centerX + 25 * headScale, charmY);
    ctx.lineTo(centerX, charmY + 15 * headScale);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(centerX, charmY - 10 * headScale);
    ctx.lineTo(centerX - 15 * headScale, charmY + 5 * headScale);
    ctx.lineTo(centerX, charmY + 20 * headScale);
    ctx.lineTo(centerX + 15 * headScale, charmY + 5 * headScale);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Calibrated Rider Hands & Sleeves in POV
  drawRiderPOV(ctx, centerX, centerY, isGraspingCollar, isPetting, lastPetTime, time, ridingAnimal, characterName);

  ctx.restore();
}

export const RiderPOV = {
  name: 'Multi-Rider Calibrated POV',
  type: 'Perspective',
};
