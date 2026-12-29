/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Anninne-Amelia_Rose_Julisus — Flattened Crafted Poodle Module
 * [PRESERVED ARTISTIC CRAFT: DO NOT ALTER WITHOUT PERMISSION]
 * Consolidates General, Core, 2-D/3-D Renderers, Movements, Full Synthesizer Suite, Accessories, and Anatomical Descriptions into one flat module.
 */
import { drawRiderLegs, drawRiderHands, drawPoodlePOV } from "@/src/Characters/Riders/Fairy-Rider";
import { DiagnosticManager } from "@/src/System/Diagnostics/DiagnosticManager";
import { createSeededPRNG, getCachedLocalLinearGradient, getCachedLocalRadialGradient } from "@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache";
import React from "react";
import { SynthSurfaceType } from "@/src/System/Engine/Science/Acoustics";
import { playCarpetStep } from "@/src/System/Sound/Synths/CarpetAcoustics";
import { getPooledNoiseSlice } from "@/src/System/Sound/Synths/NoiseBufferPool";

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
/**
 * POODLE CORE FEATURES & DESIGN - Anninne-Amelia Rose Julisus
 * Centralized repository for the Poodle's identity, design, and core capabilities.
 */

export const POODLE_CORE = {
  identity: {
    name: "Anninne-Amelia Rose Julisus",
    audioName: "AnninneAmelia",
    description: "Anninne-Amelia is a massive 9.5-foot tall red-orange poodle standing 6 feet at the shoulder (9.5 feet total without her tiara, and 10.5 feet including her 12-inch golden tiara). She is a majestic masterpiece of red-orange beauty.",
    rastafarian: "Core Feature: She opposes Babylon, embracing a spirit of natural grace and elegance.",
    onlyDog: "Core Feature: She is designed only for riding, not for Babylonian leashes.",
  },
  design: {
    appearance: "Anninne-Amelia stands 6 feet at the shoulder. She has a red-orange rounded nose (warm and dry with a mirror shine), shiny blue eyes, and a girl-like head form (with dimensions excluding ears/hair) with long thick wavy red-orange hair. Her ears are not visible or present. Her neck never leans forward, and her head is always perched on top of her neck. Her skin is a shiny tan color. She wears a gold collar with horizontal green and red diamonds with rainbow borders and a horizontal diamond charm. Her golden tiara features a large vertical diamond-shaped gem at its center. Her body is 56 inches wide and 8 feet long, appearing as two spheres connected by thick fur. Your legs are molded into her fur, creating a fused appearance. Her paws have rounded paws with dark red-orange pads. Her tail is 3 feet long, standing at a precise 45-degree angle, with an enlarged ball tip.",
    dimensions: {
      shoulderHeightFeet: 6,
      totalHeightFeet: 10.5,
      totalHeightNoTiaraFeet: 9.5,
      lengthFeet: 8,
      widthInches: 56,
      headWidthInches: 46, // Excludes ears (precision update)
      headHeightInches: 43, // Excludes ears (precision update)
      tailLengthFeet: 3,
      tailAngleDegrees: 45
    }
  },
  mechanics: {
    gallopRhythm: "Core Feature: Iconic 1-2-3 gallop rhythm pattern (400ms).",
    gallopName: "Anninne-Amelia's Gallop",
    elegantBark: "Standardized Elegant Bark (Pitch-scaled for Anninne-Amelia).",
  }
};

export const ANNINNE_AMELIA_DESCRIPTION = POODLE_CORE.identity.description + " " + POODLE_CORE.design.appearance;

// ============================================================================
// Flattened from: Core/index.tsx
// ============================================================================
export const AnninneAmeliaCore = {
  POODLE_CORE,
  ANNINNE_AMELIA_DESCRIPTION
};

// ============================================================================
// Flattened from: Accessories/Collar/index.tsx
// ============================================================================
// Collar accessory logic for Anninne-Amelia Rose Julisus
export const Collar = {
  name: "Gold Collar",
  description: "A gold collar with green and red horizontal diamonds and a diamond-shaped charm.",
};

// ============================================================================
// Flattened from: Accessories/Tiara/index.tsx
// ============================================================================
// Tiara accessory logic for Anninne-Amelia Rose Julisus
export const Tiara = {
  name: "Golden Tiara",
  description: "A golden tiara with a large vertical diamond-shaped gem.",
  heightInches: 12,
};

// ============================================================================
// Flattened from: Movements/MovementPowerhouse.ts
// ============================================================================
/**
 * MOVEMENT POWERHOUSE
 * Rhythms and motion logic for Anninne-Amelia Rose Julisus.
 * [PRESERVED ARTISTIC CRAFT: DO NOT ALTER WITHOUT PERMISSION]
 */

export interface GallopRhythmAA {
    timing: number[];
    volumes: number[];
    pitches: number[];
}


