/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Abigail_Marigold_Kenyatta — Flattened Crafted Poodle Module
 * [PRESERVED ARTISTIC CRAFT: DO NOT ALTER WITHOUT PERMISSION]
 * Consolidates General, Core, 2-D/3-D Renderers, Movements, Full Synthesizer Suite, Accessories, and Anatomical Descriptions into one flat module.
 */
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
 * POODLE CORE FEATURES & DESIGN - Abigail Marigold Kenyatta
 * Centralized repository for the Poodle's identity, design, and core capabilities.
 */

export const POODLE_CORE = {
  identity: {
    name: "Abigail Marigold Kenyatta",
    audioName: "Abigail",
    description: "Abigail Marigold Kenyatta is an elegant ally poodle standing 5 feet 3 inches at the shoulder and 7 feet long. She is a refined masterpiece with a slender athletic form.",
  },
  design: {
    appearance: "Abigail has a refined cream or marigold shaded coat, a slender athletic head form (excluding ears), a warm dry pink nose with a mirror shine and no nostrils, and royal blue eyes. Her skin is a peach color. She wears a magnificent rose-gold tiara adorned with floral white decorations and a pink flower-shaped gem at its center. She wears a luxurious rose-gold collar with an embossed diamond pattern. Your legs are molded into her fur, creating a fused appearance. Her tail is 3 feet long and she is designed only for riding.",
    dimensions: {
      shoulderHeightFeet: 5.25, // 5'3"
      lengthFeet: 7,
      headWidthInches: 41.5, // Slender athletic head, excludes ears (precision update)
      headHeightInches: 38, // Slender athletic head, excludes ears (precision update)
      tailLengthFeet: 3
    }
  },
  mechanics: {
    gallopRhythm: "Standardization AA: 300ms (1-2-3) rhythm.",
    elegantBark: "Standardized Elegant Bark (Pitch-scaled for Abigail).",
    headStability: "Head position is locked to the poodle's rhythm and is independent of the rider's lean.",
  }
};

export const ABIGAIL_DESCRIPTION = POODLE_CORE.identity.description + " " + POODLE_CORE.design.appearance;

// ============================================================================
// Flattened from: Core/index.tsx
// ============================================================================
export const AbigailCore = {
  POODLE_CORE,
  ABIGAIL_DESCRIPTION
};

// ============================================================================
// Flattened from: Accessories/Collar/index.tsx
// ============================================================================
// Collar accessory logic for Abigail Marigold Kenyatta
export const Collar = {
  name: "Rose Gold Collar",
  description: "A rose gold collar with embossed diamond pattern.",
};

// ============================================================================
// Flattened from: Accessories/Tiara/index.tsx
// ============================================================================
// Tiara accessory logic for Abigail Marigold Kenyatta
export const Tiara = {
  name: "Rose Gold Tiara",
  description: "A rose gold tiara with flower decorations and a flower-shaped gem.",
  heightFeet: 9.0,
};

// ============================================================================
// Flattened from: Movements/MovementPowerhouse.ts
// ============================================================================
/**
 * Abigail Marigold Kenyatta: Movement Logic
 * Featuring the unique 1-2-3 (300ms) gallop rhythm.
 * [CRAFTSMANSHIP: Ally Character Preset]
 */

export const GALLOP_INTERVAL_MS = 300;

export interface GallopRhythm {
  beats: number[]; 
  cycleLength: number;
}

/**
 * Unique 300ms Gallop for Abigail Marigold Kenyatta
 */
export const ABIGAIL_GALLOP: GallopRhythm = {
  beats: [0, 0.45, 0.75], // Faster 1-2-3 pattern (300ms interval)
  cycleLength: 3.5
};

export function getAbigailGallopRhythm(): GallopRhythm {
  return ABIGAIL_GALLOP;
}

// ============================================================================
// Flattened from: Animations/2-D/index.tsx
// ============================================================================
/**
 * Abigail Marigold Kenyatta: 2nd-Rendering
 * Featuring refined craftsmanship for the ally character.
 */


let lastLogTime = 0;
const LOG_INTERVAL = 5000;

const abigailRng = createSeededPRNG(0xab19a11);

export const ABIGAIL_FUR_RANDOM = Array.from({ length: 80 }, () => ({
  angle: abigailRng() * Math.PI * 2,
  r: 35 + abigailRng() * 20
}));

// Precomputed deterministic fur radii (200) and hair strands (60) — eliminates 380 Math.random() calls/frame
const ABIGAIL_FUR_STROKES = Array.from({ length: 200 }, (_, i) => {
  const angle = (i / 200) * Math.PI * 2;
  return {
    isFront: i < 120,
    cos: Math.cos(angle),
    sin: Math.sin(angle),
    rFactor: 0.1 + abigailRng() * 0.9,
  };
});

