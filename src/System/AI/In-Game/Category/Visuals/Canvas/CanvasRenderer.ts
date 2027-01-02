/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Visuals/Canvas/CanvasRenderer.ts
 * 
 * Imprint: Fairies Dreams & Fantasy
 * Dedicated Canvas Rendering Pipeline for Poodle Ride Adventure.
 * 
 * Handles:
 * 1. Hardware-aware FPS throttling & dynamic device pixel ratio (DPR) calculation.
 * 2. Visual preference scaling: 2D, Low-res pixelation, Simulated3D, Super3D, Active3D, 3DPlus.
 * 3. Character & Rider View dispatch:
 *    - Abigay Rose Kone (Poodle Rider View & Active 3D)
 *    - Anninne-Amelia Rose Julisus (Shiny tan, umbrella)
 *    - Abigail Marigold Kenyatta
 *    - Dymond Daisy Qin-Reynolds
 *    - Priscilla & Olga-Olivia (Babylonian rider & POV)
 *    - Ride-On Pink Poodle Rocker Toy Interface
 * 4. Environmental layers, world objects, window views, and CST clock rendering.
 * 5. Babylon-Free Craftsmanship watermark and live positioning overlays.
 */

import { MutableRefObject } from 'react';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  getCSTTime,
  getLightingMode,
  GameState
} from '@/src/System/AI/In-Game/Logic/GameLogic';
import { drawEnvironment, drawWindowViews } from '@/src/Arena/Manorsville/Rasta-Manor/Environment';
import { drawWorldObjects } from '@/src/System/Engine/Science/Graphical_Renderer/W/WorldRenderer';
import { drawToyInterface } from '@/src/Courses/Poodle_Ride_Story_Book/StoryBookRenderer';
import { draw2DView } from '@/src/System/Engine/Science/Graphical_Renderer/2-D/Drawing';
import { drawPoodleRiderView, drawPoodle3D } from '@/src/Characters/Poodles/Abigay_Rose_Kone';
import { drawAnninneAmeliaRiderView, drawAnninneAmelia3D } from '@/src/Characters/Poodles/Anninne-Amelia_Rose_Julisus';
import { drawAbigailRiderView, drawAbigail3D } from '@/src/Characters/Poodles/Abigail_Marigold_Kenyatta';
import { drawDymondRiderView, drawDymond3D } from '@/src/Characters/Poodles/Dymond_Daisy_Qin-Reynolds';
import { drawClassicWhitePoodleRiderView, drawClassicWhitePoodle3D } from '@/src/Characters/Poodles/Classic/White_Poodle';
import { drawOlgaOlivia3D } from '@/src/Characters/Poodles/Olga-Olivia_Jospehs/Animations';
import { drawPriscillaRiderView, drawPriscillaPOV } from '@/src/Characters/Riders/Priscilla/Animations/PriscillaRiderRenderer';
import { drawPoodlePOV } from '@/src/Characters/Riders/Fairy-Rider';
import { applyLegacyConstraints } from '@/src/System/HardwareOptimization';
import { formulateAreaMetrics as formulateArenaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import { getRelativePositionDescription } from '@/src/System/Engine/Positions';
import { getFootage } from '@/src/System/Engine/Science/Physics/Measurements';
import { CourseGraphEngine, clampLaneIndex, laneToLabel, laneToNumber } from '@/src/System/Engine/Computer_Science/Course_Graph';
import { VisualEngine } from '@/src/System/Visuals/Engine/General';
import { ensureAllManorVisualSuitesRegistered } from '@/src/System/AI/In-Game/Category/Arena/Architecture_3D/RegisterAllManorVisualSuites';
import {
  resolveVisualPipelineConfig,
  applyEnvironmentVisualPass,
  applyForegroundHudOverlays,
} from '@/src/System/AI/In-Game/Category/Visuals/Hybrid/index.tsx';
import { renderSelfLitCharacterPass } from '@/src/System/AI/In-Game/Category/Visuals/Lighting/index.tsx';
import { ram } from '@/src/System/Hardware_Virtualization/RAM';
import { gpu } from '@/src/System/Hardware_Virtualization/GPU';
import { videoCard } from '@/src/System/Hardware_Virtualization/Video_Card';
import { hdmiCard } from '@/src/System/Hardware_Virtualization/HDMI_Card';
import { resolveResolutionBackingStore } from '@/src/System/AI/In-Game/Category/Visuals/Resolution/ResolutionEngine';
import { resolveProceduralSurfaceCalibration } from '@/src/System/Visuals/Animations';

let lastCanvasRenderedArea: string | null = null;
let canvasFramesSinceRamTrim: number = 0;

export interface CanvasRenderParams {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  time: number;
  hardwareProfile: MutableRefObject<any>;
  gameStateRef: MutableRefObject<GameState>;
  lastRenderTime: MutableRefObject<number>;
  renderRequestRef: MutableRefObject<number>;
}

/**
 * Renders the active character/poodle/rider/POV layer verbatim.
 * Invoked exclusively inside `renderSelfLitCharacterPass` so all characters
 * maintain constant, independent self-lit brightness regardless of environment lighting.
 */
function drawActiveCharacterLayer(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  nowSeconds: number
): void {
  const { isLeaning, isGraspingCollar } = state;

  if (state.viewMode === 'Rider') {
    if (state.visualPrefs === 'Active3D' || state.visualPrefs === '3D') {
      if (state.characterName === 'Priscilla' || state.ridingAnimal === 'Olga-Olivia') {
        drawOlgaOlivia3D(ctx, width, height, nowSeconds, state);
      } else if (state.ridingAnimal === 'Anninne-Amelia Rose Julisus') {
        drawAnninneAmelia3D(ctx, width, height, nowSeconds, 0);
      } else if (state.ridingAnimal === 'Abigail Marigold Kenyatta') {
        drawAbigail3D(ctx, width, height, nowSeconds, 0);
      } else if (state.ridingAnimal === 'Dymond Daisy Qin-Reynolds') {
        drawDymond3D(ctx, width, height, nowSeconds, 0);
      } else if (state.ridingAnimal === 'Classic White Poodle' || state.ridingAnimal === 'White Poodle') {
        drawClassicWhitePoodle3D(ctx, width, height, nowSeconds, 0);
      } else {
        drawPoodle3D(ctx, width, height, nowSeconds, 0);
      }
    } else {
      // Draw Poodle (Rider's View - 3rd Person)
      if (state.characterName === 'Priscilla' || state.ridingAnimal === 'Olga-Olivia') {
        drawPriscillaRiderView(
          ctx,
          width,
          height,
          isLeaning,
          isGraspingCollar,
          nowSeconds,
          state.isPetting,
          state.lastPetTime,
          state.isJumping,
          state.isRunningJump,
          state.movementMode
        );
      } else if (state.ridingAnimal === 'Anninne-Amelia Rose Julisus') {
        drawAnninneAmeliaRiderView(
          ctx,
          width,
          height,
          isLeaning,
          isGraspingCollar,
          nowSeconds,
          state.isUmbrellaEquipped,
          state.isUmbrellaOpen,
          state.isPetting,
          state.lastPetTime
        );
      } else if (state.ridingAnimal === 'Abigail Marigold Kenyatta') {
        drawAbigailRiderView(
          ctx,
          width,
          height,
          isLeaning,
          nowSeconds,
          state.isPetting,
          state.lastPetTime
        );
      } else if (state.isRidingToy) {
        drawToyInterface(ctx, width, height, state, nowSeconds);
      } else if (state.ridingAnimal === 'Dymond Daisy Qin-Reynolds') {
        drawDymondRiderView(ctx, width, height, state, nowSeconds);
      } else if (state.ridingAnimal === 'Classic White Poodle' || state.ridingAnimal === 'White Poodle') {
        drawClassicWhitePoodleRiderView(
          ctx,
          width,
          height,
          isLeaning,
          isGraspingCollar,
          nowSeconds,
          state.isPetting
        );
      } else {
        drawPoodleRiderView(
          ctx,
          width,
          height,
          isLeaning,
          isGraspingCollar,
          nowSeconds,
          state.isUmbrellaEquipped,
          state.isUmbrellaOpen,
          state.isPetting,
          state.lastPetTime
        );
      }
    }
  } else {
    // POV Poodle Rendering (1st Person)
    if (state.characterName === 'Priscilla' || state.ridingAnimal === 'Olga-Olivia') {
      drawPriscillaPOV(
        ctx,
        width,
        height,
        state.isJumping,
        isLeaning,
        isGraspingCollar,
        nowSeconds,
        state.isPetting,
        state.lastPetTime,
        state.isRunningJump,
        state.movementMode
      );
    } else {
      drawPoodlePOV(
        ctx,
        width,
        height,
        state.isJumping,
        isLeaning,
        isGraspingCollar,
        nowSeconds,
        state.ridingAnimal,
        state.isPetting,
        state.lastPetTime,
        state.characterName
      );
    }
  }
}

// Monotonic epoch-anchored clock: eliminates wall-clock NTP backward jumps while preserving
// exact compatibility with Date.now()-based timestamps (e.g., state.lastPetTime).
let monotonicEpochOriginMs: number | null = null;
let monotonicRafOriginMs: number = 0;

function getMonotonicEpochSeconds(rafTimeMs: number): number {
  if (monotonicEpochOriginMs === null || !Number.isFinite(rafTimeMs)) {
    monotonicEpochOriginMs = Date.now();
    monotonicRafOriginMs = Number.isFinite(rafTimeMs) ? rafTimeMs : 0;
  }
  const elapsedMs = rafTimeMs - monotonicRafOriginMs;
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
    monotonicEpochOriginMs = Date.now();
    monotonicRafOriginMs = Number.isFinite(rafTimeMs) ? rafTimeMs : 0;
    return monotonicEpochOriginMs / 1000;
  }
  return (monotonicEpochOriginMs + elapsedMs) / 1000;
}

