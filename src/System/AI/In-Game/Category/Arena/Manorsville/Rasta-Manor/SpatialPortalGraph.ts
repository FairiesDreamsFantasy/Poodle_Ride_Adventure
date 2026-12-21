/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/In-Game/Category/Arena/Manorsville/Rasta-Manor/SpatialPortalGraph.ts
 *
 * Declarative Computer-Science Spatial Portal Graph & Boundary Algebra
 * for Rasta-Manor Exterior Porches (FrontPorch, BackPorch) and Manorsville
 * Corridor Arenas (Sidewalk, Street).
 *
 * Guarantees mathematical duality between transitions and collision boundaries:
 * any open portal aperture [min, max] on a cardinal edge is simultaneously
 * recognized as a legal transition zone and exempted from perimeter blocking,
 * eliminating clipping drift, inverted wall checks, and hardcoded magic numbers.
 */

import { Direction } from '@/src/System/Engine/Core/Types';
import { TransitionResult } from '@/src/System/Engine/Transitions';
import { formulateAreaMetrics } from '@/src/System/AI/In-Game/Category/Arena';
import {
  isNorthward,
  isSouthward,
  isEastward,
  isWestward,
} from '@/src/System/Engine/Core/Utils/Direction';

export type CardinalEdge = 'North' | 'South' | 'East' | 'West';

export type PortalApertureSpec =
  | { kind: 'full-edge' }
  | { kind: 'center-relative'; halfWidthFeet: number }
  | { kind: 'fractional-center'; centerFraction: number; halfWidthFeet: number }
  | { kind: 'fractional-band'; minFraction: number; maxFraction: number };

export type CoordinateProjection =
  | { kind: 'proportional' }
  | { kind: 'target-center' }
  | { kind: 'edge-inset'; insetFromMin: number }
  | { kind: 'edge-inset-from-max'; insetFromMax: number };

export interface PortalStepSequence {
  mode: 'count-up' | 'count-down';
  /** Total threshold steps required before crossing (0 = immediate transition). */
  stepsRequired: number;
  barkMsg?: string;
  barkArea?: string;
}

export interface SpatialPortalEdge {
  id: string;
  sourceArea: string;
  edge: CardinalEdge;
  aperture: PortalApertureSpec;
  targetArea: string;
  targetX: CoordinateProjection;
  targetY: CoordinateProjection;
  targetLevel?: 'Floor' | 'Sky' | 'Cellar';
  stepSequence?: PortalStepSequence;
  transitionMessage: (targetDims: { width: number; height: number }) => string;
  landmarkLabel: string;
}

export interface EdgeBarrierSpec {
  edge: CardinalEdge;
  /** Scientific description when the player hits a solid portion of this edge. */
  describeSolidBarrier: (
    coordAlongEdge: number,
    dims: { width: number; height: number },
    nearestPortal: { label: string; center: number; distanceFeet: number } | null
  ) => string;
}

export interface ArenaPortalTopology {
  areaId: string;
  displayName: string;
  portals: SpatialPortalEdge[];
  barriers: Record<CardinalEdge, EdgeBarrierSpec>;
}

const EDGE_TOLERANCE_FEET = 1.5;

/**
 * Resolves a declarative portal aperture into exact world-space [min, max] feet
 * along the edge's tangential axis (X for North/South edges, Y for East/West edges).
 */
export function resolvePortalInterval(
  aperture: PortalApertureSpec,
  edgeLengthFeet: number
): { min: number; max: number; center: number; width: number } {
  switch (aperture.kind) {
    case 'full-edge':
      return {
        min: 0,
        max: edgeLengthFeet,
        center: edgeLengthFeet / 2,
        width: edgeLengthFeet,
      };
    case 'center-relative': {
      const center = edgeLengthFeet / 2;
      const min = Math.max(0, center - aperture.halfWidthFeet);
      const max = Math.min(edgeLengthFeet, center + aperture.halfWidthFeet);
      return { min, max, center, width: max - min };
    }
    case 'fractional-center': {
      const center = edgeLengthFeet * aperture.centerFraction;
      const min = Math.max(0, center - aperture.halfWidthFeet);
      const max = Math.min(edgeLengthFeet, center + aperture.halfWidthFeet);
      return { min, max, center, width: max - min };
    }
    case 'fractional-band': {
      const min = Math.max(0, edgeLengthFeet * aperture.minFraction);
      const max = Math.min(edgeLengthFeet, edgeLengthFeet * aperture.maxFraction);
      return { min, max, center: (min + max) / 2, width: max - min };
    }
  }
}