const ABIGAIL_HAIR_STRANDS = Array.from({ length: 60 }, () => ({
  dx: -90 + abigailRng() * 180,
  dy: -40 + abigailRng() * 20,
  len: 120 + abigailRng() * 40,
}));

export const ABIGAIL_DIMENSIONS = {
    shoulderHeightFeet: 5.25, 
    totalHeightFeet: 8.0, 
    tiaraHeightFeet: 9.0, 
    headWidth: 100.8, // Excludes ears (precision update)
    headHeight: 86.4, // Excludes ears (precision update) 
    headScale: 1.15,
    neckWidth: 65,
    description: "Elegant, slender, and athletic build finalized via scientific precision."
};

export function drawAbigailRiderView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLeaning: boolean,
  time: number,
  isPetting: boolean = false,
  lastPetTime: number = 0
) {
  const centerX = width / 2;
  const bottomY = height - 50;
  
  ctx.save();

  const tailWagSpeed = isPetting ? 15 : 6;
  const tailWagRange = isPetting ? 0.3 : 0.1;
  const gallopTime = (time * 1000) % 300;
  const gallopBounce = Math.sin((gallopTime / 300) * Math.PI) * 4;
  const leanOffset = isLeaning ? 45 : 0;
  
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;
  
  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics('AbigailRenderer', `Rendering Abigail. Gallop (300ms) Bounce: ${poodleYOffset.toFixed(1)}`);
    lastLogTime = now;
  }

  const breathing = Math.sin(time * 3.5) * 4;
  
  const bodyY = bottomY - 150 + poodleYOffset;
  const bodyRadius = 110 + breathing * 0.4;
  const bodyGradFront = getCachedLocalRadialGradient(
    ctx,
    'abigail|bodyFront',
    -35, -20, 15,
    0, 0, 110,
    [[0, "#fffaf0"], [1, "#fdf5e6"]]
  );
  ctx.save();
  ctx.translate(centerX, bodyY);
  ctx.fillStyle = bodyGradFront;
  ctx.beginPath();
  ctx.ellipse(0, 0, bodyRadius, 100 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const backY = bodyY + 30; 
  const backRadius = 100 + breathing * 0.3;
  const bodyGradBack = getCachedLocalRadialGradient(
    ctx,
    'abigail|bodyBack',
    -30, -15, 10,
    0, 0, 100,
    [[0, "#fffaf0"], [1, "#f5f5dc"]]
  );
  ctx.save();
  ctx.translate(centerX, backY);
  ctx.fillStyle = bodyGradBack;
  ctx.beginPath();
  ctx.ellipse(0, 0, backRadius, 90 + breathing * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < ABIGAIL_FUR_STROKES.length; i++) {
    const s = ABIGAIL_FUR_STROKES[i];
    const currentY = s.isFront ? bodyY : backY;
    const currentRadius = s.isFront ? bodyRadius : backRadius;
    const r = currentRadius * s.rFactor;
    const fx = centerX + s.cos * r;
    const fy = currentY + s.sin * r * 0.9;
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + s.cos * 5, fy + s.sin * 5);
  }
  ctx.stroke();

  const riderY = bottomY - 210 + riderYOffset;
  const riderWidth = 70; 
  const riderHeight = 90;
  const riderGrad = getCachedLocalLinearGradient(
    ctx,
    'abigail|rider',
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
  ctx.arc(centerX, riderY - 60, 20, 0, Math.PI * 2);
  ctx.fill();

  const legFusionDepth = 25; 
  ctx.save();
  ctx.translate(centerX, bottomY - 80 + riderYOffset + legFusionDepth);
  
  const legGrad = getCachedLocalLinearGradient(
    ctx,
    'abigail|leg',
    -80, -60,
    -20, 60,
    [[0, "#00008b"], [1, "#000044"]]
  );
  ctx.fillStyle = legGrad;
  
  ctx.beginPath();
  ctx.ellipse(-42, 0, 25, 55, Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(42, 0, 25, 55, -Math.PI / 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const headRadiusX = ABIGAIL_DIMENSIONS.headWidth / 2;
  const headRadiusY = ABIGAIL_DIMENSIONS.headHeight / 2;
  const headY = bottomY - 187.2 + poodleYOffset; 
  const hScale = ABIGAIL_DIMENSIONS.headScale;

  ctx.strokeStyle = "rgba(253, 245, 230, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < ABIGAIL_HAIR_STRANDS.length; i++) {
    const h = ABIGAIL_HAIR_STRANDS[i];
    const hairX = centerX + h.dx;
    const hairY = headY + h.dy;
    ctx.moveTo(hairX, hairY);
    ctx.bezierCurveTo(hairX + 20, hairY + h.len / 2, hairX - 20, hairY + h.len, hairX, hairY + h.len);
  }
  ctx.stroke();
  
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'abigail|head',
    -15 * hScale, -15 * hScale, 10 * hScale,
    0, 0, headRadiusX,
    [[0, "#fffaf0"], [1, "#faf0e6"]]
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, headRadiusX, headRadiusY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tiaraY = headY - headRadiusY - 15; 
  ctx.fillStyle = "#b76e79"; 
  ctx.beginPath();
  ctx.moveTo(centerX - 60, tiaraY);
  ctx.quadraticCurveTo(centerX, tiaraY - 40, centerX + 60, tiaraY);
  ctx.lineTo(centerX + 60, tiaraY + 15);
  ctx.quadraticCurveTo(centerX, tiaraY - 25, centerX - 60, tiaraY + 15);
  ctx.closePath();
  ctx.fill();

  for (let i = -2; i <= 2; i++) {
    const fx = centerX + i * 25;
    const fy = tiaraY - 5 - (Math.abs(i) === 0 ? 10 : 0);
    ctx.fillStyle = "#fffaf0"; 
    ctx.beginPath();
    for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const px = fx + Math.cos(pa) * 6;
        const py = fy + Math.sin(pa) * 6;
        ctx.moveTo(px + 5, py);
        ctx.arc(px, py, 5, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = "#ffdb58"; 
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const fx = centerX;
  const fy = tiaraY - 15;
  
  ctx.fillStyle = "#ffb6c1"; 
  ctx.beginPath();
  for (let p = 0; p < 6; p++) {
    const pa = (p / 6) * Math.PI * 2;
    const px = fx + Math.cos(pa) * 15;
    const py = fy + Math.sin(pa) * 15;
    ctx.moveTo(px + 12, py);
    ctx.ellipse(px, py, 12, 8, pa, 0, Math.PI * 2);
  }
  ctx.fill();
  
  const gemGrad = getCachedLocalRadialGradient(
    ctx,
    'abigail|gem',
    -5, -5, 2,
    0, 0, 15,
    [[0, "#ffffff"], [0.3, "#ff69b4"], [1, "#c71585"]]
  );
  ctx.save();
  ctx.translate(fx, fy);
  ctx.fillStyle = gemGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.arc(fx - 4, fy - 4, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 165, 0, 0.15)"; 
  ctx.beginPath();
  ctx.ellipse(centerX + 20, headY - 30, 40, 20, Math.PI/4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#4169e1"; 
  ctx.beginPath();
  ctx.arc(centerX - 25 * hScale, headY - 5, 7 * hScale, 0, Math.PI * 2);
  ctx.arc(centerX + 25 * hScale, headY - 5, 7 * hScale, 0, Math.PI * 2);
  ctx.fill();

  const noseY = headY + 25;
  const noseWidth = 14 * hScale;
  const noseHeight = 9 * hScale;
  const noseGrad = getCachedLocalRadialGradient(
    ctx,
    'abigail|nose',
    -3 * hScale, -2 * hScale, 2 * hScale,
    0, 0, noseWidth,
    [[0, "#ffc0cb"], [0.7, "#ffb6c1"], [1, "#ff69b4"]]
  );
  ctx.save();
  ctx.translate(centerX, noseY);
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, noseWidth, noseHeight, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(centerX - 5 * hScale, noseY - 3 * hScale, 6 * hScale, 3 * hScale, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(centerX - 7 * hScale, noseY - 4 * hScale, 1.5 * hScale, 0, Math.PI * 2);
  ctx.fill();

  const collarY = bottomY - 135 + poodleYOffset;
  ctx.fillStyle = "#b76e79"; 
  ctx.beginPath();
  // @ts-ignore
  if (ctx.roundRect) {
    // @ts-ignore
    ctx.roundRect(centerX - 65, collarY, 130, 25, 5);
  } else {
    ctx.rect(centerX - 65, collarY, 130, 25);
  }
  ctx.fill();
  
  ctx.strokeStyle = "rgba(0, 0, 0, 0.1)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const dx = centerX - 50 + i * 25;
    ctx.moveTo(dx, collarY + 5);
    ctx.lineTo(dx + 10, collarY + 12.5);
    ctx.lineTo(dx, collarY + 20);
    ctx.lineTo(dx - 10, collarY + 12.5);
    ctx.closePath();
  }
  ctx.stroke();

  ctx.fillStyle = "rgba(224, 255, 255, 0.9)";
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const dx = centerX - 50 + i * 25;
    ctx.moveTo(dx, collarY + 8);
    ctx.lineTo(dx + 5, collarY + 12.5);
    ctx.lineTo(dx, collarY + 17);
    ctx.lineTo(dx - 5, collarY + 12.5);
    ctx.closePath();
  }
  ctx.fill();

  ctx.fillStyle = "white";
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const dx = centerX - 50 + i * 25;
    ctx.moveTo(dx - 0.5, collarY + 10);
    ctx.arc(dx - 2, collarY + 10, 1.5, 0, Math.PI * 2);
  }
  ctx.fill();

  if (isPetting) {
    const petDuration = 0.7;
    const elapsedTime = time - (lastPetTime / 1000);
    const progress = Math.min(elapsedTime / petDuration, 1);
    
    const startY = headY + 20; 
    const endY = headY + 120; 
    const currentY = startY + (endY - startY) * progress;
    
    const handX = centerX - 55;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'abigail|hand',
      -5, -5, 5,
      0, 0, 25,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(handX, currentY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    const rightHandY = bottomY - 100 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX + 60, rightHandY, 20, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const handY = bottomY - 100 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX - 60, handY, 20, 0, Math.PI * 2);
    ctx.arc(centerX + 60, handY, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ============================================================================
// Flattened from: Animations/3-D/index.tsx
// ============================================================================
/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Abigail Marigold Kenyatta.
 */

let lastLogTime3D = 0;
const LOG_INTERVAL_3D = 5000;
const FOV = 800;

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

export const ABIGAIL_3D_CALIBRATION = {
  shoulderHeightFeet: 5.25, // 5 feet 3 inches
  lengthFeet: 7.0,
  tailLengthFeet: 3.0,
  gallopCycleMs: 300,
  headStabilityLocked: true,
} as const;

const ABIGAIL_SPHERES: MutableSphere3D[] = [
  // Slender athletic front torso
  { x: 0, y: 98, z: 75, radius: 106, rotX: 0, rotZ: 75, gradKey: 'abigail3d|#fffaf0|#f5deb3', stops: [[0, '#fffaf0'], [1, '#f5deb3']] },
  // Rear torso
  { x: 0, y: 82, z: -78, radius: 112, rotX: 0, rotZ: -78, gradKey: 'abigail3d|#fffaf0|#edd7ad', stops: [[0, '#fffaf0'], [1, '#edd7ad']] },
  // Slender athletic head form
  { x: 0, y: -115, z: -145, radius: 88, rotX: 0, rotZ: -145, gradKey: 'abigail3d|#fffaf0|#faf0e6', stops: [[0, '#fffaf0'], [1, '#faf0e6']] },
  // Long flowing waves
  { x: -86, y: -95, z: -135, radius: 44, rotX: -86, rotZ: -135, gradKey: 'abigail3d|#fffaf0|#fdf5e6', stops: [[0, '#fffaf0'], [1, '#fdf5e6']] },
  { x: 86, y: -95, z: -135, radius: 44, rotX: 86, rotZ: -135, gradKey: 'abigail3d|#fffaf0|#fdf5e6', stops: [[0, '#fffaf0'], [1, '#fdf5e6']] },
  // Rose-gold floral tiara center pink gem
  { x: 0, y: -206, z: -148, radius: 16, rotX: 0, rotZ: -148, gradKey: 'abigail3d|#ffffff|#ff69b4', stops: [[0, '#ffffff'], [1, '#ff69b4']] },
  // Tail pom
  { x: 0, y: 52, z: 208, radius: 34, rotX: 0, rotZ: 208, gradKey: 'abigail3d|#fffaf0|#f5deb3', stops: [[0, '#fffaf0'], [1, '#f5deb3']] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5, 6];

export function drawAbigail3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number = 0,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 3.5) * 3;
  // Standardization "AA" 300ms 1-2-3 gallop cycle
  const gallopTime = (time * 1000) % 300;
  const gallopBounce = Math.sin((gallopTime / 300) * Math.PI) * 4;

  ABIGAIL_SPHERES[0].y = 98 + gallopBounce;
  ABIGAIL_SPHERES[0].radius = 106 + breathing;
  ABIGAIL_SPHERES[1].y = 82 + gallopBounce;
  ABIGAIL_SPHERES[1].radius = 112 + breathing * 1.1;
  ABIGAIL_SPHERES[2].y = -115 + gallopBounce;
  ABIGAIL_SPHERES[3].y = -95 + gallopBounce;
  ABIGAIL_SPHERES[4].y = -95 + gallopBounce;
  ABIGAIL_SPHERES[5].y = -206 + gallopBounce;
  ABIGAIL_SPHERES[6].y = 52 + gallopBounce + Math.sin(time * 6) * 14;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = ABIGAIL_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = ABIGAIL_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = ABIGAIL_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && ABIGAIL_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const now = Date.now();
  if (now - lastLogTime3D > LOG_INTERVAL_3D) {
    DiagnosticManager.logGraphics(
      'Abigail3DRenderer',
      `Rendering Abigail 3-D. Angle: ${angleY.toFixed(1)}`
    );
    lastLogTime3D = now;
  }

  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = ABIGAIL_SPHERES[SORTED_ORDER[i]];
    const scale = FOV / (FOV + sphere.rotZ);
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
// Pixelation rendering logic for Abigail Marigold Kenyatta
export const Pixelations = {
  name: "Abigail Pixelations",
  description: "8-bit pixel art representation of Abigail Marigold Kenyatta.",
};

// ============================================================================
// Flattened from: Animations/Polygons/index.tsx
// ============================================================================
// Polygon rendering logic for Abigail Marigold Kenyatta
export const Polygons = {
  name: "Abigail Polygons",
  description: "Low-poly representation of Abigail Marigold Kenyatta.",
};

// ============================================================================
// Flattened from: Poodle.tsx
// ============================================================================
/**
 * Poodle.tsx
 * Core component for Abigail Marigold Kenyatta.
 */


export const AbigailAsset = {
  name: "Abigail Marigold Kenyatta",
  description: ABIGAIL_DESCRIPTION,
  color: "#f5f5dc", // Cream
  accessories: ["rose-gold collar", "rose-gold tiara"],
};

export function AbigailOverlay({ isLeaning }: { isLeaning: boolean }) {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end pb-20">
      {isLeaning && (
        <div className="text-white/40 text-sm font-medium mb-4 bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
          Leaning forward towards Abigail's warm cream head...
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Elegant_Bark/Bow/index.tsx
// ============================================================================
/**
 * Abigail Marigold Kenyatta: Elegant "BOW" Synthesizer
 */

export function playAbigailBow(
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
    osc.frequency.setValueAtTime(520, now + delay);
    osc.frequency.exponentialRampToValueAtTime(960, now + delay + 0.03);
    osc.frequency.exponentialRampToValueAtTime(280, now + delay + 0.13);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1120, now + delay);
    filter.Q.setValueAtTime(4, now + delay);
    
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(baseVol, now + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.13);
    
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1040, now + delay);
    osc2.frequency.exponentialRampToValueAtTime(1520, now + delay + 0.03);
    osc2.frequency.exponentialRampToValueAtTime(384, now + delay + 0.13);
    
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
    playSingleBow(0.15, echoVolume);
    playSingleBow(0.30, echoVolume * 0.5);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Elegant_Bark/Classic/index.tsx
// ============================================================================
/**
 * Abigail Marigold Kenyatta: Classic Elegant Bark Synthesizer
 */


export const ABIGAIL_BARK_MSG = "Abigail Marigold Kenyatta Barks Elegantly";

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
    playAbigailBow(ctx, sfxGain, createPanner, x, y, z, disableInternalEcho, isInternalReverbEnabled);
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

  createYip(0, 800, 0.5542, false, disableDescendingPitch);
  createYip(0.01, 750, 0.4435, false, disableDescendingPitch);

  if (!disableInternalEcho) {
    const echoVolume = isInternalReverbEnabled ? 0.3426 : 0.2286;
    createYip(0.15, 800, echoVolume, true, disableDescendingPitch);
    createYip(0.3, 800, echoVolume * 0.5, true, disableDescendingPitch);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Walk/Slow/index.tsx
// ============================================================================
export function playSlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    const thump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, time + 0.10);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.10);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.10);
    };
    thump(now, 0.19, 51);
    thump(now + 0.36, 0.22, 46);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.17, 51, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.36, 0.20, 46, hasReverb);
  } else {
    const swish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.14);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1350, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    swish(now, 0.24);
    swish(now + 0.36, 0.21);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Walk/VerySlow/index.tsx
// ============================================================================
export function playVerySlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    const thump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, time + 0.11);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.11);
    };
    thump(now, 0.17, 48);
    thump(now + 0.50, 0.19, 43);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.15, 48, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.50, 0.17, 43, hasReverb);
  } else {
    const swish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1250, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    swish(now, 0.20);
    swish(now + 0.50, 0.18);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Walk/index.tsx
// ============================================================================
export function playPoodleWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    const thump = (time: number, volume: number, freq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, time + 0.09);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.09);
    };
    thump(now, 0.22, 54);
    thump(now + 0.22, 0.26, 49);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.19, 54, hasReverb, 0.08);
    playCarpetStep(ctx, sfxConnector, now + 0.22, 0.23, 49, hasReverb, 0.08);
  } else {
    const swish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.13);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1450, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    swish(now, 0.29);
    swish(now + 0.22, 0.25);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Acceleration/index.tsx
