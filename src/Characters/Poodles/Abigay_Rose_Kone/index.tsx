/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Abigay_Rose_Kone — Flattened Crafted Poodle Module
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
 * POODLE CORE FEATURES & DESIGN
 * Centralized repository for the Poodle's identity, design, and core capabilities.
 * HARDCODED CORE: This file is a self-contained powerhouse for Abigay Rose Kone's identity.
 */

export const POODLE_CORE = {
  identity: {
    name: "Abigay Rose Kone",
    audioName: "Abigay",
    description: "Core Feature: Abigay, a massive white poodle standing 6 feet tall at the shoulder (with her iconic larger head perched on top of her neck reaching 9 feet, and a total height of 10 feet including her enlarged tiara), designed for riding with the power of science, not pseudoscience! She is a majestic, living masterpiece of 3D craftsmanship.",
    rastafarian: "Core Feature: She's surprisingly Rastafarian, embracing a spirit of peace, love, and natural living!",
    opposesBabylon: "Core Feature: She Opposes Babylon, rejecting artificial constraints and embracing the freedom of the open path.",
    onlyDog: "Core Feature: She's an only dog who can't be walked with a 'Babylonian leash', only for riding. This emphasizes her unique role as a partner and steed.",
    ageGroup: "Core Feature: This poodle is for everyone of any age who wished to ride Abigay, a massive white poodle, not for little kids (because a definition of a kid is a baby goat!). It's a sophisticated adventure for the young at heart.",
  },
  design: {
    appearance: "Abigay has a massive white coat, a cartoon pink button round nose (warm and dry with a horizontal oval shape and no nostrils), and shiny blue eyes. Her iconic larger head is perched on top of her neck. Her skin is a refined peach color. She wears a pink collar with horizontal white diamonds and a large diamond charm, and an enlarged pink tiara with a 4-inch heart-shaped gem. Her body is 50 inches wide and 8 feet long, appearing as two spheres connected by thick fur. Your legs are molded into her fur, creating a fused appearance. Her paws have rounded toes and pink pads. Her tail is 3 feet long, standing diagonally at an acute angle with an enlarged furry ball tip.",
    size: "Core Feature: A poodle this large (8 feet long) is large enough for me to ride, I can go anywhere (#1 on my wish list!!)",
    height: "Core Feature: She stands 6 feet tall at the shoulder; her iconic larger head is perched on top of her neck at 9 feet, and her enlarged tiara reaches a total height of 10 feet. This makes her a truly massive and majestic poodle, perfectly sized for riding.",
    dimensions: {
      shoulderHeightFeet: 6,
      headHeightFeet: 9,
      totalHeightFeet: 10,
      lengthFeet: 8,
      widthInches: 50,
      headWidthInches: 56.25, // 25% larger than typical, excludes ears (precision update)
      headHeightInches: 50, // 25% larger than typical, excludes ears (precision update)
      tailLengthFeet: 3,
      tailBallTipEnlargement: "10%",
      tiaraHeartGemSizeInches: 4
    }
  },
  rider: {
    role: "Me (as a rider) - Core Feature as a partner who rides his poodle!",
    height: "Core Feature: The rider stands 5 feet, 4 inches tall, perfectly proportioned for riding a 10-foot poodle.",
    love: "Pressing 'H' to confirm there's love.",
  },
  environment: {
    checkedFlooring: "Core Feature: Pink and white checked ceramic flooring design, creating a vibrant and clean aesthetic.",
    grandTapestry: "Core Feature: A grand, hand-woven tapestry depicting history, adding a sense of depth and heritage to the foyer.",
    artwork: "Core Feature: Embossed artwork and carvings that can be felt, providing a tactile dimension to the environment.",
    ambientSound: "Core Feature: Ambient sound of the streets from the north doors, grounding the adventure in a living world.",
    gardenAndFoyer: "Core Feature: The 2000x2000 feet foyer and garden are expansive areas designed for ease of expansion and exploration.",
    nightSky: "Core Feature: Ultra Black night sky with a vibrant array of stars and a majestic, glowing moon.",
    lighting: "Core Feature: Gentle Glow lighting that adapts to the time of day, creating a warm and inviting atmosphere even at night.",
  },
  mechanics: {
    gallopRhythm: "Core Feature: Iconic 1-2-3 gallop rhythm pattern (400ms).",
    gallopName: "Empress Abigay's Gallop",
    secondaryGallopName: "Grassy Swish",
    gallopSound: "galloping thump",
    keyboardLayout: "Core Feature: Primary Keyboard Layout (Cedella Layout).",
    screenReaderFirst: "Core Feature: Screen-Reader First Approach (Prioritized as a core priority).",
    glassBarrierTip: "Core Tip: An ability to effortlessly go around the glass barrier of an upper foyer.",
  },
  developerComments: {
    dream: "Is a game what I make as a game what I dreamed to play!",
    role: "I am Aaron Johnson (nickname: 'Fairy-Rider'), a core developer, and a core artist!",
    status: "Masterpiece Finalized & Hardened: Abigay stands at her ultimate scale of 10 feet tall (including tiara). All core features, including her iconic larger head and 4-inch heart gem, are now hardened and centralized within the Primary_Characters directory for maximum performance.",
    isMasterpieceHardened: true,
    gameDescription: "Poodle Ride Adventure is an immersive, accessible adventure where you, the Fairy-Rider, ride Abigay Rose Kone, a massive white poodle standing 6 feet at the shoulder with her iconic larger head perched on top of her neck reaching 9 feet. This masterpiece is officially Babylon-free, using vintage 3D craftsmanship for maximum efficiency and a high-quality experience."
  }
};

