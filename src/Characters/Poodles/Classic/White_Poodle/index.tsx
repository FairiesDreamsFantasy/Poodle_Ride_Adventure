/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * Classic White Female Poodle — Flattened Module
 * [PRESERVED ARTISTIC CRAFT: Cold & Wet Nose, Classic_A/Classic_AA Elegant Bark Routing]
 */
import { getCachedLocalRadialGradient } from "@/src/System/Engine/Science/Graphical_Renderer/General/CanvasCache";
import { SynthSurfaceType } from "@/src/System/Engine/Science/Acoustics";
import { playCarpetStep } from "@/src/System/Sound/Synths/CarpetAcoustics";
import { getPooledNoiseSlice } from "@/src/System/Sound/Synths/NoiseBufferPool";

// ============================================================================
// Flattened from: General/index.tsx
// ============================================================================
export const CLASSIC_WHITE_POODLE_NAME = "Classic White Poodle";
export const CLASSIC_WHITE_POODLE_FUR_COLOR = "white";

// ============================================================================
// Flattened from: Description/Dimensions/General/index.tsx
// ============================================================================
export const DIMENSIONS_GENERAL = true;

// ============================================================================
// Flattened from: Description/Dimensions/index.tsx
// ============================================================================
export const WHITE_POODLE_DIMENSIONS = { height: 4.5, length: 5.2, width: 2.1 };

// ============================================================================
// Flattened from: Description/General/index.tsx
// ============================================================================
export const DESCRIPTION_GENERAL = true;

// ============================================================================
// Flattened from: Description/index.tsx
// ============================================================================
export const CLASSIC_WHITE_POODLE_DESCRIPTION = "A beautiful classic white poodle from earlier times wearing a pink tiara with a heart-shaped gem and a pink collar with horizontal white diamonds. This vintage white poodle has a rounded pink nose without nostrils, and its cold/wet. It is the only poodle with a cold/wet nose.";

// ============================================================================
// Flattened from: Animations/Color_Palette/index.tsx
// ============================================================================
export const COLOR_PALETTE = { coat: '#FFFFFF', nose: '#ffb6c1', eyes: '#2D1E18' };

// ============================================================================
// Flattened from: Animations/Geometry/index.tsx
// ============================================================================
export const GEOMETRY_LOGIC = "Girl-like head form with acute tail angle";

// ============================================================================
// Flattened from: Animations/Movement/index.tsx
// ============================================================================
export const MOVEMENT_LOGIC = "Fixed Gallop Gate";

// ============================================================================
// Flattened from: Animations/Accessories/Collar/index.tsx
// ============================================================================
export const COLLAR_DESCRIPTION = "Pink collar with horizontal white diamonds";

// ============================================================================
// Flattened from: Animations/Accessories/General/index.tsx
// ============================================================================
export const ACCESSORIES_GENERAL = true;

// ============================================================================
// Flattened from: Animations/Accessories/Tiara/index.tsx
// ============================================================================
export const TIARA_DESCRIPTION = "Pink tiara with a heart-shaped gem at its center";

// ============================================================================
// Flattened from: Animations/2-D/index.tsx
// ============================================================================
export const TWO_D_RENDERER = "Classic White Poodle 2D";

const REAR_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#ffffff'], [1, '#ececf5']];
const BODY_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#ffffff'], [1, '#f0f0f8']];
const HEAD_STOPS: readonly [readonly [number, string], readonly [number, string]] = [[0, '#ffffff'], [1, '#f2f2fa']];

/**
 * Classic White Poodle: Vintage 2D-Shaded Rider View
 * Preserves pink tiara with heart-shaped gem, pink collar with white horizontal diamonds,
 * cold & wet pink button nose without nostrils, and acute tail angle.
 */