// ============================================================================
export function playAcceleration(ctx: AudioContext, sfxConnector: (node: AudioNode, hasReverb: boolean) => void, surfaceType: SynthSurfaceType, hasReverb: boolean) {
  // Stub for Abigail Acceleration
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Canter/index.tsx
// ============================================================================
/**
 * Abigail Marigold Kenyatta: Canter Synthesizer
 * Nimble Standardization "AA" 3-beat canter matching Abigail's 300ms gallop cadence.
 */


export function playCanter(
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
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, time + 0.085);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.085);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.085);
    };

    playThump(now, 0.26, 65);
    playThump(now + 0.16, 0.24, 61);
    playThump(now + 0.36, 0.30, 57);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.23, 63, hasReverb, 0.08);
    playCarpetStep(ctx, sfxConnector, now + 0.16, 0.20, 59, hasReverb, 0.08);
    playCarpetStep(ctx, sfxConnector, now + 0.36, 0.26, 55, hasReverb, 0.09);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.13);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.35);
    playSwish(now + 0.16, 0.27);
    playSwish(now + 0.36, 0.32);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Deceleration/index.tsx
// ============================================================================
export function playDeceleration(ctx: AudioContext, sfxConnector: (node: AudioNode, hasReverb: boolean) => void, surfaceType: SynthSurfaceType, hasReverb: boolean) {
  // Stub for Abigail Deceleration
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Gallop/index.tsx
// ============================================================================
/**
 * Abigail Marigold Kenyatta: Gallop Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 300ms rhythm]
 */


export function playAbigailGallop(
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
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, time + 0.08);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    osc.connect(gain);
    sfxConnector(gain, hasReverb);
    osc.start(time);
    osc.stop(time + 0.08);
  };

  const playGrassSwish = (time: number, volume: number) => {
    const swishDur = 0.15;
    const { buffer, offset } = getPooledNoiseSlice(ctx, swishDur);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(900, time);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2000, time);
    filter.frequency.exponentialRampToValueAtTime(1200, time + 0.1);
    filter.Q.setValueAtTime(1.5, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 0.6, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    noise.connect(hpFilter);
    hpFilter.connect(filter);
    filter.connect(gain);
    sfxConnector(gain, hasReverb);
    noise.start(time, offset, swishDur);
  };

  if (surfaceType === 'hard') {
    playThump(now, 0.28, 62);
    playThump(now + 0.06, 0.33, 57);
    playThump(now + 0.15, 0.55, 52); 
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.24, 62, hasReverb, 0.075);
    playCarpetStep(ctx, sfxConnector, now + 0.06, 0.28, 57, hasReverb, 0.075);
    playCarpetStep(ctx, sfxConnector, now + 0.15, 0.44, 52, hasReverb, 0.085);
  } else {
    playGrassSwish(now, 0.65);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Trot/index.tsx
// ============================================================================
/**
 * Abigail Marigold Kenyatta: Trot Synthesizer
 * Lively Standardization "AA" 2-beat trot.
 */


export function playTrot(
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
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, time + 0.085);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.085);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.085);
    };

    playThump(now, 0.28, 70);
    playThump(now + 0.28, 0.25, 66);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.24, 68, hasReverb, 0.08);
    playCarpetStep(ctx, sfxConnector, now + 0.28, 0.21, 64, hasReverb, 0.08);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.13);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.34);
    playSwish(now + 0.28, 0.28);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Jump/index.tsx
