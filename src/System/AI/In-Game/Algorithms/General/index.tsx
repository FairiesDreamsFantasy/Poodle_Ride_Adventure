/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Algorithms/General/index.tsx
 *
 * Core Spatial, Sweep-Collision, and Distance Algorithms for In-Game Physics.
 */

export function clampCoordinateRange(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function segmentsIntersect1D(
  aMin: number,
  aMax: number,
  bMin: number,
  bMax: number
): boolean {
  return Math.max(aMin, bMin) <= Math.min(aMax, bMax);
}

export function sweepIntervalCrossesThreshold(
  prevCoord: number,
  nextCoord: number,
  threshold: number,
  tolerance: number = 0
): boolean {
  const segMin = Math.min(prevCoord, nextCoord);
  const segMax = Math.max(prevCoord, nextCoord);
  return segMax >= threshold - tolerance && segMin <= threshold + tolerance;
}

export function computeEuclideanDistance2D(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function computeManhattanDistance2D(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  return Math.abs(x2 - x1) + Math.abs(y2 - y1);
}
