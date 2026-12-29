/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Fairy-Rider — Flattened Rider Module (Babylon-Free)
 * Preserves all crafted palettes, geometry, dimensions, descriptions, animations, and POV rendering verbatim.
 */
import { createSeededPRNG, getCachedLocalLinearGradient, getCachedLocalRadialGradient } from "@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache";
import { RiderPOVSpec, RiderCharacter } from "@/src/types";

const povFurRng = createSeededPRNG(0xab19a7e);
const FUR_RANDOM_VALUES = Array.from({ length: 100 }, () => {
  const angle = povFurRng() * Math.PI * 2;
  return {
    angle,
    r: 40 + povFurRng() * 25,
    r2: 70 + povFurRng() * 25,
  };
});

// ============================================================================
// Flattened from: Animations/Color_Palette/index.tsx
// ============================================================================
/**
 * Fairy-Rider Color Palette
 * Defined color signatures for the Fairy-Rider.
 * Standardized to match the existing RiderRenderer.ts implementation.
 */
export const RIDER_COLORS = {
  onesie: "#0000ff",   // Blue onesie sleeves
  skin: "#3b2219",     // Darker skin tone (shaded)
  highlight: "#FFFFFF", // White highlights and legs
  shadow: "#2a1811",    // Deep shadow for skin
  accent: "#00008b",    // Dark blue for sleeve shading
};

// ============================================================================
// Flattened from: Animations/Geometry/index.tsx
// ============================================================================
/**
 * Fairy-Rider Geometry
 * Geometric primitives and vector-based rendering logic.
 */
export const RiderGeometry = {
  name: "Fairy-Rider Geometry",
  type: "Vector/Geometric",
};

// ============================================================================
// Flattened from: Description/Dimensions/index.tsx
// ============================================================================
/**
 * Fairy-Rider Dimensions
 * Precise spatial measurements for the rider.
 */
export const RIDER_DIMENSIONS = {
  height: 5.5, // feet
  width: 1.8,
  depth: 1.2,
};

// ============================================================================
// Flattened from: Description/index.tsx
// ============================================================================
/**
 * Fairy-Rider Description
 * Character lore and metadata.
 */
export const RIDER_DESCRIPTION = {
  name: "Fairy-Rider",
  role: "Protagonist/Rider",
  description: "The primary rider and adventurer in the Poodle Ride Adventure.",
};

// ============================================================================
// Flattened from: Animations/Movements/Grasping/index.tsx
// ============================================================================
/**
 * Grasping Interaction
 * Logic for the rider grasping the collar or reins.
 */
export const GraspingLogic = {
  name: "Grasping",
  interactionType: "Control",
};

// ============================================================================
// Flattened from: Animations/Movements/Leaning/index.tsx
// ============================================================================
/**
 * Leaning Interaction
 * Logic for the rider leaning forward or backward while riding.
 */
export const LeaningLogic = {
  name: "Leaning",
  interactionType: "Physics-based",
};

// ============================================================================
// Flattened from: Animations/Movements/Petting/index.tsx
// ============================================================================
/**
 * Petting Interaction
 * Logic for the rider petting their poodle.
 */
export const PettingLogic = {
  name: "Petting",
  interactionType: "Affectionate",
};

// ============================================================================
// Flattened from: Animations/Movements/index.tsx
// ============================================================================
/**
 * Fairy-Rider Movements
 * Core logic for rider animations and physical interactions.
 */

export const RiderMovements = {
  name: "Fairy-Rider Movements",
  description: "Animation and interaction logic for the rider.",
};

// ============================================================================
// Flattened from: Animations/2-D/index.tsx
// ============================================================================
/**
 * Fairy-Rider 2-D Animations
 * Logic for 2D character rendering and sprite management.
 */


/**
 * Draws the rider's legs fused into the poodle's fur
 */