/**
 * Projects a coordinate cleanly into the destination arena's legal bounds.
 */
export function projectAxisCoordinate(
  projection: CoordinateProjection,
  sourceCoord: number,
  sourceSpan: number,
  targetSpan: number
): number {
  switch (projection.kind) {
    case 'proportional': {
      const ratio = sourceSpan > 0 ? Math.max(0, Math.min(1, sourceCoord / sourceSpan)) : 0.5;
      const projected = Math.round(ratio * targetSpan);
      return Math.max(10, Math.min(targetSpan - 10, projected));
    }
    case 'target-center':
      return Math.floor(targetSpan / 2);
    case 'edge-inset':
      return Math.max(1, Math.min(targetSpan - 1, projection.insetFromMin));
    case 'edge-inset-from-max':
      return Math.max(1, Math.min(targetSpan - 1, targetSpan - projection.insetFromMax));
  }
}

function isMovingTowardEdge(direction: Direction, edge: CardinalEdge): boolean {
  switch (edge) {
    case 'North':
      return isNorthward(direction);
    case 'South':
      return isSouthward(direction);
    case 'East':
      return isEastward(direction);
    case 'West':
      return isWestward(direction);
  }
}

function isAtEdgeCoordinate(
  edge: CardinalEdge,
  nextX: number,
  nextY: number,
  dims: { width: number; height: number }
): boolean {
  switch (edge) {
    case 'North':
      return nextY >= dims.height - EDGE_TOLERANCE_FEET;
    case 'South':
      return nextY <= EDGE_TOLERANCE_FEET;
    case 'East':
      return nextX >= dims.width - EDGE_TOLERANCE_FEET;
    case 'West':
      return nextX <= EDGE_TOLERANCE_FEET;
  }
}

function getEdgeAxisInfo(
  edge: CardinalEdge,
  x: number,
  y: number,
  dims: { width: number; height: number }
): { coord: number; span: number } {
  if (edge === 'North' || edge === 'South') {
    return { coord: x, span: dims.width };
  }
  return { coord: y, span: dims.height };
}

function formatBearingHint(
  edge: CardinalEdge,
  currentCoord: number,
  targetCenter: number
): string {
  const delta = Math.round(targetCenter - currentCoord);
  const absDelta = Math.abs(delta);
  if (absDelta < 5) return 'directly aligned here';
  if (edge === 'North' || edge === 'South') {
    return `${absDelta} feet ${delta > 0 ? 'East' : 'West'}`;
  }
  return `${absDelta} feet ${delta > 0 ? 'North' : 'South'}`;
}

/**
 * Canonical Portal Topologies for FrontPorch, BackPorch, Sidewalk, and Street.
 * All dimensions and coordinates derive dynamically from PlaceResolver / formulateAreaMetrics.
 */
