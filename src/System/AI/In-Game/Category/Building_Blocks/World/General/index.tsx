/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { PlaceResolverGeneralEngine } from '@/src/System/Engine/Resolver/Place';

export interface WorldBounds {
  width: number;
  height: number;
  isOutdoor: boolean;
  name: string;
}

export const getWorldAreaBoundsAI = (areaName: string): WorldBounds => {
  const place = PlaceResolverGeneralEngine.resolve(areaName);
  return {
    width: place.width,
    height: place.height,
    isOutdoor: place.isOutdoor,
    name: place.name || areaName,
  };
};

export const checkWorldBoundaryCollisionAI = (
  x: number,
  y: number,
  areaName: string,
  margin: number = 20
): { isClamped: boolean; clampedX: number; clampedY: number } => {
  const bounds = getWorldAreaBoundsAI(areaName);
  let clampedX = x;
  let clampedY = y;
  let isClamped = false;

  if (x < margin) {
    clampedX = margin;
    isClamped = true;
  } else if (x > bounds.width - margin) {
    clampedX = bounds.width - margin;
    isClamped = true;
  }

  if (y < margin) {
    clampedY = margin;
    isClamped = true;
  } else if (y > bounds.height - margin) {
    clampedY = bounds.height - margin;
    isClamped = true;
  }

  return { isClamped, clampedX, clampedY };
};