export const ABIGAY_DESCRIPTION = POODLE_CORE.identity.description + " " + POODLE_CORE.design.appearance;

export const GAME_CORE_FEATURES = {
  notifications: {
    barkToggle: "Core Feature: Pressing 1 to toggle a notification for 'The poodle barks elegantly' (Off by default).",
    directionToggle: "Core Feature: Pressing 4 to truncate direction notifications (On by default).",
    jumpNotifications: "Core Feature: Jump Notifications (Experimental Feature still in the works for the future...)",
  },
  controls: {
    barkS: "Poodle's elegant bark: Always available with an 'S' key. Press for single bark, hold for gallop pattern.",
    leanL: "Pressing 'L' for leaning forward or go back to an upright position.",
    graspC: "Pressing 'C' to grasp her collar, or a default grasping technique.",
    loveH: "Pressing 'H' to confirm there's love.",
    petP: "Pressing 'P' to pet a poodle.",
    statusShiftM: "Pressing 'Shift-M' to check system status.",
  },
  physics: {
    runningJump: "Core Feature: Iconic running jump refined to stick with her gallop for precision, reducing sound bloat and ensuring a smooth, rhythmic experience.",
    gallopPhysics: "Core Feature: Physics-based gallop that responds to terrain, providing a realistic feel of weight and momentum.",
  }
};

// ============================================================================
// Flattened from: Core/index.tsx
// ============================================================================
export const AbigayCore = {
  POODLE_CORE,
  ABIGAY_DESCRIPTION,
  GAME_CORE_FEATURES
};

// ============================================================================
// Flattened from: Accessories/Collar/index.tsx
// ============================================================================
// Collar accessory logic for Abigay Rose Kone
export const Collar = {
  name: "Pink Collar",
  description: "A pink collar with horizontal white diamonds and a large diamond charm.",
};

// ============================================================================
// Flattened from: Accessories/Tiara/index.tsx
// ============================================================================
// Tiara accessory logic for Abigay Rose Kone
export const Tiara = {
  name: "Enlarged Pink Tiara",
  description: "A shiny pink tiara with a 4-inch heart-shaped gem.",
  heightInches: 12,
};

// ============================================================================
// Flattened from: Animations/Movements/MovementPowerhouse.ts
// ============================================================================
/**
 * MovementPowerhouse.ts
 * Centralized movement constants and rhythm logic for Abigay Rose Kone.
 * [PRESERVED ARTISTIC CRAFT: DO NOT ALTER WITHOUT PERMISSION]
 */

export interface GallopRhythm {
  beats: number[]; // relative timing of beats in a cycle
  cycleLength: number; // total units for one full cycle
}

/**
 * Iconic 1-2-3 gallop rhythm pattern (400ms rhythm)
 */
export const GALLOP_INTERVAL_MS = 400;

/**
 * Scientific Gallop Rhythm (3-beat gait)
 * Beat 1: Lead leg
 * Beat 2: Opposite hind and lead front
 * Beat 3: Opposite front
 * Followed by a period of suspension.
 */
export const CLASSIC_GALLOP: GallopRhythm = {
  beats: [0, 0.6, 0.9], // 1... 2-3...
  cycleLength: 3.0 // Distance units for one full gallop cycle
};

export const MODERN_GALLOP: GallopRhythm = {
  beats: [0, 0.8, 1.2], // Slightly slower/longer gait for modern mode
  cycleLength: 4.0
};