export const RASTA_MANOR_EXTERIOR_TOPOLOGIES: Record<string, ArenaPortalTopology> = {
  FrontPorch: {
    areaId: 'FrontPorch',
    displayName: 'Rasta-Manor Front Porch',
    portals: [
      {
        id: 'front-porch-to-sidewalk',
        sourceArea: 'FrontPorch',
        edge: 'North',
        aperture: { kind: 'full-edge' },
        targetArea: 'Sidewalk',
        targetX: { kind: 'proportional' },
        targetY: { kind: 'edge-inset', insetFromMin: 10 },
        transitionMessage: (targetDims) =>
          `You step off the Rasta-Manor Front Porch onto the ${targetDims.width.toLocaleString()}-foot red brick sidewalk of Manorsville.`,
        landmarkLabel: 'open North porch steps to the Manorsville red brick sidewalk',
      },
      {
        id: 'front-porch-to-foyer',
        sourceArea: 'FrontPorch',
        edge: 'South',
        aperture: { kind: 'center-relative', halfWidthFeet: 18 },
        targetArea: 'Foyer',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset-from-max', insetFromMax: 10 },
        targetLevel: 'Floor',
        stepSequence: {
          mode: 'count-down',
          stepsRequired: 7,
          barkMsg: 'The Poodle Barks Elegantly',
        },
        transitionMessage: () => 'You pass through the grand blue front doors back into the Floor Foyer.',
        landmarkLabel: 'central blue double front doors to the Floor Foyer',
      },
      {
        id: 'front-porch-to-communal-store',
        sourceArea: 'FrontPorch',
        edge: 'South',
        aperture: { kind: 'fractional-center', centerFraction: 0.125, halfWidthFeet: 18 },
        targetArea: 'CommunalStore',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset-from-max', insetFromMax: 10 },
        targetLevel: 'Floor',
        stepSequence: {
          mode: 'count-up',
          stepsRequired: 6,
          barkMsg: 'The Poodle Barks Elegantly',
        },
        transitionMessage: () => 'The automatic glass sliding doors part smoothly as you enter the Communal Store.',
        landmarkLabel: 'West Wing automatic glass sliding doors to the Communal Store',
      },
      {
        id: 'front-porch-to-west-path',
        sourceArea: 'FrontPorch',
        edge: 'West',
        aperture: { kind: 'full-edge' },
        targetArea: 'WestManorPath',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset-from-max', insetFromMax: 10 },
        transitionMessage: () => 'You step off the western edge of the Front Porch onto the West Manor Brick Path.',
        landmarkLabel: 'western opening to the West Manor Brick Path',
      },
      {
        id: 'front-porch-to-east-path',
        sourceArea: 'FrontPorch',
        edge: 'East',
        aperture: { kind: 'full-edge' },
        targetArea: 'EastManorPath',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset-from-max', insetFromMax: 10 },
        transitionMessage: () => 'You step off the eastern edge of the Front Porch onto the East Manor Brick Path.',
        landmarkLabel: 'eastern opening to the East Manor Brick Path',
      },
    ],
    barriers: {
      North: {
        edge: 'North',
        describeSolidBarrier: () =>
          'The North steps of the Front Porch open directly onto the Manorsville red brick sidewalk.',
      },
      South: {
        edge: 'South',
        describeSolidBarrier: (x, dims, nearest) => {
          const hint = nearest
            ? ` The nearest entrance is the ${nearest.label} (${formatBearingHint('South', x, nearest.center)} at X=${Math.round(nearest.center)} ft).`
            : '';
          return `The solid front exterior facade of Rasta-Manor blocks your path along the South edge of the ${dims.width.toLocaleString()}-foot Front Porch.${hint}`;
        },
      },
      West: {
        edge: 'West',
        describeSolidBarrier: () =>
          'The western threshold of the Front Porch connects directly to the West Manor Brick Path.',
      },
      East: {
        edge: 'East',
        describeSolidBarrier: () =>
          'The eastern threshold of the Front Porch connects directly to the East Manor Brick Path.',
      },
    },
  },

  BackPorch: {
    areaId: 'BackPorch',
    displayName: 'Rasta-Manor Back Porch',
    portals: [
      {
        id: 'back-porch-to-meditation-hall',
        sourceArea: 'BackPorch',
        edge: 'North',
        aperture: { kind: 'center-relative', halfWidthFeet: 18 },
        targetArea: 'MeditationHall',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset', insetFromMin: 10 },
        targetLevel: 'Floor',
        stepSequence: {
          mode: 'count-up',
          stepsRequired: 8,
          barkMsg: 'The Poodle Barks Elegantly',
        },
        transitionMessage: () => 'You glide through the rainbow glass doors back into the Meditation Hall.',
        landmarkLabel: 'central rainbow glass doors to the Meditation Hall',
      },
      {
        id: 'back-porch-to-kitchen',
        sourceArea: 'BackPorch',
        edge: 'North',
        aperture: { kind: 'fractional-band', minFraction: 0.275, maxFraction: 0.2875 },
        targetArea: 'Kitchen',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset', insetFromMin: 10 },
        targetLevel: 'Floor',
        stepSequence: {
          mode: 'count-up',
          stepsRequired: 8,
          barkMsg: 'The Poodle Barks Elegantly',
          barkArea: 'KitchenToBackPorchDoorway',
        },
        transitionMessage: () => 'You enter the 1st Floor Kitchen through the rear connecting service door.',
        landmarkLabel: 'rear connecting service door to the 1st Floor Kitchen',
      },
      {
        id: 'back-porch-to-garden',
        sourceArea: 'BackPorch',
        edge: 'South',
        aperture: { kind: 'center-relative', halfWidthFeet: 18 },
        targetArea: 'Garden',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset-from-max', insetFromMax: 10 },
        targetLevel: 'Floor',
        stepSequence: {
          mode: 'count-up',
          stepsRequired: 8,
          barkMsg: 'The Poodle Barks Elegantly',
        },
        transitionMessage: () => 'You pass through the 20-foot brass railing opening into the tranquil Rasta-Manor Garden.',
        landmarkLabel: 'central 20-foot brass railing opening to the Garden',
      },
      {
        id: 'back-porch-to-west-path',
        sourceArea: 'BackPorch',
        edge: 'West',
        aperture: { kind: 'full-edge' },
        targetArea: 'WestManorPath',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset', insetFromMin: 10 },
        transitionMessage: () => 'You step off the western end of the Back Porch onto the West Manor Brick Path.',
        landmarkLabel: 'western opening to the West Manor Brick Path',
      },
      {
        id: 'back-porch-to-east-path',
        sourceArea: 'BackPorch',
        edge: 'East',
        aperture: { kind: 'full-edge' },
        targetArea: 'EastManorPath',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset', insetFromMin: 10 },
        transitionMessage: () => 'You step off the eastern end of the Back Porch onto the East Manor Brick Path.',
        landmarkLabel: 'eastern opening to the East Manor Brick Path',
      },
    ],
    barriers: {
      North: {
        edge: 'North',
        describeSolidBarrier: (x, _dims, nearest) => {
          const hint = nearest
            ? ` The nearest manor entrance is the ${nearest.label} (${formatBearingHint('North', x, nearest.center)} at X=${Math.round(nearest.center)} ft).`
            : '';
          return `The solid rear exterior wall of Rasta-Manor blocks your path beneath the 11-degree solar overhang.${hint}`;
        },
      },
      South: {
        edge: 'South',
        describeSolidBarrier: (x, _dims, nearest) => {
          const hint = nearest
            ? ` Follow the brass railing ${formatBearingHint('South', x, nearest.center)} to reach the ${nearest.label} (X=${Math.round(nearest.center)} ft).`
            : '';
          return `A 4-foot-tall polished brass safety railing and white support columns line the South edge of the Back Porch overlooking the Garden.${hint}`;
        },
      },
      West: {
        edge: 'West',
        describeSolidBarrier: () =>
          'The western end of the Back Porch connects directly to the West Manor Brick Path.',
      },
      East: {
        edge: 'East',
        describeSolidBarrier: () =>
          'The eastern end of the Back Porch connects directly to the East Manor Brick Path.',
      },
    },
  },

  Sidewalk: {
    areaId: 'Sidewalk',
    displayName: 'Manorsville Red Brick Sidewalk',
    portals: [
      {
        id: 'sidewalk-to-street',
        sourceArea: 'Sidewalk',
        edge: 'North',
        aperture: { kind: 'full-edge' },
        targetArea: 'Street',
        targetX: { kind: 'proportional' },
        targetY: { kind: 'edge-inset', insetFromMin: 10 },
        transitionMessage: (targetDims) =>
          `You step off the red brick curb onto the ${targetDims.width.toLocaleString()}-foot car-free transit street of Manorsville. Across the street stands the Adventure House.`,
        landmarkLabel: 'North curbside step onto the Manorsville Street',
      },
      {
        id: 'sidewalk-to-front-porch',
        sourceArea: 'Sidewalk',
        edge: 'South',
        aperture: { kind: 'full-edge' },
        targetArea: 'FrontPorch',
        targetX: { kind: 'proportional' },
        targetY: { kind: 'edge-inset-from-max', insetFromMax: 10 },
        targetLevel: 'Floor',
        stepSequence: {
          mode: 'count-up',
          stepsRequired: 8,
          barkMsg: 'The Poodle Barks Elegantly',
        },
        transitionMessage: () => 'You step up from the red brick sidewalk back onto the Rasta-Manor Front Porch.',
        landmarkLabel: 'South porch steps leading onto the Rasta-Manor Front Porch',
      },
    ],
    barriers: {
      North: {
        edge: 'North',
        describeSolidBarrier: () =>
          'The northern curb of the red brick sidewalk transitions directly onto the Manorsville Street.',
      },
      South: {
        edge: 'South',
        describeSolidBarrier: () =>
          'The southern boundary of the red brick sidewalk meets the Rasta-Manor Front Porch steps.',
      },
      West: {
        edge: 'West',
        describeSolidBarrier: (_y, dims) =>
          `You have reached the western intersection boundary of the ${dims.width.toLocaleString()}-foot 1900-block red brick sidewalk.`,
      },
      East: {
        edge: 'East',
        describeSolidBarrier: (_y, dims) =>
          `You have reached the eastern intersection boundary of the ${dims.width.toLocaleString()}-foot 1900-block red brick sidewalk.`,
      },
    },
  },

  Street: {
    areaId: 'Street',
    displayName: 'Manorsville Transit Street',
    portals: [
      {
        id: 'street-to-adventure-house',
        sourceArea: 'Street',
        edge: 'North',
        aperture: { kind: 'center-relative', halfWidthFeet: 120 },
        targetArea: 'AdventureHouseFoyer',
        targetX: { kind: 'target-center' },
        targetY: { kind: 'edge-inset', insetFromMin: 10 },
        targetLevel: 'Floor',
        transitionMessage: () => 'You cross the northern curb and enter the Adventure House Foyer.',
        landmarkLabel: 'central Adventure House entrance across the street',
      },
      {
        id: 'street-to-sidewalk',
        sourceArea: 'Street',
        edge: 'South',
        aperture: { kind: 'full-edge' },
        targetArea: 'Sidewalk',
        targetX: { kind: 'proportional' },
        targetY: { kind: 'edge-inset-from-max', insetFromMax: 10 },
        targetLevel: 'Floor',
        transitionMessage: () => 'You step back onto the red brick sidewalk in front of Rasta-Manor.',
        landmarkLabel: 'South red brick sidewalk bordering Rasta-Manor',
      },
    ],
    barriers: {
      North: {
        edge: 'North',
        describeSolidBarrier: (x, _dims, nearest) => {
          const hint = nearest
            ? ` The ${nearest.label} is ${formatBearingHint('North', x, nearest.center)} (centered at X=${Math.round(nearest.center)} ft).`
            : '';
          return `You have reached the northern residential curb of the car-free Manorsville transit street.${hint}`;
        },
      },
      South: {
        edge: 'South',
        describeSolidBarrier: () =>
          'The southern curb of the Manorsville street leads directly onto the red brick sidewalk.',
      },
      West: {
        edge: 'West',
        describeSolidBarrier: (_y, dims) =>
          `You have reached the western transit corridor boundary of the ${dims.width.toLocaleString()}-foot 1900-block street.`,
      },
      East: {
        edge: 'East',
        describeSolidBarrier: (_y, dims) =>
          `You have reached the eastern transit corridor boundary of the ${dims.width.toLocaleString()}-foot 1900-block street.`,
      },
    },
  },
};

