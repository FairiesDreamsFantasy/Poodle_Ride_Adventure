/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Walls_and_Barriers/General/index.tsx
 *
 * Scientific Wall & Barrier Geometric Evaluation Module.
 */

export interface WallSegmentBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  isWall?: boolean;
}

export function isPointInsideBarrierBounds(
  x: number,
  y: number,
  bounds: WallSegmentBounds
): boolean {
  return x >= bounds.xMin && x <= bounds.xMax && y >= bounds.yMin && y <= bounds.yMax;
}

export function segmentCrossesWallLine(
  prevX: number,
  prevY: number,
  nextX: number,
  nextY: number,
  wall: WallSegmentBounds
): boolean {
  if (wall.xMin === wall.xMax) {
    const crossesX =
      (prevX < wall.xMin && nextX >= wall.xMin) ||
      (prevX > wall.xMin && nextX <= wall.xMin) ||
      (prevX === wall.xMin && nextX === wall.xMin);
    if (!crossesX) return false;
    const minY = Math.min(prevY, nextY);
    const maxY = Math.max(prevY, nextY);
    return maxY >= wall.yMin && minY <= wall.yMax;
  }

  if (wall.yMin === wall.yMax) {
    const crossesY =
      (prevY < wall.yMin && nextY >= wall.yMin) ||
      (prevY > wall.yMin && nextY <= wall.yMin) ||
      (prevY === wall.yMin && nextY === wall.yMin);
    if (!crossesY) return false;
    const minX = Math.min(prevX, nextX);
    const maxX = Math.max(prevX, nextX);
    return maxX >= wall.xMin && minX <= wall.xMax;
  }

  return isPointInsideBarrierBounds(nextX, nextY, wall);
}

export function clampCoordinateToWallClearance(
  value: number,
  minBound: number,
  maxBound: number,
  clearanceFeet: number = 1.0
): number {
  return Math.max(minBound + clearanceFeet, Math.min(maxBound - clearanceFeet, value));
}