export const ANNINNE_AMELIA_CEREMONIAL_WALK = {
    timing: [0, 0.5, 1.0, 1.5], // Slow ceremonial rhythm
    volumes: [0.15, 0.15, 0.2, 0.2],
    pitches: [45, 45, 40, 40]
};

export function getAnninneAmeliaRhythm(mode: string): GallopRhythmAA {
    switch (mode) {
        case 'Walk': return ANNINNE_AMELIA_CEREMONIAL_WALK as any;
        default: return ANNINNE_AMELIA_GALLOP;
    }
}

// ============================================================================
// Flattened from: 3-D/General/index.tsx
// ============================================================================
/**
 * 3-D Spherical Geometry Calibration for Anninne-Amelia Rose Julisus
 */

export const ANNINNE_AMELIA_3D_CALIBRATION = {
  shoulderHeightFeet: 6.0,
  totalHeightFeetNoTiara: 9.5,
  totalHeightFeetWithTiara: 10.5,
  bodyWidthInches: 56,
  lengthFeet: 8.0,
  tailLengthFeet: 3.0,
  tailAngleDegrees: 45,
  fov: 800,
  gallopCycleMs: 400,
  headStabilityLocked: true,
  coatPalette: {
    highlight: '#ff7b3b',
    mid: '#e65100',
    shadow: '#b33800',
    skinTan: '#d2996c',
    tiaraGold: '#ffd700',
    collarGold: '#f0c040',
  },
} as const;

// ============================================================================
// Flattened from: Animations/2-D/index.tsx
// ============================================================================
/**
 * ANNINNE-AMELIA RENDERER (2-D)
 * Centralized canvas rendering logic for Anninne-Amelia Rose Julisus.
 */


const anninneRng = createSeededPRNG(0xaa400e1);

// Fur texture deterministic random values
export const FUR_RANDOM_VALUES_AA = Array.from({ length: 150 }, () => ({
  angle: anninneRng() * Math.PI * 2,
  r: 45 + anninneRng() * 30,
  r2: 80 + anninneRng() * 30
}));

let lastLogTime = 0;
const LOG_INTERVAL = 5000;

const drawAnninneAmeliaPaw = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  ctx.save();
  ctx.translate(x, y);
  const pawGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|paw',
    -5, -5, 5,
    0, 0, 30,
    [[0, "#ff7f50"], [1, "#ff4500"]]
  );
  ctx.fillStyle = pawGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx.beginPath();
  ctx.ellipse(-8, -8, 12, 6, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
  
  const padGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|pad',
    0, 0, 2,
    0, 0, 15,
    [[0, "#8b0000"], [1, "#ff4500"]]
  );
  ctx.fillStyle = padGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "#ff4500";
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const tx = -18 + i * 18;
    ctx.moveTo(tx + 11, -18);
    ctx.arc(tx, -18, 11, 0, Math.PI * 2);
  }
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const tx = -20 + i * 18;
    ctx.moveTo(tx + 3, -20);
    ctx.arc(tx, -20, 3, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
};