/**
 * Evaluates declarative Spatial Portal Graph transitions for an arena.
 * Returns null if the area is not managed by the exterior portal graph or no portal fired.
 */
export function evaluatePortalGraphTransition(
  area: string,
  nextX: number,
  nextY: number,
  level: 'Floor' | 'Sky' | 'Cellar',
  direction: Direction,
  doorwayStep: number,
  currentDims: { width: number; height: number }
): TransitionResult | null {
  const topology = RASTA_MANOR_EXTERIOR_TOPOLOGIES[area];
  if (!topology) return null;

  for (const portal of topology.portals) {
    if (!isMovingTowardEdge(direction, portal.edge)) continue;
    if (!isAtEdgeCoordinate(portal.edge, nextX, nextY, currentDims)) continue;

    const { coord, span } = getEdgeAxisInfo(portal.edge, nextX, nextY, currentDims);
    const interval = resolvePortalInterval(portal.aperture, span);
    if (coord < interval.min || coord > interval.max) continue;

    const targetMetrics = formulateAreaMetrics(portal.targetArea);
    const targetDims = { width: targetMetrics.width, height: targetMetrics.height };

    // Handle multi-step threshold choreography if configured
    if (portal.stepSequence && portal.stepSequence.stepsRequired > 0) {
      const seq = portal.stepSequence;
      const clampedX =
        portal.edge === 'West' ? 1 : portal.edge === 'East' ? currentDims.width - 1 : nextX;
      const clampedY =
        portal.edge === 'South' ? 1 : portal.edge === 'North' ? currentDims.height - 1 : nextY;

      if (seq.mode === 'count-down') {
        if (doorwayStep === 1) {
          // Final step completes the crossing
        } else {
          const nextStep = doorwayStep >= 2 ? doorwayStep - 1 : seq.stepsRequired;
          return {
            nextArea: area,
            nextX: clampedX,
            nextY: clampedY,
            nextLevel: level,
            nextDoorwayStep: nextStep,
            msg: '',
            isBlocked: false,
            shouldBark: true,
            barkMsg: seq.barkMsg || 'The Poodle Barks Elegantly',
            barkCount: 1,
            barkArea: seq.barkArea,
            isRampStep: false,
            isDescending: false,
          };
        }
      } else {
        // count-up mode
        if (doorwayStep < seq.stepsRequired) {
          return {
            nextArea: area,
            nextX: clampedX,
            nextY: clampedY,
            nextLevel: level,
            nextDoorwayStep: doorwayStep + 1,
            msg: '',
            isBlocked: false,
            shouldBark: true,
            barkMsg: seq.barkMsg || 'The Poodle Barks Elegantly',
            barkCount: 1,
            barkArea: seq.barkArea,
            isRampStep: false,
            isDescending: false,
          };
        }
      }
    }

    const outX = projectAxisCoordinate(portal.targetX, nextX, currentDims.width, targetDims.width);
    const outY = projectAxisCoordinate(portal.targetY, nextY, currentDims.height, targetDims.height);

    return {
      nextArea: portal.targetArea,
      nextX: outX,
      nextY: outY,
      nextLevel: portal.targetLevel || level,
      nextDoorwayStep: 0,
      msg: portal.transitionMessage(targetDims),
      isBlocked: false,
      shouldBark: false,
      barkMsg: '',
      barkCount: 1,
      isRampStep: false,
      isDescending: false,
    };
  }

  return null;
}

