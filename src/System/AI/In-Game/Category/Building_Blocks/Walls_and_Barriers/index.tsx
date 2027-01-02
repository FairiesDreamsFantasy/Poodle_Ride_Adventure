/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Building_Blocks/Walls_and_Barriers/index.tsx
 *
 * Scientific In-Game AI Engine for Architectural Walls, Rhino Ramp Safety Barriers,
 * and Sky Foyer Perimeter Glass Barriers.
 * Centralizes spatial collision checks and dimensional metrics with zero hardcoded duplication.
 */

export interface BarrierSegmentSpec {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly heightFeet: number;
  readonly description: string;
}

export const RHINO_RAMP_BARRIER_SEGMENTS: readonly BarrierSegmentSpec[] = [
  {
    id: 'rhino_barrier_north',
    x1: 1,
    y1: 1980,
    x2: 20,
    y2: 1980,
    heightFeet: 5,
    description: 'Rhino Barrier North — diamond-patterned black rhino mural framing the north ramp edge',
  },
  {
    id: 'rhino_barrier_east',
    x1: 20,
    y1: 1980,
    x2: 20,
    y2: 1340,
    heightFeet: 5,
    description: 'Rhino Barrier East — brass-framed safety barrier with black rhino savanna landscape along the east ramp edge',
  },
];

export const PERIMETER_GLASS_BARRIER_SEGMENTS: readonly BarrierSegmentSpec[] = [
  { id: 'glass_north', x1: 36, y1: 36, x2: 764, y2: 36, heightFeet: 7, description: 'North Perimeter Glass Barrier' },
  { id: 'glass_east', x1: 764, y1: 36, x2: 764, y2: 764, heightFeet: 7, description: 'East Perimeter Glass Barrier' },
  { id: 'glass_south', x1: 36, y1: 764, x2: 764, y2: 764, heightFeet: 7, description: 'South Perimeter Glass Barrier' },
  { id: 'glass_west', x1: 36, y1: 36, x2: 36, y2: 764, heightFeet: 7, description: 'West Perimeter Glass Barrier' },
  { id: 'glass_west_ramp', x1: 20, y1: 1340, x2: 20, y2: 1980, heightFeet: 7, description: 'West Ramp Perimeter Glass Barrier' },
];

export class BuildingBlockBarrierAI {
  /**
   * Evaluates L-shaped Rhino Barrier collision along the Foyer Sky Ramp opening.
   * Canonical grid is 2000x2000; classic mode uses 0.5x scale (1000x1000).
   */
  public static evaluateRhinoRampBarrierCollision(
    x: number,
    y: number,
    nextX: number,
    nextY: number,
    isClassicMode: boolean
  ): string | null {
    const scale = isClassicMode ? 0.5 : 1.0;
    const scaledX1 = 1 * scale;
    const scaledX20 = 20 * scale;
    const scaledY1340 = 1340 * scale;
    const scaledY1980 = 1980 * scale;

    if (nextY >= scaledY1980 && nextX <= scaledX20 && nextX >= scaledX1 && y < scaledY1980) {
      return 'The rhino barrier stops you from moving North into the ramp opening.';
    }

    if (nextX <= scaledX20 && nextY <= scaledY1980 && nextY >= scaledY1340 && x > scaledX20) {
      return 'The rhino barrier stops you from moving West into the ramp opening.';
    }

    if (Math.abs(nextX - scaledX20) < 2 && Math.abs(nextY - scaledY1980) < 2) {
      return "You bump into the starting post of the ramp's railing. It is firmly attached to the decorative wall.";
    }

    return null;
  }

  /**
   * Evaluates Sky Foyer / Mezzanine inner perimeter glass barrier collision.
   */
  public static evaluatePerimeterGlassBarrierCollision(
    x: number,
    y: number,
    nextX: number,
    nextY: number,
    innerMin: number = 36,
    innerMax: number = 764
  ): string | null {
    if (nextX > innerMin && nextX < innerMax && nextY > innerMin && nextY < innerMax) {
      if (x <= innerMin) return 'The glass barrier prevents you from moving East into the foyer opening.';
      if (x >= innerMax) return 'The glass barrier prevents you from moving West into the foyer opening.';
      if (y <= innerMin) return 'The glass barrier prevents you from moving South into the foyer opening.';
      if (y >= innerMax) return 'The glass barrier prevents you from moving North into the foyer opening.';
    }
    return null;
  }
}