export function drawAnninneAmeliaRiderView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLeaning: boolean,
  isGraspingCollar: boolean,
  time: number,
  isUmbrellaEquipped: boolean = false,
  isUmbrellaOpen: boolean = false,
  isPetting: boolean = false,
  lastPetTime: number = 0
) {
  const centerX = width / 2;
  const bottomY = height - 50;
  
  ctx.save();
  
  if (isUmbrellaEquipped) {
    const umbrellaY = bottomY - 420 + (isLeaning ? 60 : 0);
    const umbrellaX = centerX - 45;
    
    ctx.strokeStyle = "#silver";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(umbrellaX, umbrellaY);
    ctx.lineTo(umbrellaX, umbrellaY - 160);
    ctx.stroke();
    
    if (isUmbrellaOpen) {
       const canopyWidth = 220;
       const canopyHeight = 90;
       const umbrellaGrad = getCachedLocalLinearGradient(
         ctx,
         'anninne|umbrella',
         -canopyWidth / 2, 0,
         canopyWidth / 2, 0,
         [[0, "#white"], [0.5, "#ffc0cb"], [1, "#white"]]
       );
       
       ctx.save();
       ctx.translate(umbrellaX, umbrellaY - 160);
       ctx.fillStyle = umbrellaGrad;
       ctx.beginPath();
       ctx.ellipse(0, 0, canopyWidth / 2, canopyHeight / 2, 0, Math.PI, 0); 
       ctx.fill();
       ctx.restore();
    } else {
       ctx.fillStyle = "#ffc0cb";
       ctx.beginPath();
       ctx.ellipse(umbrellaX, umbrellaY - 180, 18, 70, 0, 0, Math.PI * 2);
       ctx.fill();
    }
  }

  const gallopTime = (time * 1000) % 400;
  const gallopBounce = Math.sin((gallopTime / 400) * Math.PI) * 7;
  const leanOffset = isLeaning ? 60 : 0;
  
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;

  const breathing = Math.sin(time * 2.5) * 6;

  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics('AnninneAmeliaRenderer (2-D)', `Rendering Anninne-Amelia 2-D. Bounce: ${poodleYOffset.toFixed(1)}`);
    lastLogTime = now;
  }
  
  const frontGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|front',
    -50, -20, 25,
    0, 0, 180,
    [[0, "#ff7f50"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 180 + poodleYOffset);
  ctx.fillStyle = frontGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 140 + breathing * 0.5, 125 + breathing * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
  ctx.beginPath();
  ctx.ellipse(centerX - 60, bottomY - 220 + poodleYOffset, 40, 20, -Math.PI/6, 0, Math.PI * 2);
  ctx.fill();
  
  const backGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|back',
    -40, -20, 25,
    0, 0, 170,
    [[0, "#ff6347"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 140 + poodleYOffset);
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 130 + breathing * 0.4, 120 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(255, 127, 80, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 120; i++) {
    const { angle, r } = FUR_RANDOM_VALUES_AA[i % 150];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const baseY = bottomY + (i < 60 ? -180 : -140) + poodleYOffset;
    ctx.moveTo(centerX + cos * r, baseY + sin * r);
    ctx.lineTo(centerX + cos * (r + 18), baseY + sin * (r + 18));
  }
  ctx.stroke();

  const riderY = bottomY - 250 + riderYOffset;
  const riderWidth = 85;
  const riderHeight = 110;
  const riderGrad = getCachedLocalLinearGradient(
    ctx,
    'anninne|rider',
    -riderWidth / 2, 0,
    riderWidth / 2, 0,
    [[0, "#00008b"], [0.5, "#0000ff"], [1, "#00008b"]]
  );
  ctx.save();
  ctx.translate(centerX, riderY);
  ctx.fillStyle = riderGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, riderWidth / 2, riderHeight / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#3b2219";
  ctx.beginPath();
  ctx.arc(centerX, riderY - 70, 24, 0, Math.PI * 2);
  ctx.fill();

  drawRiderLegs(ctx, centerX, bottomY, riderYOffset);

  const headW = 100; // Excludes ears (precision update)
  const headH = 95; // Excludes ears (precision update)
  const headY = bottomY - 380 + poodleYOffset;
  
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|head',
    -30, -30, 15,
    0, 0, headW * 1.2,
    [[0, "#ff8c00"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, headW, headH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#ff7f50"; 
  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const verticalSpread = Math.floor(i / 2);
    const wave = Math.sin(time * 2 + verticalSpread) * 8;
    const horizontalOpening = (verticalSpread === 0) ? 20 : 0;
    const x = centerX + (side * (85 + horizontalOpening)) + wave;
    const y = headY + (verticalSpread * 35) + 5;
    ctx.beginPath();
    ctx.ellipse(x, y, 77, 105, (side * Math.PI / 10) + (wave * 0.02), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.beginPath();
    ctx.ellipse(x - (side * 20), y - 30, 22, 44, side * Math.PI/10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff7f50";
  }

  ctx.fillStyle = "#0000ff";
  ctx.beginPath();
  ctx.ellipse(centerX - 35, headY - 15, 12, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX + 35, headY - 15, 12, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.arc(centerX - 40, headY - 22, 6, 0, Math.PI * 2);
  ctx.arc(centerX + 30, headY - 22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.beginPath();
  ctx.arc(centerX - 32, headY - 8, 3, 0, Math.PI * 2);
  ctx.arc(centerX + 38, headY - 8, 3, 0, Math.PI * 2);
  ctx.fill();

  const noseY = headY + 35;
  const noseGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|nose',
    -5, -4, 3,
    0, 0, 20,
    [[0, "#ff6347"], [1, "#8b0000"]]
  );
  ctx.save();
  ctx.translate(centerX, noseY);
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(centerX - 6, noseY - 4, 8, 4, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(centerX - 9, noseY - 6, 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.beginPath();
  ctx.ellipse(centerX + 6, noseY + 4, 4, 2, Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  const tiaraY = headY - 110;
  const tiaraGrad = getCachedLocalLinearGradient(
    ctx,
    'anninne|tiara',
    -60, -60,
    60, 0,
    [[0, "#ffd700"], [0.5, "#fffacd"], [1, "#ffd700"]]
  );
  ctx.save();
  ctx.translate(centerX, tiaraY);
  ctx.fillStyle = tiaraGrad;
  ctx.beginPath();
  ctx.moveTo(-65, 0);
  ctx.lineTo(0, -70);
  ctx.lineTo(65, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.moveTo(-12, -55);
  ctx.lineTo(0, -75);
  ctx.lineTo(12, -55);
  ctx.fill();
  
  const gemPulse = Math.sin(time * 5) * 1;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(0, -55 - gemPulse);
  ctx.lineTo(15, -33);
  ctx.lineTo(0, -11 + gemPulse);
  ctx.lineTo(-15, -33);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tailWagSpeed = isPetting ? 12 : 4;
  const tailWagRange = isPetting ? 0.3 : 0.1;
  const tailAngle = -Math.PI / 4 + Math.sin(time * tailWagSpeed) * tailWagRange; 
  const tailX = centerX + 120;
  const tailY = bottomY - 140 + poodleYOffset;
  
  ctx.strokeStyle = "#ff7f50";
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(tailX + Math.cos(tailAngle) * 120, tailY + Math.sin(tailAngle) * 120);
  ctx.stroke();
  
  const ballX = tailX + Math.cos(tailAngle) * 120;
  const ballY = tailY + Math.sin(tailAngle) * 120;
  const ballGrad = getCachedLocalRadialGradient(
    ctx,
    'anninne|tailBall',
    -10, -10, 10,
    0, 0, 45,
    [[0, "#ff8c00"], [1, "#ff4500"]]
  );
  ctx.save();
  ctx.translate(ballX, ballY);
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (isGraspingCollar) {
    drawRiderHands(ctx, centerX, bottomY, riderYOffset);
    const collarY = bottomY - 165 + poodleYOffset;
    ctx.fillStyle = "#ffd700";
    ctx.fillRect(centerX - 80, collarY, 160, 30);
    for (let i = 0; i < 5; i++) {
        const x = centerX - 65 + i * 32;
        ctx.fillStyle = i % 2 === 0 ? "#00ff00" : "#ff0000";
        ctx.beginPath();
        ctx.moveTo(x, collarY + 15);
        ctx.lineTo(x + 10, collarY + 5);
        ctx.lineTo(x + 20, collarY + 15);
        ctx.lineTo(x + 10, collarY + 25);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.stroke();
    }
    ctx.fillStyle = "#e0ffff";
    ctx.beginPath();
    ctx.moveTo(centerX - 25, collarY + 50);
    ctx.lineTo(centerX, collarY + 35);
    ctx.lineTo(centerX + 25, collarY + 50);
    ctx.lineTo(centerX, collarY + 65);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.beginPath();
    ctx.arc(centerX - 5, collarY + 45, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (isPetting) {
    const petDuration = 0.7;
    const elapsedTime = time - (lastPetTime / 1000);
    const progress = Math.min(elapsedTime / petDuration, 1);
    const startY = tiaraY;
    const endY = headY + 50; 
    const currentY = startY + (endY - startY) * progress;
    const handX = centerX - 40;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'anninne|handPet',
      -5, -5, 5,
      0, 0, 25,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(handX, currentY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const rightHandY = bottomY - 120 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX + 60, rightHandY, 20, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const handY = bottomY - 120 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX - 60, handY, 20, 0, Math.PI * 2);
    ctx.arc(centerX + 60, handY, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  drawAnninneAmeliaPaw(ctx, centerX - 120, bottomY - 25 + poodleYOffset);
  drawAnninneAmeliaPaw(ctx, centerX + 120, bottomY - 25 + poodleYOffset);

  ctx.restore();
}

// ============================================================================
// Flattened from: Animations/3-D/index.tsx
// ============================================================================
/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Anninne-Amelia Rose Julisus.
 */

let lastLogTime3D = 0;
const LOG_INTERVAL_3D = 5000;

interface MutableSphere3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  rotX: number;
  rotZ: number;
  gradKey: string;
  stops: readonly [readonly [number, string], readonly [number, string]];
}

const { coatPalette } = ANNINNE_AMELIA_3D_CALIBRATION;
const TAIL_RAD = (ANNINNE_AMELIA_3D_CALIBRATION.tailAngleDegrees * Math.PI) / 180;
const TAIL_BASE_Y = -Math.sin(TAIL_RAD) * 65;
const TAIL_Z = 180 + Math.cos(TAIL_RAD) * 55;

const ANNINNE_SPHERES: MutableSphere3D[] = [
  // Chest (massive 6' shoulder frame)
  { x: 0, y: 95, z: 80, radius: 118, rotX: 0, rotZ: 80, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.mid}`, stops: [[0, coatPalette.highlight], [1, coatPalette.mid]] },
  // Rear torso sphere
  { x: 0, y: 78, z: -85, radius: 126, rotX: 0, rotZ: -85, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.shadow}`, stops: [[0, coatPalette.highlight], [1, coatPalette.shadow]] },
  // Perched head (head stability: locked to poodleYOffset only, long wavy red-orange crown, no external ears)
  { x: 0, y: -135, z: -145, radius: 96, rotX: 0, rotZ: -145, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.mid}`, stops: [[0, coatPalette.highlight], [1, coatPalette.mid]] },
  // Glossy tan inner face / snout contour
  { x: 0, y: -125, z: -225, radius: 56, rotX: 0, rotZ: -225, gradKey: `anninne3d|#e8b892|${coatPalette.skinTan}`, stops: [[0, '#e8b892'], [1, coatPalette.skinTan]] },
  // Golden tiara vertical diamond gem projection
  { x: 0, y: -235, z: -150, radius: 20, rotX: 0, rotZ: -150, gradKey: `anninne3d|#fff8c9|${coatPalette.tiaraGold}`, stops: [[0, '#fff8c9'], [1, coatPalette.tiaraGold]] },
  // Enlarged 45-degree angled tail ball tip
  { x: 0, y: 40, z: TAIL_Z, radius: 44, rotX: 0, rotZ: TAIL_Z, gradKey: `anninne3d|${coatPalette.highlight}|${coatPalette.mid}`, stops: [[0, coatPalette.highlight], [1, coatPalette.mid]] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5];

export function drawAnninneAmelia3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number = 0,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 3;
  // Standardized 400ms (2.5 Hz -> ~15.708 rad/s) gallop bounce
  const gallopTime = (time * 1000) % 400;
  const gallopBounce = Math.sin((gallopTime / 400) * Math.PI) * 4.5;
  const tailYOffset = TAIL_BASE_Y + Math.sin(time * 4.5) * 8;

  ANNINNE_SPHERES[0].y = 95 + gallopBounce;
  ANNINNE_SPHERES[0].radius = 118 + breathing;
  ANNINNE_SPHERES[1].y = 78 + gallopBounce;
  ANNINNE_SPHERES[1].radius = 126 + breathing * 1.15;
  ANNINNE_SPHERES[2].y = -135 + gallopBounce;
  ANNINNE_SPHERES[3].y = -125 + gallopBounce;
  ANNINNE_SPHERES[4].y = -235 + gallopBounce;
  ANNINNE_SPHERES[5].y = 40 + gallopBounce + tailYOffset;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = ANNINNE_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = ANNINNE_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = ANNINNE_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && ANNINNE_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const now = Date.now();
  if (now - lastLogTime3D > LOG_INTERVAL_3D) {
    DiagnosticManager.logGraphics(
      'AnninneAmelia3DRenderer',
      `Rendering Anninne-Amelia 3-D. Angle: ${angleY.toFixed(1)}`
    );
    lastLogTime3D = now;
  }

  const fov = ANNINNE_AMELIA_3D_CALIBRATION.fov;
  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = ANNINNE_SPHERES[SORTED_ORDER[i]];
    const scale = fov / (fov + sphere.rotZ);
    const projRadius = sphere.radius * scale;
    if (projRadius <= 0) continue;

    const projX = halfW + sphere.rotX * scale;
    const projY = halfH + sphere.y * scale;
    const unitScale = projRadius * 0.01;

    const grad = getCachedLocalRadialGradient(
      ctx,
      sphere.gradKey,
      -30, -30, 10,
      0, 0, 100,
      sphere.stops
    );

    ctx.save();
    ctx.translate(projX, projY);
    ctx.scale(unitScale, unitScale);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// Flattened from: Animations/Pixelations/index.tsx
// ============================================================================
// Pixelation rendering logic for Anninne-Amelia Rose Julisus
export const Pixelations = {
  name: "Anninne-Amelia Pixelations",
  description: "8-bit pixel art representation of Anninne-Amelia.",
};

// ============================================================================
// Flattened from: Animations/Polygons/index.tsx
// ============================================================================
// Polygon rendering logic for Anninne-Amelia Rose Julisus
export const Polygons = {
  name: "Anninne-Amelia Polygons",
  description: "Low-poly representation of Anninne-Amelia.",
};

// ============================================================================
// Flattened from: Poodle.tsx
// ============================================================================
/**
 * Poodle.tsx
 * Core component for Anninne-Amelia Rose Julisus.
 * [PRESERVED ARTISTIC CRAFT: DO NOT ALTER WITHOUT PERMISSION]
 */

export { drawPoodlePOV };

export const AnninneAmeliaAsset = {
  name: "Anninne-Amelia Rose Julisus",
  description: ANNINNE_AMELIA_DESCRIPTION,
  color: "#ff4500", // Red-orange
  accessories: ["gold collar", "gold tiara", "diamond charm"],
};

export function AnninneAmeliaOverlay({ isLeaning, isGraspingCollar }: { isLeaning: boolean, isGraspingCollar: boolean }) {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end pb-20">
      {isLeaning && (
        <div className="text-white/40 text-sm font-medium mb-4 bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
          Leaning forward towards Anninne-Amelia's warm red-orange head...
        </div>
      )}
      {isGraspingCollar && (
        <div className="text-white/40 text-sm font-medium bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
          Grasping the gold collar...
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Elegant_Bark/Bow/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Elegant "BOW" Synthesizer
 */

export function playAnninneAmeliaBow(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  disableInternalEcho: boolean = false,
  isInternalReverbEnabled: boolean = false
) {
  const now = ctx.currentTime;
  const duration = 0.15;
  const volume = 0.55;

  const playSingleBow = (delay: number, baseVol: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = createPanner(x, y, z);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(650, now + delay);
    osc.frequency.exponentialRampToValueAtTime(1200, now + delay + 0.03);
    osc.frequency.exponentialRampToValueAtTime(350, now + delay + 0.13);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now + delay);
    filter.Q.setValueAtTime(4, now + delay);
    
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(baseVol, now + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.13);
    
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1300, now + delay);
    osc2.frequency.exponentialRampToValueAtTime(1900, now + delay + 0.03);
    osc2.frequency.exponentialRampToValueAtTime(480, now + delay + 0.13);
    
    gain2.gain.setValueAtTime(0, now + delay);
    gain2.gain.linearRampToValueAtTime(baseVol * 0.45, now + delay + 0.015);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.13);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    
    osc2.connect(gain2);
    gain2.connect(panner);
    
    panner.connect(sfxGain);
    
    osc.start(now + delay);
    osc2.start(now + delay);
    osc.stop(now + delay + duration);
    osc2.stop(now + delay + duration);
  };

  playSingleBow(0, volume);

  if (!disableInternalEcho) {
    const echoVolume = isInternalReverbEnabled ? volume * 0.6 : volume * 0.4;
    playSingleBow(0.12, echoVolume);
    playSingleBow(0.25, echoVolume * 0.5);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Elegant_Bark/Classic/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Classic Elegant Bark Synthesizer
 */


export const POODLE_BARK_MSG = "A Poodle Barks Elegantly";

export function playElegantBark(
  ctx: AudioContext, 
  sfxGain: GainNode, 
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0, 
  y: number = 0, 
  z: number = 0,
  disableInternalEcho: boolean = false,
  isInternalReverbEnabled: boolean = false,
  type: 'Generic' | 'BOW' = 'Generic',
  disableDescendingPitch: boolean = false
) {
  const now = ctx.currentTime;
  
  if (type === 'BOW') {
    playAnninneAmeliaBow(ctx, sfxGain, createPanner, x, y, z, disableInternalEcho, isInternalReverbEnabled);
    return;
  }
  
  const createYip = (delay: number, pitch: number, volume: number, isEcho: boolean = false, disableDescendingPitch: boolean = false) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = createPanner(x, y, z);
    
    const jitter = (Math.random() - 0.5) * (pitch * 0.0025);
    const naturalPitch = pitch + jitter;
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(naturalPitch, now + delay);
    if (!disableDescendingPitch) {
      osc.frequency.exponentialRampToValueAtTime(naturalPitch * 0.7, now + delay + 0.08);
    }
    
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(isEcho ? volume * 0.5 : volume, now + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(pitch, now + delay);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    
    panner.connect(sfxGain);
    
    osc.start(now + delay);
    osc.stop(now + delay + 0.08);
  };

  createYip(0, 1000, 0.5464, false, disableDescendingPitch);
  createYip(0.01, 950, 0.4373, false, disableDescendingPitch);

  if (!disableInternalEcho) {
    const echoVolume = isInternalReverbEnabled ? 0.3278 : 0.2187;
    createYip(0.12, 1000, echoVolume, true, disableDescendingPitch);
    createYip(0.25, 1000, echoVolume * 0.5, true, disableDescendingPitch);
  }
}

export function playEcholocationPulse(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0
) {
  playElegantBark(ctx, sfxGain, createPanner, x, y, z, false, false, 'BOW');
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Walk/Slow/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Slow Walk Synthesizer
 */


export function playAnninneAmeliaSlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  
  if (surfaceType === 'hard') {
    const playThump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.35, 50);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.28, 50, hasReverb);
  } else {
    const noiseSlice = getPooledNoiseSlice(ctx, 0.1);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseSlice.buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    noise.connect(gain);
    sfxConnector(gain, hasReverb);
    noise.start(now, noiseSlice.offset, noiseSlice.duration);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Walk/VerySlow/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Very Slow Walk Synthesizer
 */


export function playAnninneAmeliaVerySlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  
  if (surfaceType === 'hard') {
    const playThump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.3, 50);
    playThump(now + 0.15, 0.3, 50);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.25, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.15, 0.25, 50, hasReverb);
  } else {
    const noiseSlice = getPooledNoiseSlice(ctx, 0.1);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseSlice.buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    noise.connect(gain);
    sfxConnector(gain, hasReverb);
    noise.start(now, noiseSlice.offset, noiseSlice.duration);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Walk/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Walk Synthesizer
 */


export const ANNINNE_AMELIA_NYHABINGHI_WALK = {
  timing: [0, 0.25, 0.5, 0.75],
  volumes: [0.2, 0.25, 0.2, 0.3],
  pitches: [50, 45, 50, 45]
};


export function playAnninneAmeliaWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  area: string
) {
  const now = ctx.currentTime;

  const playThump = (time: number, volume: number, freq: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, time + 0.1);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(gain);
    sfxConnector(gain, hasReverb);
    osc.start(time);
    osc.stop(time + 0.1);
  };

  const playGrassSwish = (time: number, volume: number) => {
    const noiseSlice = getPooledNoiseSlice(ctx, 0.2);
    const noise = ctx.createBufferSource();
    noise.buffer = noiseSlice.buffer;
    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(900, time);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, time);
    filter.Q.setValueAtTime(1.2, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 0.5, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    noise.connect(hpFilter);
    hpFilter.connect(filter);
    filter.connect(gain);
    sfxConnector(gain, hasReverb);
    noise.start(time, noiseSlice.offset, noiseSlice.duration);
  };

  if (surfaceType === 'hard') {
    ANNINNE_AMELIA_NYHABINGHI_WALK.timing.forEach((offset, i) => {
      playThump(now + offset, ANNINNE_AMELIA_NYHABINGHI_WALK.volumes[i], ANNINNE_AMELIA_NYHABINGHI_WALK.pitches[i]);
    });
  } else if (surfaceType === 'carpet') {
    ANNINNE_AMELIA_NYHABINGHI_WALK.timing.forEach((offset, i) => {
      playCarpetStep(
        ctx,
        sfxConnector,
        now + offset,
        ANNINNE_AMELIA_NYHABINGHI_WALK.volumes[i] * 0.85,
        ANNINNE_AMELIA_NYHABINGHI_WALK.pitches[i],
        hasReverb
      );
    });
  } else {
    playGrassSwish(now, 0.4);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Acceleration/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Acceleration Synthesizer
 */

export function playAccelerationSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(450, now + 0.5);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  osc.connect(gain);
  sfxConnector(gain, hasReverb);

  osc.start(now);
  osc.stop(now + 0.5);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Canter/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Canter Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 3-beat rocking rhythm]
 */


export function playAnninneAmeliaCanter(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  
  if (surfaceType === 'hard') {
    const playThump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.35, 75);
    playThump(now + 0.2, 0.32, 70);
    playThump(now + 0.45, 0.38, 65);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.35 * 0.78, 72, hasReverb, 0.09);
    playCarpetStep(ctx, sfxConnector, now + 0.2, 0.32 * 0.78, 68, hasReverb, 0.09);
    playCarpetStep(ctx, sfxConnector, now + 0.45, 0.38 * 0.78, 63, hasReverb, 0.09);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.45);
    playSwish(now + 0.2, 0.35);
    playSwish(now + 0.45, 0.4);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Deceleration/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Deceleration Synthesizer
 */

export function playDecelerationSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(450, now);
  osc.frequency.exponentialRampToValueAtTime(150, now + 0.5);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  osc.connect(gain);
  sfxConnector(gain, hasReverb);

  osc.start(now);
  osc.stop(now + 0.5);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Gallop/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Gallop Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 1-2-3 (400ms) pattern]
 */

export const ANNINNE_AMELIA_GALLOP = {
  timing: [0, 0.08, 0.2],
  volumes: [0.25, 0.3, 0.5],
  pitches: [55, 50, 45]
};


export function playAnninneAmeliasGallop(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  area: string
) {
  const now = ctx.currentTime;

  const playThump = (time: number, volume: number, freq: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, time + 0.1);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(gain);
    sfxConnector(gain, hasReverb);
    osc.start(time);
    osc.stop(time + 0.1);
  };

  const playGrassSwish = (time: number, volume: number) => {
    const swishDur = 0.2;
    const { buffer, offset } = getPooledNoiseSlice(ctx, swishDur);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(1000, time);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2000, time);
    filter.frequency.exponentialRampToValueAtTime(1200, time + 0.12);
    filter.Q.setValueAtTime(1.5, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 0.6, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    noise.connect(hpFilter);
    hpFilter.connect(filter);
    filter.connect(gain);
    sfxConnector(gain, hasReverb);
    noise.start(time, offset, swishDur);
  };

  if (surfaceType === 'hard') {
    ANNINNE_AMELIA_GALLOP.timing.forEach((offset, i) => {
      playThump(now + offset, ANNINNE_AMELIA_GALLOP.volumes[i], ANNINNE_AMELIA_GALLOP.pitches[i]);
    });
  } else if (surfaceType === 'carpet') {
    ANNINNE_AMELIA_GALLOP.timing.forEach((offset, i) => {
      playCarpetStep(
        ctx,
        sfxConnector,
        now + offset,
        ANNINNE_AMELIA_GALLOP.volumes[i] * 0.85,
        ANNINNE_AMELIA_GALLOP.pitches[i],
        hasReverb
      );
    });
  } else {
    playGrassSwish(now, 0.65);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Trot/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Trot Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 2-beat steady rhythm]
 */


export function playAnninneAmeliaTrot(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  
  if (surfaceType === 'hard') {
    const playThump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.3, 80);
    playThump(now + 0.35, 0.28, 76);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.3 * 0.8, 76, hasReverb, 0.085);
    playCarpetStep(ctx, sfxConnector, now + 0.35, 0.28 * 0.8, 72, hasReverb, 0.085);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1300, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.45);
    playSwish(now + 0.35, 0.35);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Jump/Hop/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Hop Synthesizer
 */

export function playHopSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(350, now);
  osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.1);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Jump/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Jump Synthesizer
 */


export function playJumpSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);

  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.5);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Jump/Running/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Running Jump Synthesizer
 */


export function playRunningJumpSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;

  // 1. Tonal Sweep
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(100, now);
  osc.frequency.exponentialRampToValueAtTime(400, now + 0.3);
  oscGain.gain.setValueAtTime(0.3, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc.connect(oscGain);
  sfxConnector(oscGain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.4);

  // 2. Air / Wind Noise Sweep
  const noiseSlice = getPooledNoiseSlice(ctx, 0.4);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, now);
  filter.frequency.exponentialRampToValueAtTime(1500, now + 0.3);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.1, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  noise.connect(filter);
  filter.connect(noiseGain);
  sfxConnector(noiseGain, hasReverb);
  noise.start(now, noiseSlice.offset, noiseSlice.duration);
  noise.stop(now + 0.4);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Lean/Forward/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Lean Forward Synthesizer
 */


export function playLeanForwardSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0
) {
  const now = ctx.currentTime;
  const duration = 0.2;
  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(650, now);
  filter.frequency.exponentialRampToValueAtTime(450, now + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.04 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Lean/Upright/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Lean Upright Synthesizer
 */


export function playReturnUprightSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0
) {
  const now = ctx.currentTime;
  const duration = 0.2;
  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(450, now);
  filter.frequency.exponentialRampToValueAtTime(650, now + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.04 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Collar_Grasp/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Collar Grasp Synthesizer
 */

export function playCollarGraspSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0
) {
  const now = ctx.currentTime;
  const frequencies = [2200, 2700, 3200]; // Slightly higher for Anninne-Amelia
  frequencies.forEach(f => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    gain.gain.setValueAtTime(0.02 * volumeMultiplier, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(createPanner(x, y, z)).connect(sfxGain);
    osc.start();
    osc.stop(now + 0.1);
  });
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/General/index.tsx
// ============================================================================
export const ANNINNE_AMELIA_SYNTHESIZER_GENERAL = true;

// ============================================================================
// Flattened from: Sounds/Synthesizer/Pet_Sound/index.tsx
// ============================================================================
/**
 * Anninne-Amelia Rose Julisus: Petting Sound Synthesizer
 * [PRESERVED CRAFT: Amplified 4% louder (1.040)]
 */


export function playPetSound(
  ctx: AudioContext,
  sfxGain: GainNode,
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0,
  y: number = 0,
  z: number = 0,
  volumeMultiplier: number = 1.0
) {
  const now = ctx.currentTime;
  const duration = 0.4;
  const anninneMultiplier = 1.040; // 4% louder amplification

  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(450, now);
  filter.frequency.exponentialRampToValueAtTime(350, now + duration);
  
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.05 * volumeMultiplier * anninneMultiplier, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(panner);
  panner.connect(sfxGain);
  
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
  noise.stop(now + duration);
}

// ============================================================================
// Compatibility Aliases (PoodleSounds & Sound Manager)
// ============================================================================
// Legacy & Sound-Manager Compatibility Aliases
export const playAnninneAmeliaBark = playElegantBark;
export const playAnninneAmeliaEcholocationPulse = playEcholocationPulse;
export const playGallop = playAnninneAmeliasGallop;
export const playWalk = playAnninneAmeliaWalk;
export const playPoodleBark = playElegantBark;
export const playPoodleGallop = playAnninneAmeliasGallop;
export const playPoodleWalk = playAnninneAmeliaWalk;
export const playPoodleCanter = playAnninneAmeliaCanter;
export const playPoodleTrot = playAnninneAmeliaTrot;
export const playCanter = playAnninneAmeliaCanter;
export const playTrot = playAnninneAmeliaTrot;

// ============================================================================
// Flattened from: Description/ (Full Preserved Anatomical Tree)
// ============================================================================
export const Body = {
  ColorPalette: {},
  Fur: {},
  Geometry: {},
  Legs: {},
  Neck: {},
  Pixelations: {},
  Polygons: {},
  Skin: {
    PixelationsSkin: {
      name: "Pixelations Skin"
    },
    PolygonsSkin: {
      name: "Polygons Skin"
    },
    SkinColorPalette: {
      name: "Skin Color Palette"
    },
    ThreeDSkin: {
      name: "3-D Skin"
    },
    TwoDSkin: {
      name: "2-D Skin"
    }
  },
  Tail: {},
  ThreeD: {},
  TwoD: {}
};
