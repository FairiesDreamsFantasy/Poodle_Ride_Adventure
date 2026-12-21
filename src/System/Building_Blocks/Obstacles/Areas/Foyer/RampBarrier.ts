/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export interface RampBarrier {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  description: string;
}

/**
 * Rhino Barrier at the Ramp Opening
 * L-shaped safety barrier at 1980 feet marker, 20 feet from west wall.
 * Features a diamond pattern depicting a black rhino in a landscape of Kenya, South Africa, or Ethiopia.
 */
export const RHINO_BARRIER: RampBarrier[] = [
  { x1: 1, y1: 1980, x2: 20, y2: 1980, description: "Rhino Barrier North" },
  { x1: 20, y1: 1980, x2: 20, y2: 1340, description: "Rhino Barrier East" }
];

export const isCollidingWithRampBarrier = (x: number, y: number, nextX: number, nextY: number, isClassicMode: boolean): string | null => {
  // Canonical grid is 2000x2000; classic mode uses 0.5x scale (1000x1000)
  const scale = isClassicMode ? 0.5 : 1.0;
  const scaledX20 = 20 * scale;
  const scaledY1980 = 1980 * scale;
  const scaledY1340 = 1340 * scale;
  const scaledX1 = 1 * scale;

  // Horizontal part: y=1980, x=1-20 (North side of ramp opening)
  if (nextY >= scaledY1980 && nextX <= scaledX20 && nextX >= scaledX1) {
    if (y < scaledY1980) return "The rhino barrier stops you from moving North into the ramp opening.";
  }

  // Vertical part: x=20, y=1340-1980 (East side of ramp opening)
  if (nextX <= scaledX20 && nextY <= scaledY1980 && nextY >= scaledY1340) {
    if (x > scaledX20) return "The rhino barrier stops you from moving West into the ramp opening.";
  }

  // Starting post of the ramp railing at x20 y1980
  if (Math.abs(nextX - scaledX20) < 2 && Math.abs(nextY - scaledY1980) < 2) {
    return "You bump into the starting post of the ramp's railing. It is firmly attached to the decorative wall.";
  }

  return null;
};