export function drawClassicWhitePoodleRiderView(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isLeaning: boolean,
  isGraspingCollar: boolean,
  time: number,
  isPetting: boolean = false
) {
  const centerX = width / 2;
  const bottomY = height - 45;
  const gallopBounce = Math.sin(time * 12) * 3.5;
  const leanOffset = isLeaning ? 38 : 0;
  const poodleYOffset = gallopBounce;
  const riderYOffset = leanOffset + gallopBounce;
  const breathing = Math.sin(time * 2.5) * 3;

  ctx.save();

  // Acute wagging tail with white ball tip
  const tailWag = Math.sin(time * (isPetting ? 12 : 5)) * 0.14;
  ctx.save();
  ctx.translate(centerX + 58, bottomY - 125 + poodleYOffset);
  ctx.rotate(0.45 + tailWag);
  ctx.strokeStyle = '#f8f8ff';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, -34);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(28, -36, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front and rear fluffy white spheres (cached local radial gradients)
  const rearY = bottomY - 95 + poodleYOffset;
  const rearGrad = getCachedLocalRadialGradient(ctx, 'classic2d|rear', -20, -15, 10, 0, 0, 95, REAR_STOPS);
  ctx.save();
  ctx.translate(centerX, rearY);
  ctx.fillStyle = rearGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92 + breathing * 0.3, 82 + breathing * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const bodyY = bottomY - 138 + poodleYOffset;
  const bodyGrad = getCachedLocalRadialGradient(ctx, 'classic2d|body', -28, -18, 12, 0, 0, 96, BODY_STOPS);
  ctx.save();
  ctx.translate(centerX, bodyY);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 96 + breathing * 0.35, 86 + breathing * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rider torso + collar grasp hands
  const riderY = bottomY - 195 + riderYOffset;
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.ellipse(centerX, riderY, 32, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pink collar with white horizontal diamonds (batched single path)
  const collarY = bottomY - 122 + poodleYOffset;
  ctx.fillStyle = '#ff69b4';
  ctx.fillRect(centerX - 56, collarY, 112, 20);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  for (let i = -2; i <= 2; i++) {
    const dx = centerX + i * 21;
    ctx.moveTo(dx, collarY + 5);
    ctx.lineTo(dx + 8, collarY + 10);
    ctx.lineTo(dx, collarY + 15);
    ctx.lineTo(dx - 8, collarY + 10);
    ctx.closePath();
  }
  ctx.fill();

  // Head
  const headY = bottomY - 188 + poodleYOffset;
  const headGrad = getCachedLocalRadialGradient(ctx, 'classic2d|head', -16, -14, 10, 0, 0, 64, HEAD_STOPS);
  ctx.save();
  ctx.translate(centerX, headY);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Fluffy classic ears
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(centerX - 58, headY + 12, 22, 38, 0.25, 0, Math.PI * 2);
  ctx.ellipse(centerX + 58, headY + 12, 22, 38, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Pink tiara with heart-shaped gem
  const tiaraY = headY - 56;
  ctx.fillStyle = '#ff69b4';
  ctx.beginPath();
  ctx.moveTo(centerX - 42, tiaraY + 10);
  ctx.lineTo(centerX - 24, tiaraY - 10);
  ctx.lineTo(centerX, tiaraY - 22);
  ctx.lineTo(centerX + 24, tiaraY - 10);
  ctx.lineTo(centerX + 42, tiaraY + 10);
  ctx.closePath();
  ctx.fill();

  // Heart gem
  ctx.fillStyle = '#ff1493';
  ctx.beginPath();
  ctx.arc(centerX - 5, tiaraY - 10, 6, 0, Math.PI * 2);
  ctx.arc(centerX + 5, tiaraY - 10, 6, 0, Math.PI * 2);
  ctx.moveTo(centerX - 11, tiaraY - 8);
  ctx.lineTo(centerX, tiaraY + 4);
  ctx.lineTo(centerX + 11, tiaraY - 8);
  ctx.fill();

  // Cold and wet rounded pink nose without nostrils
  const noseY = headY + 14;
  ctx.fillStyle = '#ffb6c1';
  ctx.beginPath();
  ctx.ellipse(centerX, noseY, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(centerX - 4, noseY - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Rider hands (grasping collar or relaxed)
  const handY = isGraspingCollar ? collarY + 10 : bottomY - 98 + riderYOffset;
  ctx.fillStyle = '#6f4e37';
  ctx.beginPath();
  ctx.arc(centerX - 48, handY, 14, 0, Math.PI * 2);
  ctx.arc(centerX + 48, handY, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ============================================================================
// Flattened from: Animations/3-D/index.tsx
// ============================================================================
export const THREE_D_RENDERER = "Classic White Poodle 3D";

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

const CLASSIC_SPHERES: MutableSphere3D[] = [
  { x: 0, y: 92, z: 72, radius: 96, rotX: 0, rotZ: 72, gradKey: 'classic3d|#ffffff|#ececf5', stops: [[0, '#ffffff'], [1, '#ececf5']] },
  { x: 0, y: 74, z: -72, radius: 102, rotX: 0, rotZ: -72, gradKey: 'classic3d|#ffffff|#f0f0f8', stops: [[0, '#ffffff'], [1, '#f0f0f8']] },
  { x: 0, y: -108, z: -132, radius: 80, rotX: 0, rotZ: -132, gradKey: 'classic3d|#ffffff|#ffffff', stops: [[0, '#ffffff'], [1, '#ffffff']] },
  { x: -84, y: -88, z: -124, radius: 42, rotX: -84, rotZ: -124, gradKey: 'classic3d|#ffffff|#f8f8ff', stops: [[0, '#ffffff'], [1, '#f8f8ff']] },
  { x: 84, y: -88, z: -124, radius: 42, rotX: 84, rotZ: -124, gradKey: 'classic3d|#ffffff|#f8f8ff', stops: [[0, '#ffffff'], [1, '#f8f8ff']] },
  { x: 0, y: -195, z: -135, radius: 14, rotX: 0, rotZ: -135, gradKey: 'classic3d|#ffffff|#ff1493', stops: [[0, '#ffffff'], [1, '#ff1493']] }, // Heart gem
  { x: 0, y: 42, z: 185, radius: 32, rotX: 0, rotZ: 185, gradKey: 'classic3d|#ffffff|#ffffff', stops: [[0, '#ffffff'], [1, '#ffffff']] },
];

const SORTED_ORDER: number[] = [0, 1, 2, 3, 4, 5, 6];

/**
 * Classic White Poodle: 3-D Spherical Projection Renderer
 */
export function drawClassicWhitePoodle3D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number = 0,
  angleY: number = 0
) {
  const breathing = Math.sin(time * 2.5) * 2.5;
  const gallopBounce = Math.sin(time * 12) * 3.5;

  CLASSIC_SPHERES[0].y = 92 + gallopBounce;
  CLASSIC_SPHERES[0].radius = 96 + breathing;
  CLASSIC_SPHERES[1].y = 74 + gallopBounce;
  CLASSIC_SPHERES[1].radius = 102 + breathing * 1.1;
  CLASSIC_SPHERES[2].y = -108 + gallopBounce;
  CLASSIC_SPHERES[3].y = -88 + gallopBounce;
  CLASSIC_SPHERES[4].y = -88 + gallopBounce;
  CLASSIC_SPHERES[5].y = -195 + gallopBounce;
  CLASSIC_SPHERES[6].y = 42 + gallopBounce + Math.sin(time * 5) * 14;

  const cos = Math.cos(angleY);
  const sin = Math.sin(angleY);
  const count = CLASSIC_SPHERES.length;

  for (let i = 0; i < count; i++) {
    const s = CLASSIC_SPHERES[i];
    s.rotX = s.x * cos - s.z * sin;
    s.rotZ = s.x * sin + s.z * cos;
    SORTED_ORDER[i] = i;
  }

  for (let i = 1; i < count; i++) {
    const idx = SORTED_ORDER[i];
    const zVal = CLASSIC_SPHERES[idx].rotZ;
    let j = i - 1;
    while (j >= 0 && CLASSIC_SPHERES[SORTED_ORDER[j]].rotZ < zVal) {
      SORTED_ORDER[j + 1] = SORTED_ORDER[j];
      j--;
    }
    SORTED_ORDER[j + 1] = idx;
  }

  const halfW = width * 0.5;
  const halfH = height * 0.5;

  for (let i = 0; i < count; i++) {
    const sphere = CLASSIC_SPHERES[SORTED_ORDER[i]];
    const scale = FOV / (FOV + sphere.rotZ);
    const projR = sphere.radius * scale;
    if (projR <= 0) continue;

    const projX = halfW + sphere.rotX * scale;
    const projY = halfH + sphere.y * scale;
    const unitScale = projR * 0.01;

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
// Flattened from: Animations/General/index.tsx
// ============================================================================
export const ANIMATIONS_WHITE_POODLE_GENERAL = true;

// ============================================================================
// Flattened from: Animations/Pixelations/index.tsx
// ============================================================================
export const PIXELATIONS_LOGIC = "Classic White Poodle Pixelations";

// ============================================================================
// Flattened from: Animations/Polygons/index.tsx
// ============================================================================
export const POLYGONS_LOGIC = "Classic Spheres Fused Together";

// ============================================================================
// Flattened from: Sounds/Synthesizer/Elegant_Bark/index.tsx
// ============================================================================
/**
 * Classic White Poodle: Elegant Bark Synthesizer
 * Feature: Lower pitch than Abigay Rose Kone (Standardized signature)
 */

export const ELEGANT_BARK_CLASSIC = "Classic Elegant Bark (A) - Lower pitch than Abigay";

export function playElegantBark(
  ctx: AudioContext, 
  sfxGain: GainNode, 
  createPanner: (x: number, y: number, z: number) => PannerNode,
  x: number = 0, 
  y: number = 0, 
  z: number = 0,
  disableInternalEcho: boolean = false,
  isInternalReverbEnabled: boolean = false,
  type: 'Generic' | 'BOW' | 'Classic_A' | 'Classic_AA' = 'Classic_A',
  disableDescendingPitch: boolean = false
) {
  const now = ctx.currentTime;
  
  if (type === 'BOW') {
    // Elegant BOW: Deep, resonant bow vocalization
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = createPanner(x, y, z);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(250, now + 0.18);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(550, now);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(panner);
    panner.connect(sfxGain);
    
    osc.start(now);
    osc.stop(now + 0.18);
    return;
  }
  
  // Classic Elegant Bark (A) - Deeper, majestic pitch (700Hz and 650Hz, lower than Abigay's 900/850)
  const pitch1 = 700;
  const pitch2 = 650;
  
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

  createYip(0, pitch1, 0.5438, false, disableDescendingPitch);
  createYip(0.01, pitch2, 0.4352, false, disableDescendingPitch);

  if (!disableInternalEcho) {
    const echoVolume = isInternalReverbEnabled ? 0.3262 : 0.2176;
    createYip(0.15, pitch1, echoVolume, true, disableDescendingPitch);
    createYip(0.30, pitch1, echoVolume * 0.5, true, disableDescendingPitch);
  }
}

// ============================================================================
// Flattened from: Sounds/Synthesizer/Gallop/index.tsx
// ============================================================================
export const GALLOP_CLASSIC = "Classic Fixed Gallop Rhythm";

// ============================================================================
// Flattened from: Sounds/Synthesizer/General/index.tsx
// ============================================================================
export const SYNTHESIZER_GENERAL = true;

// ============================================================================
// Flattened from: Sounds/Synthesizer/Movement/index.tsx
// ============================================================================
/**
 * Classic White Poodle (Classic Female Poodle): Movement Synthesizer
 * Preserves authentic classic female poodle 1-2-3 gallop (400ms) and gait rhythms
 * completely isolated from Babylonian characters (Olga-Olivia, Priscilla, Chloe).
 */


function playClassicThump(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  time: number,
  volume: number,
  freq: number,
  duration: number,
  hasReverb: boolean
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(Math.max(24, freq * 0.52), time + duration);
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(time);
  osc.stop(time + duration);
}

function playClassicGrassSwish(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  time: number,
  volume: number,
  duration: number,
  hasReverb: boolean
) {
  const noiseSlice = getPooledNoiseSlice(ctx, duration);
  const noise = ctx.createBufferSource();
  noise.buffer = noiseSlice.buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1450, time);
  filter.frequency.exponentialRampToValueAtTime(920, time + duration);
  filter.Q.setValueAtTime(1.1, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  noise.connect(filter);
  filter.connect(gain);
  sfxConnector(gain, hasReverb);
  noise.start(time, noiseSlice.offset, noiseSlice.duration);
}

export function playClassicWhitePoodleGallop(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean,
  _area: string
) {
  const now = ctx.currentTime;
  // Classic Female Poodle 1-2-3 (400ms) Gallop Signature
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.26, 56, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.08, 0.31, 52, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.20, 0.50, 47, 0.11, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.22, 56, hasReverb, 0.09);
    playCarpetStep(ctx, sfxConnector, now + 0.08, 0.27, 52, hasReverb, 0.09);
    playCarpetStep(ctx, sfxConnector, now + 0.20, 0.42, 47, hasReverb, 0.10);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.34, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.08, 0.38, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.20, 0.52, 0.18, hasReverb);
  }
}

export function playClassicWhitePoodleCanter(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.24, 58, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.20, 0.21, 54, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.45, 0.27, 50, 0.105, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.21, 56, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.20, 0.18, 52, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.45, 0.23, 48, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.30, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.20, 0.24, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.45, 0.29, 0.16, hasReverb);
  }
}

export function playClassicWhitePoodleTrot(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.26, 64, 0.09, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.35, 0.23, 60, 0.09, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.22, 62, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.35, 0.19, 58, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.32, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.35, 0.26, 0.14, hasReverb);
  }
}