export const getGallopRhythm = (isClassicMode: boolean): GallopRhythm => {
  return isClassicMode ? CLASSIC_GALLOP : MODERN_GALLOP;
};

// ============================================================================
// Flattened from: 3-D/General/index.tsx
// ============================================================================
/**
 * 3-D Spherical Geometry Calibration for Abigay Rose Kone
 * Protected physical proportions mapped to 3-D space.
 */

export interface Point3DSpec {
  x: number;
  y: number;
  z: number;
}

export interface Sphere3DSpec {
  id: string;
  center: Point3DSpec;
  radius: number;
  baseColor: string;
  highlightColor: string;
}

export const ABIGAY_3D_CALIBRATION = {
  shoulderHeightFeet: 5.5,
  totalHeightFeet: 9.0,
  tiaraHeightFeet: 10.0,
  bodyWidthInches: 56,
  tailLengthFeet: 3.5,
  fov: 800,
  gallopCycleMs: 400,
  headStabilityLocked: true,
} as const;

export const ABIGAY_3D_SPHERE_MAP: Sphere3DSpec[] = [
  { id: 'chest', center: { x: 0, y: 100, z: 80 }, radius: 110, baseColor: '#d0d0d0', highlightColor: '#ffffff' },
  { id: 'torso_rear', center: { x: 0, y: 80, z: -80 }, radius: 120, baseColor: '#e0e0e0', highlightColor: '#ffffff' },
  { id: 'head', center: { x: 0, y: -120, z: -150 }, radius: 95, baseColor: '#f0f0f0', highlightColor: '#ffffff' },
  { id: 'ear_left', center: { x: -100, y: -100, z: -140 }, radius: 50, baseColor: '#f5f5f5', highlightColor: '#ffffff' },
  { id: 'ear_right', center: { x: 100, y: -100, z: -140 }, radius: 50, baseColor: '#f5f5f5', highlightColor: '#ffffff' },
  { id: 'tail_ball_tip', center: { x: 0, y: 50, z: 220 }, radius: 38, baseColor: '#e0e0e0', highlightColor: '#ffffff' },
];

// ============================================================================
// Flattened from: Animations/2-D/index.tsx
// ============================================================================
/**
 * POODLE RENDERER (2-D)
 * Centralized canvas rendering logic for Abigay Rose Kone.
 */


let lastLogTime = 0;
const LOG_INTERVAL = 5000;

const abigayRng = createSeededPRNG(0xab19a7e);

// Pre-calculate deterministic random values for fur texture to save memory
export const FUR_RANDOM_VALUES = Array.from({ length: 100 }, () => {
  const angle = abigayRng() * Math.PI * 2;
  return {
    angle,
    r: 40 + abigayRng() * 25,
    r2: 70 + abigayRng() * 25
  };
});
export const ABIGAY_FUR_RANDOM = FUR_RANDOM_VALUES;

// Paws at the bottom corners (Shaded)
const drawPaw = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  ctx.save();
  ctx.translate(x, y);
  const pawGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|paw',
    -5, -5, 5,
    0, 0, 25,
    [[0, "#ffffff"], [1, "#dcdcdc"]]
  );
  ctx.fillStyle = pawGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  // Pink pads (Shaded)
  const padGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|pad',
    0, 0, 2,
    0, 0, 12,
    [[0, "#ffc0cb"], [1, "#ffb6c1"]]
  );
  ctx.fillStyle = padGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  // Toes (Shaded)
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const tx = -15 + i * 15;
    ctx.moveTo(tx + 8, -15);
    ctx.arc(tx, -15, 8, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
};

/**
 * Renders the Poodle from a 3rd-person perspective (Rider View)
 */
