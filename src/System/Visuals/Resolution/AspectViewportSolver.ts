/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * AspectViewportSolver.ts
 * Deterministic orthographic/contain/cover viewport projection solver,
 * CSS-to-logical-canvas pointer coordinate inversion, and HUD clearance metrics.
 */

import { VisualsResolutionNumPyInstance } from './Python/Num-Py/General';
import type { ResolutionTierId } from './ResolutionTierRegistry';
import { getResolutionScientificSpec } from './ResolutionTierRegistry';

export type ViewportFitMode = 'contain' | 'cover' | 'stretch';

export interface ViewportProjectionResult {
  logicalWidth: number;
  logicalHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  scaleX: number;
  scaleY: number;
  offsetX: number;
  offsetY: number;
  drawnWidth: number;
  drawnHeight: number;
  aspectRatioDelta: number;
  normalizedScalePair: [number, number];
}

export function solveViewportProjection(
  viewportWidth: number,
  viewportHeight: number,
  logicalWidth: number,
  logicalHeight: number,
  mode: ViewportFitMode = 'contain'
): ViewportProjectionResult {
  const safeVw = Math.max(1, viewportWidth);
  const safeVh = Math.max(1, viewportHeight);
  const safeLw = Math.max(1, logicalWidth);
  const safeLh = Math.max(1, logicalHeight);

  const vwAspect = safeVw / safeVh;
  const lwAspect = safeLw / safeLh;

  let scaleX = safeVw / safeLw;
  let scaleY = safeVh / safeLh;

  if (mode === 'contain') {
    const uniform = Math.min(scaleX, scaleY);
    scaleX = uniform;
    scaleY = uniform;
  } else if (mode === 'cover') {
    const uniform = Math.max(scaleX, scaleY);
    scaleX = uniform;
    scaleY = uniform;
  }

  const drawnWidth = safeLw * scaleX;
  const drawnHeight = safeLh * scaleY;
  const offsetX = (safeVw - drawnWidth) * 0.5;
  const offsetY = (safeVh - drawnHeight) * 0.5;

  return {
    logicalWidth: safeLw,
    logicalHeight: safeLh,
    viewportWidth: safeVw,
    viewportHeight: safeVh,
    scaleX: Number(scaleX.toFixed(6)),
    scaleY: Number(scaleY.toFixed(6)),
    offsetX: Number(offsetX.toFixed(3)),
    offsetY: Number(offsetY.toFixed(3)),
    drawnWidth: Number(drawnWidth.toFixed(3)),
    drawnHeight: Number(drawnHeight.toFixed(3)),
    aspectRatioDelta: Number(Math.abs(vwAspect - lwAspect).toFixed(6)),
    normalizedScalePair: VisualsResolutionNumPyInstance.buildAspectScaleMatrix(
      safeLw,
      safeLh,
      safeVw,
      safeVh
    ),
  };
}

export function solveTierViewportProjection(
  viewportWidth: number,
  viewportHeight: number,
  tierId: ResolutionTierId,
  mode: ViewportFitMode = 'contain'
): ViewportProjectionResult {
  const spec = getResolutionScientificSpec(tierId);
  return solveViewportProjection(
    viewportWidth,
    viewportHeight,
    spec.profile.width,
    spec.profile.height,
    mode
  );
}

export function mapClientPointToLogicalCanvas(
  clientX: number,
  clientY: number,
  canvasRect: { left: number; top: number; width: number; height: number },
  logicalWidth: number,
  logicalHeight: number
): { x: number; y: number; inside: boolean } {
  const safeW = Math.max(1, canvasRect.width);
  const safeH = Math.max(1, canvasRect.height);
  const normX = (clientX - canvasRect.left) / safeW;
  const normY = (clientY - canvasRect.top) / safeH;
  const inside = normX >= 0 && normX <= 1 && normY >= 0 && normY <= 1;

  return {
    x: Number((normX * logicalWidth).toFixed(2)),
    y: Number((normY * logicalHeight).toFixed(2)),
    inside,
  };
}