export function drawRiderLegs(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  bottomY: number,
  leanOffset: number
) {
  const legGrad = getCachedLocalLinearGradient(
    ctx,
    'fairyRider|legs',
    -80, -60,
    -20, 60,
    [[0, "#ffffff"], [1, "#d0d0d0"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 80 + leanOffset);
  ctx.fillStyle = legGrad;
  
  // Left leg fusion
  ctx.beginPath();
  ctx.ellipse(-50, 0, 30, 60, Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  
  // Right leg fusion
  ctx.beginPath();
  ctx.ellipse(50, 0, 30, 60, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the rider's hands grasping the collar
 */
export function drawRiderHands(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  bottomY: number,
  leanOffset: number
) {
  // Hands (Shaded for 3D volume - Darker skin tone as specified)
  const handGrad = getCachedLocalRadialGradient(
    ctx,
    'fairyRider|hands',
    -5, -5, 5,
    0, 0, 22,
    [[0, "#3b2219"], [1, "#2a1811"]]
  );
  ctx.save();
  ctx.translate(centerX - 80, bottomY - 130 + leanOffset);
  ctx.fillStyle = handGrad;
  
  // Left hand
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  
  // Right hand
  ctx.beginPath();
  ctx.arc(160, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const Rider2D = {
  name: "Fairy-Rider 2-D",
  type: "Sprite/Canvas",
};

// ============================================================================
// Flattened from: Animations/3-D/index.tsx
// ============================================================================
/**
 * Fairy-Rider 3-D Animations
 * Advanced 3D rendering and perspective logic for the rider.
 */
export const Rider3D = {
  name: "Fairy-Rider 3-D",
  type: "3D Projection",
};

// ============================================================================
// Flattened from: Animations/Pixelations/index.tsx
// ============================================================================
/**
 * Fairy-Rider Pixelations
 * Retro-style and low-resolution pixel rendering for the rider.
 */
export const RiderPixelations = {
  name: "Fairy-Rider Pixelations",
  type: "8-bit/Retro",
};

// ============================================================================
// Flattened from: Animations/Polygons/index.tsx
// ============================================================================
/**
 * Fairy-Rider Polygons
 * Polygonal mesh and low-poly rendering architecture for the rider.
 */
export const RiderPolygons = {
  name: "Fairy-Rider Polygons",
  type: "Polygonal",
};

// ============================================================================
// Flattened from: Animations/index.tsx
// ============================================================================
/**
 * Fairy-Rider Animations
 * Central entry point for all rider-related animation modules.
 */

// ============================================================================
// Flattened from: POV/index.tsx
// ============================================================================
/**
 * Rider Point of View (POV) & Calibrated Hands/Sleeves Engine
 * Preserves Fairy-Rider's exact baseline POV geometry while calibrating skin, sleeve,
 * cuff pattern, and height offsets for all Babylon-Free & Uncategorized riders.
 */

const DEFAULT_POV_SPEC: RiderPOVSpec = {
  cameraHeightOffset: 64,
  eyeLevelOffset: 3.5,
  fieldOfView: 95,
  handsSkinColor: '#3b2219',
  handsShadowColor: '#2a1811',
  sleevesColor: '#00008b',
  sleevesHighlightColor: '#0000ff',
  sleevePattern: 'solid',
};

const povSpecCache = new Map<string, RiderPOVSpec>();

type RiderPOVLookupFn = (nameOrId: string) => RiderCharacter | null;
let registeredRiderLookup: RiderPOVLookupFn | null = null;

export function registerRiderPOVLookup(lookup: RiderPOVLookupFn): void {
  registeredRiderLookup = lookup;
  povSpecCache.clear();
}

function resolveRiderPOVSpec(characterName: string = 'Fairy-Rider'): RiderPOVSpec {
  const cached = povSpecCache.get(characterName);
  if (cached) return cached;
  const matched = registeredRiderLookup ? registeredRiderLookup(characterName) : null;
  const spec = matched?.povSpec ?? DEFAULT_POV_SPEC;
  if (povSpecCache.size > 64) {
    const oldest = povSpecCache.keys().next().value;
    if (oldest !== undefined) povSpecCache.delete(oldest);
  }
  povSpecCache.set(characterName, spec);
  return spec;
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

  // Calibrated Hands (3D Radial Shading, cached in local coordinates)
  const handGradKey = `pov|hand|${povSpec.handsSkinColor}|${povSpec.handsShadowColor}`;
  const handGrad = getCachedLocalRadialGradient(
    ctx,
    handGradKey,
    20, 20, 5,
    23, 25, 30,
    [[0, povSpec.handsSkinColor], [1, povSpec.handsShadowColor]]
  );

  // Left Forearm & Hand
  ctx.save();
  ctx.translate(centerX - 110, leftHandY);
  ctx.fillStyle = handGrad;
  ctx.fillRect(0, 0, 45, 110);
  ctx.restore();

  // Right Forearm & Hand
  ctx.save();
  ctx.translate(centerX + 65, rightHandY);
  ctx.fillStyle = handGrad;
  ctx.fillRect(0, 0, 45, 110);
  ctx.restore();

  // Calibrated Sleeves (3D Shaded, cached in local coordinates)
  const sleeveGradKey = `pov|sleeve|${povSpec.sleevesColor}|${povSpec.sleevesHighlightColor}`;
  const sleeveGrad = getCachedLocalLinearGradient(
    ctx,
    sleeveGradKey,
    0, 0,
    65, 0,
    [
      [0, povSpec.sleevesColor],
      [0.5, povSpec.sleevesHighlightColor],
      [1, povSpec.sleevesColor],
    ]
  );

  ctx.save();
  ctx.translate(centerX - 120, leftHandY + 50);
  ctx.fillStyle = sleeveGrad;
  ctx.fillRect(0, 0, 65, 160);
  ctx.restore();

  ctx.save();
  ctx.translate(centerX + 55, rightHandY + 50);
  ctx.fillStyle = sleeveGrad;
  ctx.fillRect(0, 0, 65, 160);
  ctx.restore();

  // Sleeve pattern / trim motifs calibrated per rider
  const drawSleeveMotifs = (sleeveX: number, sleeveY: number) => {
    const pattern = povSpec.sleevePattern || 'solid';
    if (pattern === 'flower_accents') {
      ctx.fillStyle = povSpec.sleeveAccentColor || '#FFD700';
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const cx = sleeveX + 18 + (i % 2) * 26;
        const cy = sleeveY + 25 + i * 38;
        ctx.moveTo(cx + 6, cy);
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      }
      ctx.fill();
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
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const lx = sleeveX + 5 + i * 10;
        ctx.moveTo(lx, sleeveY + 10);
        ctx.lineTo(lx, sleeveY + 150);
      }
      ctx.stroke();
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

  const variantKey = isAnninneAmelia
    ? 'aa'
    : isAbigail
    ? 'abg'
    : isDymond
    ? 'dym'
    : isClassic
    ? 'cls'
    : 'aby';
  const scaleKey = isLeaning ? 'L' : 'N';

  const gallopCycle = isAbigail || isDymond ? 300 : 400;
  const gallopTime = (time * 1000) % gallopCycle;
  const gallopBounce = Math.sin((gallopTime / gallopCycle) * Math.PI) * 3;
  const poodleYOffset = (isJumping ? -50 : 0) + gallopBounce;

  const breathing = Math.sin(time * 3) * 2;
  const bodyEndColor = isAnninneAmelia ? '#cc4400' : isAbigail ? '#f5deb3' : '#e0e0e0';
  const bodyGrad = getCachedLocalRadialGradient(
    ctx,
    `pov|body|${variantKey}`,
    -30, -20, 10,
    0, 0, 120,
    [[0, headColor], [1, bodyEndColor]]
  );
  ctx.save();
  ctx.translate(centerX, centerY + 50 + poodleYOffset);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 100 + breathing * 0.5, 80 + breathing * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const shimmer = Math.sin(time * 2) * 0.1 + 0.5;
  ctx.strokeStyle = `rgba(255, 255, 255, ${shimmer})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 40; i++) {
    const { angle, r2 } = FUR_RANDOM_VALUES[i % 100];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const baseY = centerY + 50 + poodleYOffset;
    ctx.moveTo(centerX + cos * r2, baseY + sin * r2);
    ctx.lineTo(centerX + cos * (r2 + 12), baseY + sin * (r2 + 12));
  }
  ctx.stroke();

  const neckWidth = 80 * headScale;
  const neckSideColor = isAnninneAmelia ? '#e65100' : '#e0e0e0';
  const neckGrad = getCachedLocalLinearGradient(
    ctx,
    `pov|neck|${variantKey}|${scaleKey}`,
    -neckWidth / 2, 0,
    neckWidth / 2, 0,
    [[0, neckSideColor], [0.5, headColor], [1, neckSideColor]]
  );
  ctx.save();
  ctx.translate(centerX, centerY - 160 + headOffset + poodleYOffset);
  ctx.fillStyle = neckGrad;
  ctx.fillRect(-neckWidth / 2, 0, neckWidth, 110 * headScale);
  ctx.restore();

  const headRadius = 85 * headScale;
  const headY = centerY - 210 + headOffset + poodleYOffset;
  const headEndColor = isAnninneAmelia ? '#e65100' : isAbigail ? '#f5deb3' : '#f0f0f0';
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    `pov|head|${variantKey}|${scaleKey}`,
    -20 * headScale, -15 * headScale, 5 * headScale,
    0, 0, headRadius,
    [[0, headColor], [1, headEndColor]]
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const earSway = Math.sin(time * 2) * 0.05 + (isJumping ? Math.sin(time * 10) * 0.1 : 0);
  const earEndColor = isAnninneAmelia ? '#e67e22' : '#f5f5f5';
  const earGrad = getCachedLocalRadialGradient(
    ctx,
    `pov|ear|${variantKey}|${scaleKey}`,
    0, 0, 5 * headScale,
    0, 0, 95 * headScale,
    [[0, earColor], [1, earEndColor]]
  );

  const leftEarX = centerX - 85 * headScale;
  const earY = centerY - 190 + headOffset + poodleYOffset;
  ctx.save();
  ctx.translate(leftEarX, earY);
  ctx.fillStyle = earGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 40 * headScale, 90 * headScale, Math.PI / 12 + earSway, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const rightEarX = centerX + 85 * headScale;
  ctx.save();
  ctx.translate(rightEarX, earY);
  ctx.fillStyle = earGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 40 * headScale, 90 * headScale, -Math.PI / 12 - earSway, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tiaraWidth = 55 * headScale;
  const tiaraY = centerY - 270 + headOffset + poodleYOffset;
  const tiaraMidColor = isAnninneAmelia ? '#fffacd' : '#ff69b4';
  const tiaraGrad = getCachedLocalLinearGradient(
    ctx,
    `pov|tiara|${variantKey}|${scaleKey}`,
    -tiaraWidth, -50 * headScale,
    tiaraWidth, 0,
    [[0, tiaraColor], [0.5, tiaraMidColor], [1, tiaraColor]]
  );
  ctx.save();
  ctx.translate(centerX, tiaraY);
  ctx.fillStyle = tiaraGrad;
  ctx.beginPath();
  ctx.moveTo(-tiaraWidth, 0);
  ctx.lineTo(0, -50 * headScale);
  ctx.lineTo(tiaraWidth, 0);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2 * headScale;
  ctx.stroke();

  const gemPulse = Math.sin(time * 4) * 0.5;
  const gemLocalY = -30 * headScale;
  const gemRadius = 3.2 * headScale;

  if (isAnninneAmelia) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, gemLocalY - 20 * headScale - gemPulse);
    ctx.lineTo(12 * headScale, gemLocalY);
    ctx.lineTo(0, gemLocalY + 20 * headScale + gemPulse);
    ctx.lineTo(-12 * headScale, gemLocalY);
    ctx.closePath();
    ctx.fill();
  } else {
    const gemGrad = getCachedLocalRadialGradient(
      ctx,
      `pov|gem|${scaleKey}`,
      -1 * headScale, gemLocalY - 1 * headScale, 0.5 * headScale,
      0, gemLocalY, gemRadius,
      [[0, '#ff69b4'], [1, '#ff1493']]
    );
    ctx.fillStyle = gemGrad;
    ctx.beginPath();
    ctx.arc(0, gemLocalY, gemRadius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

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
  const noseGrad = getCachedLocalRadialGradient(
    ctx,
    `pov|nose|${variantKey}|${scaleKey}`,
    -3 * headScale, -2 * headScale, 2 * headScale,
    0, 0, noseWidth,
    [
      [0, noseColor],
      [0.7, isAnninneAmelia ? '#ff7f50' : '#ffb6c1'],
      [1, isAnninneAmelia ? '#ff4500' : '#ff69b4'],
    ]
  );
  ctx.save();
  ctx.translate(centerX, noseY);
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, noseWidth, noseHeight, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.ellipse(centerX - 4 * headScale, noseY - 3 * headScale, 5 * headScale, 3 * headScale, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  const collarY = centerY - 110 + headOffset * 0.5 + poodleYOffset;
  const collarMidColor = isAnninneAmelia ? '#fffacd' : '#ff69b4';
  const collarGrad = getCachedLocalLinearGradient(
    ctx,
    `pov|collar|${variantKey}|${scaleKey}`,
    -45 * headScale, 0,
    -45 * headScale, 25 * headScale,
    [[0, collarColor], [0.5, collarMidColor], [1, collarColor]]
  );
  ctx.save();
  ctx.translate(centerX, collarY);
  ctx.fillStyle = collarGrad;
  ctx.fillRect(-45 * headScale, 0, 90 * headScale, 25 * headScale);

  const sparkle = Math.sin(time * 5) * 0.2 + 0.8;
  ctx.fillStyle = `rgba(255, 255, 255, ${sparkle})`;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(-(30 - i * 30) * headScale, 12 * headScale);
    ctx.lineTo(-(25 - i * 30) * headScale, 6 * headScale);
    ctx.lineTo(-(20 - i * 30) * headScale, 12 * headScale);
    ctx.lineTo(-(25 - i * 30) * headScale, 18 * headScale);
    ctx.closePath();
  }
  ctx.fill();

  const charmLocalY = 35 * headScale;
  const charmSparkle = Math.cos(time * 4) * 0.3 + 0.7;
  const charmGrad = getCachedLocalRadialGradient(
    ctx,
    `pov|charm|${scaleKey}`,
    -5 * headScale, -5 * headScale, 2 * headScale,
    0, 0, 15 * headScale,
    [[0, 'rgba(255, 255, 255, 0.9)'], [0.5, '#e0ffff'], [1, '#afeeee']]
  );
  ctx.translate(0, charmLocalY);
  ctx.save();
  ctx.globalAlpha = charmSparkle;
  ctx.fillStyle = charmGrad;
  if (isAnninneAmelia || isDymond) {
    ctx.beginPath();
    ctx.moveTo(-25 * headScale, 0);
    ctx.lineTo(0, -15 * headScale);
    ctx.lineTo(25 * headScale, 0);
    ctx.lineTo(0, 15 * headScale);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -10 * headScale);
    ctx.lineTo(-15 * headScale, 5 * headScale);
    ctx.lineTo(0, 20 * headScale);
    ctx.lineTo(15 * headScale, 5 * headScale);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Calibrated Rider Hands & Sleeves in POV
  drawRiderPOV(ctx, centerX, centerY, isGraspingCollar, isPetting, lastPetTime, time, ridingAnimal, characterName);

  ctx.restore();
}

export const RiderPOV = {
  name: 'Multi-Rider Calibrated POV',
  type: 'Perspective',
};

// ============================================================================
// Flattened from: index.tsx
// ============================================================================
/** Fairy Rider Entry */


export const FAIRY_RIDER_POV: RiderPOVSpec = {
  cameraHeightOffset: 64,
  eyeLevelOffset: 3.5,
  fieldOfView: 95,
  handsSkinColor: RIDER_COLORS.skin,
  handsShadowColor: RIDER_COLORS.shadow,
  sleevesColor: RIDER_COLORS.onesie,
  sleevesHighlightColor: RIDER_COLORS.accent,
  sleeveAccentColor: RIDER_COLORS.accent,
  sleevePattern: 'solid',
};

export const FAIRY_RIDER: RiderCharacter = {
  id: 'fairy-rider',
  name: 'Fairy-Rider',
  skinColor: RIDER_COLORS.skin,
  ethnicity: 'Black person',
  gender: 'male',
  hair: 'black hair',
  outfit: 'blue onesie',
  shoes: 'black shoes',
  height: '5 feet and 4 inches',
  heritage: 'Babylon-Free, Rastafarian',
  category: 'primary',
  isBabylonFree: true,
  povSpec: FAIRY_RIDER_POV,
};