/**
 * Evaluates portal-synchronized boundary collision for an arena.
 * Open portal apertures are mathematically exempted; solid segments block with
 * exact nearest-aperture spatial guidance.
 */
export function evaluatePortalGraphCollision(
  area: string,
  nextX: number,
  nextY: number,
  currentDims: { width: number; height: number }
): { isBlocked: boolean; wallDesc: string } | null {
  const topology = RASTA_MANOR_EXTERIOR_TOPOLOGIES[area];
  if (!topology) return null;

  const edgesToCheck: CardinalEdge[] = [];
  if (nextY >= currentDims.height - EDGE_TOLERANCE_FEET) edgesToCheck.push('North');
  if (nextY <= EDGE_TOLERANCE_FEET) edgesToCheck.push('South');
  if (nextX >= currentDims.width - EDGE_TOLERANCE_FEET) edgesToCheck.push('East');
  if (nextX <= EDGE_TOLERANCE_FEET) edgesToCheck.push('West');

  for (const edge of edgesToCheck) {
    const { coord, span } = getEdgeAxisInfo(edge, nextX, nextY, currentDims);
    const edgePortals = topology.portals.filter((p) => p.edge === edge);

    let insideAperture = false;
    let nearestPortal: { label: string; center: number; distanceFeet: number } | null = null;

    for (const portal of edgePortals) {
      const interval = resolvePortalInterval(portal.aperture, span);
      if (coord >= interval.min && coord <= interval.max) {
        insideAperture = true;
        break;
      }
      const dist = Math.min(Math.abs(coord - interval.min), Math.abs(coord - interval.max));
      if (!nearestPortal || dist < nearestPortal.distanceFeet) {
        nearestPortal = {
          label: portal.landmarkLabel,
          center: interval.center,
          distanceFeet: dist,
        };
      }
    }

    if (!insideAperture) {
      return {
        isBlocked: true,
        wallDesc: topology.barriers[edge].describeSolidBarrier(coord, currentDims, nearestPortal),
      };
    }
  }

  return { isBlocked: false, wallDesc: '' };
}