export function drawPoodleRiderView(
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
  
  // Umbrella Drawing
  if (isUmbrellaEquipped) {
    const umbrellaY = bottomY - 380 + (isLeaning ? 50 : 0);
    const umbrellaX = centerX - 40;
    
    // Shaft
    ctx.strokeStyle = "#silver";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(umbrellaX, umbrellaY);
    ctx.lineTo(umbrellaX, umbrellaY - 150);
    ctx.stroke();
    
    if (isUmbrellaOpen) {
       // Canopy
       const canopyWidth = 200;
       const canopyHeight = 80;
       const umbrellaGrad = getCachedLocalLinearGradient(
         ctx,
         'abigay|umbrella',
         -canopyWidth / 2, 0,
         canopyWidth / 2, 0,
         [[0, "#white"], [0.5, "#ffc0cb"], [1, "#white"]]
       );
       
       ctx.save();
       ctx.translate(umbrellaX, umbrellaY - 150);
       ctx.fillStyle = umbrellaGrad;
       ctx.beginPath();
       ctx.ellipse(0, 0, canopyWidth / 2, canopyHeight / 2, 0, Math.PI, 0); 
       ctx.fill();
       
       // Ribs
       ctx.strokeStyle = "rgba(0,0,0,0.1)";
       ctx.lineWidth = 1;
       ctx.beginPath();
       for (let i = -2; i <= 2; i++) {
         ctx.moveTo(0, 0);
         ctx.lineTo(i * 40, canopyHeight / 4);
       }
       ctx.stroke();
       ctx.restore();
    } else {
       // Closed Umbrella
       ctx.fillStyle = "#ffc0cb";
       ctx.beginPath();
       ctx.ellipse(umbrellaX, umbrellaY - 170, 15, 60, 0, 0, Math.PI * 2);
       ctx.fill();
    }
  }

  // Iconic 1-2-3 Gallop Rhythm Bounce
  const gallopTime = (time * 1000) % 400;
  const gallopBounce = Math.sin((gallopTime / 400) * Math.PI) * 5;
  const leanOffset = isLeaning ? 50 : 0;
  
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;
  
  const now = Date.now();
  if (now - lastLogTime > LOG_INTERVAL) {
    DiagnosticManager.logGraphics('PoodleRenderer (2-D)', `Rendering Abigay 2-D View. Bounce: ${poodleYOffset.toFixed(1)}, Lean: ${isLeaning}`);
    lastLogTime = now;
  }

  const breathing = Math.sin(time * 3) * 5;
  
  // Front Sphere
  const frontGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|front',
    -40, -20, 20,
    0, 0, 150,
    [[0, "#ffffff"], [1, "#e0e0e0"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 160 + poodleYOffset);
  ctx.fillStyle = frontGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 120 + breathing * 0.5, 110 + breathing * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  
  // Back Sphere
  const backGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|back',
    -30, -20, 20,
    0, 0, 140,
    [[0, "#ffffff"], [1, "#d0d0d0"]]
  );
  ctx.save();
  ctx.translate(centerX, bottomY - 120 + poodleYOffset);
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 110 + breathing * 0.4, 100 + breathing * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Fur Shimmer (single batched path)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 80; i++) {
    const { angle, r } = FUR_RANDOM_VALUES[i % 100];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const baseY = bottomY + (i < 40 ? -160 : -120) + poodleYOffset;
    ctx.moveTo(centerX + cos * r, baseY + sin * r);
    ctx.lineTo(centerX + cos * (r + 15), baseY + sin * (r + 15));
  }
  ctx.stroke();

  // Draw Rider
  const riderY = bottomY - 220 + riderYOffset;
  const riderWidth = 80;
  const riderHeight = 100;
  const riderGrad = getCachedLocalLinearGradient(
    ctx,
    'abigay|rider',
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
  ctx.arc(centerX, riderY - 65, 22, 0, Math.PI * 2);
  ctx.fill();

  drawRiderLegs(ctx, centerX, bottomY, riderYOffset);

  // Poodle Head (locked to poodleYOffset for standardized head stability)
  const headScale = 1.25;
  const headY = bottomY - 340 + poodleYOffset;
  const headRadius = 75 * headScale; // Excludes ears (precision update)
  const headGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|head',
    -20 * headScale, -20 * headScale, 10 * headScale,
    0, 0, headRadius,
    [[0, "#ffffff"], [1, "#f0f0f0"]]
  );
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Ears/Hair
  const earSway = Math.sin(time * 2) * 0.05;
  const earWidth = 45 * headScale;
  const earHeight = 100 * headScale;
  
  ctx.fillStyle = "#f5f5f5";
  ctx.beginPath();
  ctx.ellipse(centerX - 80 * headScale, headY + 20, earWidth, earHeight, Math.PI / 12 + earSway, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(centerX + 80 * headScale, headY + 20, earWidth, earHeight, -Math.PI / 12 - earSway, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#0000ff";
  ctx.beginPath();
  ctx.ellipse(centerX - 25 * headScale, headY - 10, 8 * headScale, 10 * headScale, 0, 0, Math.PI * 2);
  ctx.ellipse(centerX + 25 * headScale, headY - 10, 8 * headScale, 10 * headScale, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(centerX - 28 * headScale, headY - 13, 3 * headScale, 0, Math.PI * 2);
  ctx.arc(centerX + 22 * headScale, headY - 13, 3 * headScale, 0, Math.PI * 2);
  ctx.fill();

  // Pink button nose (warm and dry with mirror shine)
  const noseY = headY + 25;
  const noseWidth = 14 * headScale;
  const noseHeight = 9 * headScale;
  const noseGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|nose',
    -3 * headScale, -2 * headScale, 2 * headScale,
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

  // Nose Highlights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(centerX - 5 * headScale, noseY - 3 * headScale, 6 * headScale, 3 * headScale, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(centerX - 7 * headScale, noseY - 4 * headScale, 1.5 * headScale, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.beginPath();
  ctx.ellipse(centerX + 4 * headScale, noseY + 2 * headScale, 3 * headScale, 1.5 * headScale, Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  // Tiara
  const tiaraWidth = 55 * headScale;
  const tiaraY = headY - 90;
  const tiaraGrad = getCachedLocalLinearGradient(
    ctx,
    'abigay|tiara',
    -tiaraWidth, -50,
    tiaraWidth, 0,
    [[0, "#ff1493"], [0.5, "#ff69b4"], [1, "#ff1493"]]
  );
  ctx.save();
  ctx.translate(centerX, tiaraY);
  ctx.fillStyle = tiaraGrad;
  ctx.beginPath();
  ctx.moveTo(-tiaraWidth, 0);
  ctx.lineTo(0, -50);
  ctx.lineTo(tiaraWidth, 0);
  ctx.closePath();
  ctx.fill();
  
  const gemPulse = Math.sin(time * 4) * 0.5;
  const gemRadius = 4;
  const gemGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|gem',
    -1, -32, 0.5,
    0, -30, gemRadius,
    [[0, "#ffffff"], [0.3, "#ff1493"], [1, "#8b0000"]]
  );
  ctx.fillStyle = gemGrad;
  ctx.beginPath();
  ctx.arc(0, -30, gemRadius + gemPulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tail
  const tailWagSpeed = isPetting ? 12 : 5;
  const tailWagRange = isPetting ? 0.4 : 0.2;
  const tailAngle = -Math.PI / 4 + Math.sin(time * tailWagSpeed) * tailWagRange; 
  const tailX = centerX + 100;
  const tailY = bottomY - 120 + poodleYOffset;
  
  const stemGrad = getCachedLocalLinearGradient(
    ctx,
    'abigay|tailStem',
    -5, 0,
    5, 0,
    [[0, "#d0d0d0"], [0.5, "#ffffff"], [1, "#d0d0d0"]]
  );
  ctx.save();
  ctx.translate(tailX, tailY);
  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(tailAngle) * 90, Math.sin(tailAngle) * 90);
  ctx.stroke();
  
  const ballSize = 38;
  const ballGrad = getCachedLocalRadialGradient(
    ctx,
    'abigay|tailBall',
    -8, -8, 8,
    0, 0, ballSize,
    [[0, "#ffffff"], [1, "#e0e0e0"]]
  );
  ctx.translate(Math.cos(tailAngle) * 90, Math.sin(tailAngle) * 90);
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(0, 0, ballSize, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hands & Collar
  if (isGraspingCollar) {
    drawRiderHands(ctx, centerX, bottomY, riderYOffset);
    
    const collarY = bottomY - 145 + poodleYOffset;
    const collarGrad = getCachedLocalLinearGradient(
      ctx,
      'abigay|collar',
      -70, 0,
      -70, 25,
      [[0, "#c71585"], [0.5, "#ff69b4"], [1, "#c71585"]]
    );
    ctx.save();
    ctx.translate(centerX, collarY);
    ctx.fillStyle = collarGrad;
    ctx.fillRect(-70, 0, 140, 25);
    
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const cx = -50 + i * 28;
        ctx.moveTo(cx - 5, 12);
        ctx.lineTo(cx, 6);
        ctx.lineTo(cx + 5, 12);
        ctx.lineTo(cx, 18);
        ctx.closePath();
    }
    ctx.fill();
    
    const charmGrad = getCachedLocalRadialGradient(
      ctx,
      'abigay|charm',
      -5, 35, 2,
      0, 40, 16,
      [[0, "#ffffff"], [0.5, "#e0ffff"], [1, "#afeeee"]]
    );
    ctx.fillStyle = charmGrad;
    ctx.beginPath();
    ctx.moveTo(0, 25);
    ctx.lineTo(-15, 40);
    ctx.lineTo(0, 55);
    ctx.lineTo(15, 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (isPetting) {
    const petDuration = 0.7;
    const elapsedTime = time - (lastPetTime / 1000);
    const progress = Math.min(elapsedTime / petDuration, 1);
    
    const startY = tiaraY;
    const endY = headY + 40;
    const currentY = startY + (endY - startY) * progress;
    
    const handX = centerX - 45;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'abigay|handPet',
      -5, -5, 5,
      0, 0, 25,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(handX, currentY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    const handY = bottomY - 110 + riderYOffset;
    ctx.fillStyle = "#3b2219";
    ctx.beginPath();
    ctx.arc(centerX + 50, handY, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const handY = bottomY - 110 + riderYOffset;
    const handGrad = getCachedLocalRadialGradient(
      ctx,
      'abigay|handIdle',
      -5, 0, 5,
      0, 5, 20,
      [[0, "#3b2219"], [1, "#2a1811"]]
    );
    ctx.save();
    ctx.translate(centerX - 50, handY);
    ctx.fillStyle = handGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.arc(100, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPaw(ctx, centerX - 100, bottomY - 20 + poodleYOffset);
  drawPaw(ctx, centerX + 100, bottomY - 20 + poodleYOffset);

  ctx.restore();
}

// ============================================================================
// Flattened from: Animations/3-D/index.tsx
// ============================================================================
/**
 * POODLE 3-D RENDERER
 * Advanced 3-D spherical projection rendering for Abigay Rose Kone.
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

const ABIGAY_SPHERES: MutableSphere3D[] = [
  { x: 0, y: 100, z: 80, radius: 110, rotX: 0, rotZ: 80, gradKey: 'abigay3d|#ffffff|#d0d0d0', stops: [[0, '#ffffff'], [1, '#d0d0d0']] },
  { x: 0, y: 80, z: -80, radius: 120, rotX: 0, rotZ: -80, gradKey: 'abigay3d|#ffffff|#e0e0e0', stops: [[0, '#ffffff'], [1, '#e0e0e0']] },
  { x: 0, y: -120, z: -150, radius: 95, rotX: 0, rotZ: -150, gradKey: 'abigay3d|#ffffff|#f0f0f0', stops: [[0, '#ffffff'], [1, '#f0f0f0']] },
  { x: -100, y: -100, z: -140, radius: 50, rotX: -100, rotZ: -140, gradKey: 'abigay3d|#ffffff|#f5f5f5', stops: [[0, '#ffffff'], [1, '#f5f5f5']] },
  { x: 100, y: -100, z: -140, radius: 50, rotX: 100, rotZ: -140, gradKey: 'abigay3d|#ffffff|#f5f5f5', stops: [[0, '#ffffff'], [1, '#f5f5f5']] },
  { x: 0, y: 50, z: 220, radius: 38, rotX: 0, rotZ: 220, gradKey: 'abigay3d|#ffffff|#e0e0e0', stops: [[0, '#ffffff'], [1, '#e0e0e0']] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5];

export function drawPoodle3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 3;
  const gallopBounce = Math.sin(time * 15.7) * 4;

  ABIGAY_SPHERES[0].y = 100 + gallopBounce;
  ABIGAY_SPHERES[0].radius = 110 + breathing;
  ABIGAY_SPHERES[1].y = 80 + gallopBounce;
  ABIGAY_SPHERES[1].radius = 120 + breathing * 1.2;
  ABIGAY_SPHERES[2].y = -120 + gallopBounce;
  ABIGAY_SPHERES[3].y = -100 + gallopBounce;
  ABIGAY_SPHERES[4].y = -100 + gallopBounce;
  ABIGAY_SPHERES[5].y = 50 + gallopBounce + Math.sin(time * 5) * 20;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = ABIGAY_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = ABIGAY_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  // Zero-allocation insertion sort (descending rotZ: back-to-front painter's order)
  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = ABIGAY_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && ABIGAY_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const now = Date.now();
  if (now - lastLogTime3D > LOG_INTERVAL_3D) {
    DiagnosticManager.logGraphics('Poodle3DRenderer', `Rendering Abigay 3-D. Angle: ${angleY.toFixed(1)}`);
    lastLogTime3D = now;
  }

  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = ABIGAY_SPHERES[SORTED_ORDER[i]];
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
// Pixelation rendering logic for Abigay Rose Kone
export const Pixelations = {
  name: "Abigay Pixelations",
  description: "8-bit pixel art representation of Abigay Rose Kone.",
};

// ============================================================================
// Flattened from: Animations/Polygons/index.tsx
// ============================================================================
// Polygon rendering logic for Abigay Rose Kone
export const Polygons = {
  name: "Abigay Polygons",
  description: "Low-poly representation of Abigay Rose Kone.",
};

// ============================================================================
// Flattened from: Poodle.tsx
// ============================================================================
/**
 * Poodle.tsx
 * Core component for Abigay Rose Kone.
 * [PRESERVED ARTISTIC CRAFT: DO NOT ALTER WITHOUT PERMISSION]
 */

export { drawPoodlePOV };

export const PoodleAsset = {
  name: "Poodle",
  description: ABIGAY_DESCRIPTION,
  color: "#ffffff",
  accessories: ["pink collar", "pink tiara", "diamond charm"],
};

export function PoodleOverlay({ isLeaning, isGraspingCollar }: { isLeaning: boolean, isGraspingCollar: boolean }) {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end pb-20">
      {isLeaning && (
        <div className="text-white/40 text-sm font-medium mb-4 bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
          Leaning forward towards the poodle's warm furry head...
        </div>
      )}
      {isGraspingCollar && (
        <div className="text-white/40 text-sm font-medium bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
          Grasping the pink collar...
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Elegant_Bark/Bow/index.tsx
// ============================================================================
/**
 * Abigay Rose Kone: Elegant "BOW" Synthesizer
 */

export function playAbigayBow(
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
    osc.frequency.setValueAtTime(585, now + delay);
    osc.frequency.exponentialRampToValueAtTime(1080, now + delay + 0.03);
    osc.frequency.exponentialRampToValueAtTime(315, now + delay + 0.13);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1260, now + delay);
    filter.Q.setValueAtTime(4, now + delay);
    
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(baseVol, now + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.13);
    
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1170, now + delay);
    osc2.frequency.exponentialRampToValueAtTime(1710, now + delay + 0.03);
    osc2.frequency.exponentialRampToValueAtTime(432, now + delay + 0.13);
    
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
 * Abigay Rose Kone: Classic Elegant Bark Synthesizer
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
    playAbigayBow(ctx, sfxGain, createPanner, x, y, z, disableInternalEcho, isInternalReverbEnabled);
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

  createYip(0, 900, 0.5438, false, disableDescendingPitch);
  createYip(0.01, 850, 0.4352, false, disableDescendingPitch);

  if (!disableInternalEcho) {
    const echoVolume = isInternalReverbEnabled ? 0.3262 : 0.2176;
    createYip(0.15, 900, echoVolume, true, disableDescendingPitch);
    createYip(0.30, 900, echoVolume * 0.5, true, disableDescendingPitch);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Walk/Slow/index.tsx
// ============================================================================
/**
 * Abigay Rose Kone: Slow Walk Synthesizer
 * [PRESERVED ARTISTIC CRAFT: Nyhabinghi Rhythm]
 */


export function playSlowWalk(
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
      osc.frequency.setValueAtTime(50, time);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.35, 50);
    playThump(now + 0.12, 0.35, 50);
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.34);
    gain.gain.setValueAtTime(0.4, now + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    sfxConnector(gain, hasReverb);
    osc.start(now + 0.24);
    osc.stop(now + 0.34);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.28, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.12, 0.28, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.24, 0.32, 46, hasReverb);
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
 * Abigay Rose Kone: Very Slow Walk Synthesizer
 * [PRESERVED ARTISTIC CRAFT: Nyhabinghi Rhythm]
 */


export function playVerySlowWalk(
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
      osc.frequency.setValueAtTime(50, time);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.3, 50);
    playThump(now + 0.15, 0.3, 50);
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, now + 0.3);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.4);
    gain.gain.setValueAtTime(0.4, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    sfxConnector(gain, hasReverb);
    osc.start(now + 0.3);
    osc.stop(now + 0.4);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.24, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.15, 0.24, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.3, 0.32, 46, hasReverb);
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
 * Abigay Rose Kone: Walking Synthesizer
 */



/**
 * Standard Nyhabinghi Walk
 */
export function playNyhabinghiWalk(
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

    playThump(now, 0.2, 50);
    playThump(now + 0.25, 0.25, 45);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.18, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.25, 0.22, 45, hasReverb);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.3);
    playSwish(now + 0.25, 0.25);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Acceleration/index.tsx
// ============================================================================
/**
 * Abigay Rose Kone: Acceleration Synthesizer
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
  osc.frequency.setValueAtTime(100, now);
  osc.frequency.exponentialRampToValueAtTime(300, now + 0.5);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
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
 * Abigay Rose Kone: Canter Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 3-beat rocking rhythm]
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
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.25, 60);
    playThump(now + 0.2, 0.22, 56);
    playThump(now + 0.45, 0.28, 52);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.22, 58, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.2, 0.19, 54, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.45, 0.24, 50, hasReverb);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.35);
    playSwish(now + 0.2, 0.25);
    playSwish(now + 0.45, 0.3);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Deceleration/index.tsx
// ============================================================================
/**
 * Abigay Rose Kone: Deceleration Synthesizer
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
  osc.frequency.setValueAtTime(300, now);
  osc.frequency.exponentialRampToValueAtTime(100, now + 0.5);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.1);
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
 * Abigay Rose Kone: Gallop Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 1-2-3 (400ms) pattern]
 */


export function playEmpressAbigaysGallop(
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
    hpFilter.frequency.setValueAtTime(800, time);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, time);
    filter.frequency.exponentialRampToValueAtTime(1000, time + 0.12);
    filter.Q.setValueAtTime(1.2, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 0.55, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    noise.connect(hpFilter);
    hpFilter.connect(filter);
    filter.connect(gain);
    sfxConnector(gain, hasReverb);
    noise.start(time, offset, swishDur);
  };

  if (surfaceType === 'hard') {
    playThump(now, 0.25, 55);
    playThump(now + 0.08, 0.3, 50);
    playThump(now + 0.2, 0.5, 45);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.22, 55, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.08, 0.26, 50, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.2, 0.42, 45, hasReverb);
  } else {
    playGrassSwish(now, 0.6);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/Trot/index.tsx
// ============================================================================
/**
 * Abigay Rose Kone: Trot Synthesizer
 * [PRESERVED ARTISTIC CRAFT: 2-beat steady rhythm]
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
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      osc.connect(gain);
      sfxConnector(gain, hasReverb);
      osc.start(time);
      osc.stop(time + 0.1);
    };

    playThump(now, 0.28, 66);
    playThump(now + 0.35, 0.24, 62);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.24, 64, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.35, 0.20, 60, hasReverb);
  } else {
    const playSwish = (time: number, volume: number) => {
      const noiseSlice = getPooledNoiseSlice(ctx, 0.15);
      const noise = ctx.createBufferSource();
      noise.buffer = noiseSlice.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      noise.connect(filter);
      filter.connect(gain);
      sfxConnector(gain, hasReverb);
      noise.start(time, noiseSlice.offset, noiseSlice.duration);
    };
    playSwish(now, 0.35);
    playSwish(now + 0.35, 0.28);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Jump/Hop/index.tsx
// ============================================================================
/**
 * Abigay Rose Kone: Hop Synthesizer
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
  osc.frequency.setValueAtTime(300, now);
  osc.frequency.exponentialRampToValueAtTime(500, now + 0.1);
  gain.gain.setValueAtTime(0.3, now);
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
 * Abigay Rose Kone: Jump Synthesizer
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
 * Abigay Rose Kone: Running Jump Synthesizer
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
 * Abigay Rose Kone: Lean Forward Synthesizer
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
  filter.frequency.setValueAtTime(600, now);
  filter.frequency.exponentialRampToValueAtTime(400, now + duration);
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
 * Abigay Rose Kone: Lean Upright Synthesizer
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
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.exponentialRampToValueAtTime(600, now + duration);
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
 * Abigay Rose Kone: Collar Grasp Synthesizer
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
  const frequencies = [2000, 2500, 3000];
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
export const ABIGAY_SYNTHESIZER_GENERAL = true;

// ============================================================================
// Flattened from: Sounds/Synthesizer/Pet_Sound/index.tsx
// ============================================================================
/**
 * Abigay Rose Kone: Petting Sound Synthesizer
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
  const abigayMultiplier = 1.040; // 4% louder amplification

  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.exponentialRampToValueAtTime(300, now + duration);
  
  const gain = ctx.createGain();
  const panner = createPanner(x, y, z);
  
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.05 * volumeMultiplier * abigayMultiplier, now + 0.1);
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
export const playPoodleBark = playElegantBark;
export const playPoodleGallop = playEmpressAbigaysGallop;
export const playPoodleWalk = playNyhabinghiWalk;
export const playPoodleCanter = playCanter;
export const playPoodleTrot = playTrot;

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
  ColorPalette: {},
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
  Geometry: {},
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