// Per-second cached CST clock string (eliminates 60x/sec ICU Date formatting allocations)
let cachedCstSecond = -1;
let cachedCstTimeStr = '';

function resetCanvasFrameState(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (typeof ctx.setTransform === 'function') {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (ctx.globalAlpha !== 1) {
    ctx.globalAlpha = 1;
  }
  if (ctx.globalCompositeOperation !== 'source-over') {
    ctx.globalCompositeOperation = 'source-over';
  }
  if ('filter' in ctx && ctx.filter && ctx.filter !== 'none') {
    ctx.filter = 'none';
  }
  if (ctx.shadowBlur !== 0) {
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'rgba(0, 0, 0, 0)';
  }
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
}

export function renderCanvasFrame(params: CanvasRenderParams, requestNextFrame: (time: number) => void): void {
  const {
    canvas,
    ctx,
    time,
    hardwareProfile,
    gameStateRef,
    lastRenderTime
  } = params;

  const hw = hardwareProfile.current;
  const state = gameStateRef.current;

  // Hardware-aware 60 FPS phase-locked pacing
  const fpsLimit = Math.max(60, hw?.targetFPS || 60);
  if (!VisualEngine.shouldStepFrame(time, lastRenderTime.current, fpsLimit)) {
    requestNextFrame(time);
    return;
  }
  const smoothedDeltaMs = VisualEngine.computeSmoothDelta(time);
  lastRenderTime.current = VisualEngine.advancePhaseTimestamp(time, lastRenderTime.current, fpsLimit);

  // Live Hardware Virtualization & WASM telemetry/memory governance (zero-allocation)
  gpu.processVectors(state.gridX, state.gridY, state.rotation);
  videoCard.renderFrame(smoothedDeltaMs, canvas.width, canvas.height, fpsLimit);
  hdmiCard.transmitSignal('Video', canvas.width, canvas.height, fpsLimit);

  canvasFramesSinceRamTrim++;
  if (lastCanvasRenderedArea !== null && lastCanvasRenderedArea !== state.area) {
    ram.optimize(false);
    canvasFramesSinceRamTrim = 0;
  } else if (canvasFramesSinceRamTrim >= 1800) {
    ram.optimize(false);
    canvasFramesSinceRamTrim = 0;
  }
  lastCanvasRenderedArea = state.area;

  const cstDate = getCSTTime();
  const currentHour = cstDate.getHours();
  const lighting = getLightingMode(currentHour);
  const isNight = lighting === 'Night';

  applyLegacyConstraints(ctx);

  const nowSeconds = getMonotonicEpochSeconds(time);

  // Determine native device pixel density (DPR) and resolve SD / HD (default) / UHD backing store
  // through ResolutionEngine + real GPU texture bounds so identical procedural artwork renders cleanly
  // across offline desktop, web, and offline HTML builds.
  const nativeDpr = window.devicePixelRatio || 1;
  const resolutionPref = state.resolutionPref || 'HD';
  const gpuSafeMaxEdge = gpu.getSafeMaxBackingEdge();

  ensureAllManorVisualSuitesRegistered();

  // Resolve visual preference settings scientifically via VisualSettingsAI
  const pipeline = resolveVisualPipelineConfig(state.visualPrefs, state.pixelRatio, {
    isLegacy: Boolean(hw?.isLegacy),
    maxDPR: hw?.maxDPR || 2,
  });

  const surfaceCalibration = resolveProceduralSurfaceCalibration(
    resolutionPref,
    Boolean(hw?.isOfflineDesktop),
    pipeline.enablePixelationPass
  );

  // Visual Preference: 2D Mode
  if (pipeline.effectivePipeline === '2D') {
    const resolved2D = resolveResolutionBackingStore({
      logicalWidth: GAME_WIDTH,
      logicalHeight: GAME_HEIGHT,
      resolutionPref,
      nativeDpr,
      maxDpr: hw?.maxDPR || 2,
      pipelinePixelRatio: 1,
      isOfflineDesktop: Boolean(hw?.isOfflineDesktop),
      offlineSupersampleFloor: hw?.offlineSupersampleFloor,
      isiPad: Boolean(hw?.isiPad),
      gpuSafeMaxEdge,
    });
    if (canvas.width !== resolved2D.physicalWidth || canvas.height !== resolved2D.physicalHeight) {
      canvas.width = resolved2D.physicalWidth;
      canvas.height = resolved2D.physicalHeight;
    }

    resetCanvasFrameState(ctx, canvas.width, canvas.height);
    applyLegacyConstraints(ctx);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) {
      ctx.imageSmoothingQuality = surfaceCalibration.smoothingQuality;
    }
    ctx.save();
    try {
      ctx.scale(resolved2D.physicalScale, resolved2D.physicalScale);
      draw2DView(ctx, GAME_WIDTH, GAME_HEIGHT, state, nowSeconds);
    } finally {
      ctx.restore();
    }

    requestNextFrame(time);
    return;
  }

  // Calibrated pixelation & resolution backing store derived from VisualSettingsAI + ResolutionEngine
  const pixelRatio = pipeline.pixelRatio;
  const resolvedBacking = resolveResolutionBackingStore({
    logicalWidth: GAME_WIDTH,
    logicalHeight: GAME_HEIGHT,
    resolutionPref,
    nativeDpr,
    maxDpr: hw?.maxDPR || 2,
    pipelinePixelRatio: pixelRatio,
    isOfflineDesktop: Boolean(hw?.isOfflineDesktop),
    offlineSupersampleFloor: hw?.offlineSupersampleFloor,
    isiPad: Boolean(hw?.isiPad),
    gpuSafeMaxEdge,
  });
  const physicalScale = resolvedBacking.physicalScale;
  const physicalWidth = resolvedBacking.physicalWidth;
  const physicalHeight = resolvedBacking.physicalHeight;

  // Dynamically size backing store only on changes to protect physical VRAM layout
  if (canvas.width !== physicalWidth || canvas.height !== physicalHeight) {
    canvas.width = physicalWidth;
    canvas.height = physicalHeight;
  }

  // Full identity reset + clearRect before every frame eliminates cross-frame ghosting,
  // leaked transforms, stale alpha/composite modes, and clipped residue.
  resetCanvasFrameState(ctx, canvas.width, canvas.height);
  applyLegacyConstraints(ctx);
  if (!pipeline.enablePixelationPass) {
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) {
      ctx.imageSmoothingQuality = surfaceCalibration.smoothingQuality;
    }
  }

  ctx.save();
  try {
    // Unified logical coordinate mapping: GAME_WIDTH x GAME_HEIGHT maps 1:1 to physicalWidth x physicalHeight
    // across BOTH low-res (pixelRatio < 1) and high-res paths without double-scaling distortions.
    ctx.scale(physicalScale, physicalScale);

    // Ultra Black for night skies
    ctx.fillStyle = isNight ? '#000000' : '#050505';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Stage 1: Environment, World Objects, Window Views & Environment-Only Visual Mode Pass
    drawEnvironment(ctx, GAME_WIDTH, GAME_HEIGHT, state, nowSeconds);
    drawWorldObjects(ctx, GAME_WIDTH, GAME_HEIGHT, state, nowSeconds);
    drawWindowViews(ctx, GAME_WIDTH, GAME_HEIGHT, state, nowSeconds, cstDate);
    applyEnvironmentVisualPass(ctx, GAME_WIDTH, GAME_HEIGHT, state, pipeline, nowSeconds, isNight);

    // Stage 2: Independent Self-Lit Character Pass (constant brightness unaffected by lighting conditions)
    renderSelfLitCharacterPass(
      ctx,
      GAME_WIDTH,
      GAME_HEIGHT,
      isNight,
      state.visualPrefs,
      () => drawActiveCharacterLayer(ctx, GAME_WIDTH, GAME_HEIGHT, state, nowSeconds),
      lighting
    );

    // Stage 3: Foreground Non-Dimming Overlays (Hybrid 2-D Orthographic Blueprint Inset)
    applyForegroundHudOverlays(ctx, GAME_WIDTH, GAME_HEIGHT, state, pipeline, nowSeconds, isNight);

  // Draw CST Clock if enabled (cached once per integer second to prevent 60x/sec ICU formatting spikes)
  if (state.isCSTEnabled) {
    ctx.save();
    const cstSec = Math.floor(cstDate.getTime() / 1000);
    if (cstSec !== cachedCstSecond) {
      cachedCstSecond = cstSec;
      cachedCstTimeStr = cstDate.toLocaleTimeString('en-US', {
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    }

    ctx.fillStyle = '#00ff00';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`CST: ${cachedCstTimeStr} (Chicago)`, 20, 30);
    ctx.restore();
  }

  // Babylon-Free Label
  if (state.isPaused || !state.isStarted || state.isPositioningEnabled) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('BABYLON-FREE CRAFTSMANSHIP', GAME_WIDTH - 10, 20);
    ctx.restore();
  }

  // Positioning Info
  if (state.isPositioningEnabled) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(10, 10, 250, 60);
    ctx.fillStyle = '#00ff00';
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    const currentAreaMetrics = formulateArenaMetrics(state.area);
    const currentDims = { width: currentAreaMetrics.width, height: currentAreaMetrics.height };
    ctx.fillText(`POSITIONING ACTIVE`, 20, 25);
    if (CourseGraphEngine.hasDistanceSpine(state.area)) {
      const trackLen = CourseGraphEngine.getTrackLengthFeet(state.area) ?? currentDims.height;
      const s = Math.round(state.pathDistanceFeet ?? 0);
      const lane = clampLaneIndex(state.currentLane ?? 0);
      ctx.fillText(`DIST: ${s} / ${trackLen} FT (LANE ${laneToNumber(lane)}: ${laneToLabel(lane)})`, 20, 40);
      ctx.fillText(`HEADING: ${Math.round(state.rotation)}° (${state.direction})`, 20, 55);
    } else {
      if (state.useCoordinates) {
        ctx.fillText(
          `POS: ${getRelativePositionDescription(
            state.gridX,
            state.gridY,
            currentDims.width / 2,
            currentDims.height
          )}`,
          20,
          40
        );
      }
      if (state.showMeasurements) {
        ctx.fillText(`FEET: ${getFootage(state.gridX)}x${getFootage(state.gridY)}`, 20, 55);
      }
    }
  }

  } finally {
    ctx.restore();
  }

  requestNextFrame(time);
}