/**
 * Computes exact scientific doorway telemetry for any exterior topology arena,
 * used by accessibility narration and directional wall description engines.
 */
export function getPortalSummaryForEdge(
  area: string,
  edge: CardinalEdge,
  currentCoord: number,
  dims: { width: number; height: number }
): {
  portals: Array<{ label: string; min: number; max: number; center: number; width: number; relativeHint: string }>;
  isFullEdgeOpen: boolean;
} {
  const topology = RASTA_MANOR_EXTERIOR_TOPOLOGIES[area];
  if (!topology) return { portals: [], isFullEdgeOpen: false };

  const span = edge === 'North' || edge === 'South' ? dims.width : dims.height;
  const edgePortals = topology.portals.filter((p) => p.edge === edge);
  const isFullEdgeOpen = edgePortals.some((p) => p.aperture.kind === 'full-edge');

  const portals = edgePortals.map((p) => {
    const interval = resolvePortalInterval(p.aperture, span);
    return {
      label: p.landmarkLabel,
      min: Math.round(interval.min),
      max: Math.round(interval.max),
      center: Math.round(interval.center),
      width: Math.round(interval.width),
      relativeHint: formatBearingHint(edge, currentCoord, interval.center),
    };
  });

  return { portals, isFullEdgeOpen };
}