// ============================================================================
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

export function playHopSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  playJumpSound(ctx, sfxConnector, hasReverb);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Lean/index.tsx
// ============================================================================
export function playLeanForwardSound(ctx: AudioContext, sfxGain: GainNode, createPanner: (x: number, y: number, z: number) => PannerNode, x: number, y: number, z: number, volumeMultiplier: number = 1.0) {
  const now = ctx.currentTime;
  const noiseSlice = getPooledNoiseSlice(ctx, 0.2);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(600, now);
  filter.frequency.exponentialRampToValueAtTime(400, now + 0.2);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.04 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
}

export function playReturnUprightSound(ctx: AudioContext, sfxGain: GainNode, createPanner: (x: number, y: number, z: number) => PannerNode, x: number, y: number, z: number, volumeMultiplier: number = 1.0) {
  const now = ctx.currentTime;
  const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.exponentialRampToValueAtTime(600, now + 0.15);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.03 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Collar_Grasp/index.tsx
// ============================================================================
export function playCollarGraspSound(ctx: AudioContext, sfxGain: GainNode, createPanner: (x: number, y: number, z: number) => PannerNode, x: number, y: number, z: number, volumeMultiplier: number = 1.0) {
  const now = ctx.currentTime;
  const noiseSlice = getPooledNoiseSlice(ctx, 0.1);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(1000, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.05 * volumeMultiplier, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(createPanner(x, y, z)).connect(sfxGain);
  noise.start(ctx.currentTime, noiseSlice.offset, noiseSlice.duration);
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/General/index.tsx
// ============================================================================
export const ABIGAIL_SYNTHESIZER_GENERAL = true;

// ============================================================================
// Flattened from: Sounds/Synthesizer/Pet_Sound/index.tsx
// ============================================================================
/**
 * Abigail Marigold Kenyatta: Petting Sound Synthesizer
 * [PRESERVED CRAFT: Amplified 5% louder (1.050)]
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
  const abigailMultiplier = 1.050; // 5% louder amplification

  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(350, now);
  filter.frequency.exponentialRampToValueAtTime(250, now + duration);
  
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.05 * volumeMultiplier * abigailMultiplier, now + 0.1);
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
export const playAbigailBark = playElegantBark;
export const playPoodleBark = playElegantBark;
export const playAbigailGallopLogic = playAbigailGallop;
export const playPoodleGallop = playAbigailGallop;

// ============================================================================
// Flattened from: Description/ (Full Preserved Anatomical Tree)
// ============================================================================
export const Accessories = {
  ColorPalette: {
    primary: "#FFFFFF",
    secondary: "#000000",
    accent: "#FF0000",
    shading: true
  },
  Geometry: {
    name: "Geometric bounds",
    width: 10,
    height: 10,
    radius: 5
  },
  LeftArm: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Pixelations: {
    name: "Pixel-Art Matrix",
    grid: [],
    render: (ctx,x,y,size=2)=>{}
  },
  Polygons: {
    name: "Polygon Path",
    points: [],
    draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
  },
  RightArm: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  ThreeD: {
    name: "3-D Projection",
    project: (x,y,z,options)=>{return{x,y,scale:1}}
  },
  TwoD: {
    name: "2-D Rendering",
    render: (ctx,x,y,options)=>{}
  }
};

export const Body = {
  ColorPalette: {
    primary: "#FFFFFF",
    secondary: "#000000",
    accent: "#FF0000",
    shading: true
  },
  Fur: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Geometry: {
    name: "Geometric bounds",
    width: 10,
    height: 10,
    radius: 5
  },
  Legs: {
    BackLeft: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Paw: {
        ColorPalette: {
          primary: "#FFFFFF",
          secondary: "#000000",
          accent: "#FF0000",
          shading: true
        },
        Geometry: {
          name: "Geometric bounds",
          width: 10,
          height: 10,
          radius: 5
        },
        Pixelations: {
          name: "Pixel-Art Matrix",
          grid: [],
          render: (ctx,x,y,size=2)=>{}
        },
        Polygons: {
          name: "Polygon Path",
          points: [],
          draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
        },
        ThreeD: {
          name: "3-D Projection",
          project: (x,y,z,options)=>{return{x,y,scale:1}}
        },
        TwoD: {
          name: "2-D Rendering",
          render: (ctx,x,y,options)=>{}
        }
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    BackRight: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Paw: {
        ColorPalette: {
          primary: "#FFFFFF",
          secondary: "#000000",
          accent: "#FF0000",
          shading: true
        },
        Geometry: {
          name: "Geometric bounds",
          width: 10,
          height: 10,
          radius: 5
        },
        Pixelations: {
          name: "Pixel-Art Matrix",
          grid: [],
          render: (ctx,x,y,size=2)=>{}
        },
        Polygons: {
          name: "Polygon Path",
          points: [],
          draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
        },
        ThreeD: {
          name: "3-D Projection",
          project: (x,y,z,options)=>{return{x,y,scale:1}}
        },
        TwoD: {
          name: "2-D Rendering",
          render: (ctx,x,y,options)=>{}
        }
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    FrontLeft: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Paw: {
        ColorPalette: {
          primary: "#FFFFFF",
          secondary: "#000000",
          accent: "#FF0000",
          shading: true
        },
        Geometry: {
          name: "Geometric bounds",
          width: 10,
          height: 10,
          radius: 5
        },
        Pixelations: {
          name: "Pixel-Art Matrix",
          grid: [],
          render: (ctx,x,y,size=2)=>{}
        },
        Polygons: {
          name: "Polygon Path",
          points: [],
          draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
        },
        ThreeD: {
          name: "3-D Projection",
          project: (x,y,z,options)=>{return{x,y,scale:1}}
        },
        TwoD: {
          name: "2-D Rendering",
          render: (ctx,x,y,options)=>{}
        }
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    FrontRight: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Paw: {
        ColorPalette: {
          primary: "#FFFFFF",
          secondary: "#000000",
          accent: "#FF0000",
          shading: true
        },
        Geometry: {
          name: "Geometric bounds",
          width: 10,
          height: 10,
          radius: 5
        },
        Pixelations: {
          name: "Pixel-Art Matrix",
          grid: [],
          render: (ctx,x,y,size=2)=>{}
        },
        Polygons: {
          name: "Polygon Path",
          points: [],
          draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
        },
        ThreeD: {
          name: "3-D Projection",
          project: (x,y,z,options)=>{return{x,y,scale:1}}
        },
        TwoD: {
          name: "2-D Rendering",
          render: (ctx,x,y,options)=>{}
        }
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Neck: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Pixelations: {
    name: "Pixel-Art Matrix",
    grid: [],
    render: (ctx,x,y,size=2)=>{}
  },
  Polygons: {
    name: "Polygon Path",
    points: [],
    draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
  },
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
  Tail: {
    BallTip: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  ThreeD: {
    name: "3-D Projection",
    project: (x,y,z,options)=>{return{x,y,scale:1}}
  },
  TwoD: {
    name: "2-D Rendering",
    render: (ctx,x,y,options)=>{}
  }
};

export const Color_Palette = {
  ColorPalette: {
    primary: "#FFFFFF",
    secondary: "#000000",
    accent: "#FF0000",
    shading: true
  },
  PatternPalette: {
    name: "Pattern Palette",
    patterns: [
      "Solid",
      "Stripes",
      "Spots",
      "Polka_Dots"
    ]
  },
  TexturePalette: {
    name: "Texture Palette",
    textures: [
      "Smooth",
      "Curly",
      "Fluffy",
      "Wavy"
    ]
  }
};

export const Geometry = {
  Geometry: {
    name: "Geometric bounds",
    width: 10,
    height: 10,
    radius: 5
  }
};

export const Head = {
  ColorPalette: {
    primary: "#FFFFFF",
    secondary: "#000000",
    accent: "#FF0000",
    shading: true
  },
  Ears: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Left: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    Right: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Eyes: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Left: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    Right: {
      ColorPalette: {
        primary: "#FFFFFF",
        secondary: "#000000",
        accent: "#FF0000",
        shading: true
      },
      Geometry: {
        name: "Geometric bounds",
        width: 10,
        height: 10,
        radius: 5
      },
      Pixelations: {
        name: "Pixel-Art Matrix",
        grid: [],
        render: (ctx,x,y,size=2)=>{}
      },
      Polygons: {
        name: "Polygon Path",
        points: [],
        draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
      },
      ThreeD: {
        name: "3-D Projection",
        project: (x,y,z,options)=>{return{x,y,scale:1}}
      },
      TwoD: {
        name: "2-D Rendering",
        render: (ctx,x,y,options)=>{}
      }
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Geometry: {
    name: "Geometric bounds",
    width: 10,
    height: 10,
    radius: 5
  },
  Hair: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Nose: {
    ColorPalette: {
      primary: "#FFFFFF",
      secondary: "#000000",
      accent: "#FF0000",
      shading: true
    },
    Geometry: {
      name: "Geometric bounds",
      width: 10,
      height: 10,
      radius: 5
    },
    Pixelations: {
      name: "Pixel-Art Matrix",
      grid: [],
      render: (ctx,x,y,size=2)=>{}
    },
    Polygons: {
      name: "Polygon Path",
      points: [],
      draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
    },
    ThreeD: {
      name: "3-D Projection",
      project: (x,y,z,options)=>{return{x,y,scale:1}}
    },
    TwoD: {
      name: "2-D Rendering",
      render: (ctx,x,y,options)=>{}
    }
  },
  Pixelations: {
    name: "Pixel-Art Matrix",
    grid: [],
    render: (ctx,x,y,size=2)=>{}
  },
  Polygons: {
    name: "Polygon Path",
    points: [],
    draw: (ctx,points)=>{if(points.length===0)return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){ctx.lineTo(points[i].x,points[i].y)}ctx.closePath();ctx.fill()}
  },
  ThreeD: {
    name: "3-D Projection",
    project: (x,y,z,options)=>{return{x,y,scale:1}}
  },
  TwoD: {
    name: "2-D Rendering",
    render: (ctx,x,y,options)=>{}
  }
};