export function playClassicWhitePoodleWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.20, 49, 0.095, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.25, 0.24, 44, 0.095, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.17, 49, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.25, 0.21, 44, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.26, 0.14, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.25, 0.23, 0.14, hasReverb);
  }
}

export function playClassicWhitePoodleSlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.18, 46, 0.11, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.40, 0.21, 42, 0.11, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.15, 46, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.40, 0.18, 42, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.22, 0.15, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.40, 0.20, 0.15, hasReverb);
  }
}

export function playClassicWhitePoodleVerySlowWalk(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  surfaceType: SynthSurfaceType,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  if (surfaceType === 'hard') {
    playClassicThump(ctx, sfxConnector, now, 0.16, 43, 0.12, hasReverb);
    playClassicThump(ctx, sfxConnector, now + 0.55, 0.18, 39, 0.12, hasReverb);
  } else if (surfaceType === 'carpet') {
    playCarpetStep(ctx, sfxConnector, now, 0.13, 43, hasReverb);
    playCarpetStep(ctx, sfxConnector, now + 0.55, 0.15, 39, hasReverb);
  } else {
    playClassicGrassSwish(ctx, sfxConnector, now, 0.18, 0.16, hasReverb);
    playClassicGrassSwish(ctx, sfxConnector, now + 0.55, 0.16, 0.16, hasReverb);
  }
}

export function playClassicWhitePoodleJumpSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.22);
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.24);
}

export function playClassicWhitePoodleRunningJumpSound(
  ctx: AudioContext,
  sfxConnector: (node: AudioNode, hasReverb: boolean) => void,
  hasReverb: boolean
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.30);
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
  osc.connect(gain);
  sfxConnector(gain, hasReverb);
  osc.start(now);
  osc.stop(now + 0.32);
}

// ============================================================================
// Flattened from: Sounds/General/index.tsx
// ============================================================================
export const SOUNDS_GENERAL = true;
