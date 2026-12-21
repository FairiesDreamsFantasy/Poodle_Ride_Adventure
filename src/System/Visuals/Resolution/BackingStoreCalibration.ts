/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * BackingStoreCalibration.ts
 * Hardware-safe canvas & WebGL backing-store pixel calibration, DPR clamping,
 * integer stride alignment, and virtual tile clamping for ultra-high spatial tiers.
 */

import { VisualsResolutionAssemblyCInstance } from './Assembly/C/General';
import type { ResolutionTierId } from './ResolutionTierRegistry';
import { getResolutionScientificSpec } from './ResolutionTierRegistry';

export interface BackingStoreCalibrationInput {
  cssWidth: number;
  cssHeight: number;
  devicePixelRatio: number;
  qualityScale?: number;
  maxTextureEdgePx?: number;
  strideAlignmentPx?: number;
}

export interface CalibratedBackingStore {
  backingWidth: number;
  backingHeight: number;
  alignedStridePx: number;
  effectiveDPR: number;
  clampedByMaxTexture: boolean;
  scaleX: number;
  scaleY: number;
}

export function calibrateBackingStore(
  input: BackingStoreCalibrationInput
): CalibratedBackingStore {
  const safeCssW = Math.max(1, input.cssWidth);
  const safeCssH = Math.max(1, input.cssHeight);
  const rawDpr = Math.max(0.25, input.devicePixelRatio || 1);
  const quality = Math.max(0.25, Math.min(4.0, input.qualityScale ?? 1.0));
  const maxEdge = Math.max(256, input.maxTextureEdgePx ?? 8192);
  const alignment = Math.max(1, input.strideAlignmentPx ?? 16);

  let targetW = Math.max(1, Math.round(safeCssW * rawDpr * quality));
  let targetH = Math.max(1, Math.round(safeCssH * rawDpr * quality));
  let clampedByMaxTexture = false;

  const largestEdge = Math.max(targetW, targetH);
  if (largestEdge > maxEdge) {
    const clampRatio = maxEdge / largestEdge;
    targetW = Math.max(1, Math.floor(targetW * clampRatio));
    targetH = Math.max(1, Math.floor(targetH * clampRatio));
    clampedByMaxTexture = true;
  }

  const alignedStridePx = VisualsResolutionAssemblyCInstance.alignDimensionMultiple(
    targetW,
    alignment
  );

  const scaleX = targetW / safeCssW;
  const scaleY = targetH / safeCssH;

  return {
    backingWidth: targetW,
    backingHeight: targetH,
    alignedStridePx,
    effectiveDPR: Number(((scaleX + scaleY) * 0.5).toFixed(4)),
    clampedByMaxTexture,
    scaleX: Number(scaleX.toFixed(4)),
    scaleY: Number(scaleY.toFixed(4)),
  };
}

export function calibrateTierBackingStore(
  tierId: ResolutionTierId,
  maxTextureEdgePx: number = 8192
): CalibratedBackingStore {
  const spec = getResolutionScientificSpec(tierId);
  return calibrateBackingStore({
    cssWidth: spec.profile.width,
    cssHeight: spec.profile.height,
    devicePixelRatio: spec.profile.recommendedDPR,
    qualityScale: 1.0,
    maxTextureEdgePx,
  });
}

export function applyCanvasBackingCalibration(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number,
  dpr: number = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
  qualityScale: number = 1.0
): CalibratedBackingStore {
  const calibrated = calibrateBackingStore({
    cssWidth,
    cssHeight,
    devicePixelRatio: dpr,
    qualityScale,
  });

  if (canvas.width !== calibrated.backingWidth) {
    canvas.width = calibrated.backingWidth;
  }
  if (canvas.height !== calibrated.backingHeight) {
    canvas.height = calibrated.backingHeight;
  }

  return calibrated;
}
