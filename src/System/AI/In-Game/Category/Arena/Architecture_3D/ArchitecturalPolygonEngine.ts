/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/Arena/Architecture_3D/ArchitecturalPolygonEngine.ts
 *
 * Scientific Architectural Polygon Mesh & Facet Shading Engine.
 * Uses Shoelace area calculation, polygon centroids, barycentric interpolation,
 * and Jordan-curve containment from Category/Visuals/Animations/Polygons/General
 * to synthesize depth-ordered architectural polygons for every manor room.
 */

import {
  calculatePolygonArea,
  calculatePolygonCentroid,
  calculateBarycentricWeights,
  isPointInsidePolygon,
} from '@/src/System/AI/In-Game/Category/Visuals/Animations/Polygons/General/index.tsx';
import type { Point2D, BarycentricWeights } from '@/src/System/Registry/AI/Visuals/Animations/Polygons/General/index.tsx';
import { Manor3DSpec } from './PerspectiveEngine';

export interface ArchitecturalPolygonFacet {
  readonly id: string;
  readonly role: 'floor' | 'ceiling' | 'wall_left' | 'wall_right' | 'wall_far' | 'feature' | 'skylight';
  readonly vertices: ReadonlyArray<Point2D>; // Normalized [0..1] viewport coordinates
  readonly fillColor: string;
  readonly strokeColor: string;
  readonly baseAlpha: number;
  readonly signedArea: number;
  readonly centroid: Point2D;
}

export interface ScientificManorPolygonModule {
  readonly name: string;
  readonly spec: Manor3DSpec;
  readonly outlines: ReadonlyArray<ArchitecturalPolygonFacet>;
  readonly totalNormalizedSurfaceArea: number;
  buildMeshForViewport: (width: number, height: number) => Array<{
    facet: ArchitecturalPolygonFacet;
    screenVertices: Point2D[];
    screenArea: number;
    screenCentroid: Point2D;
  }>;
  hitTestFacet: (normX: number, normY: number) => ArchitecturalPolygonFacet | null;
  sampleTriangleWeights: (p: Point2D, a: Point2D, b: Point2D, c: Point2D) => BarycentricWeights;
  renderOverlay: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    options?: { wireframeAlpha?: number; facetAlpha?: number; isNight?: boolean }
  ) => void;
}

function createFacet(
  id: string,
  role: ArchitecturalPolygonFacet['role'],
  vertices: Point2D[],
  fillColor: string,
  strokeColor: string,
  baseAlpha: number
): ArchitecturalPolygonFacet {
  return {
    id,
    role,
    vertices,
    fillColor,
    strokeColor,
    baseAlpha,
    signedArea: Math.abs(calculatePolygonArea(vertices)),
    centroid: calculatePolygonCentroid(vertices),
  };
}

/**
 * Generates mathematically valid, normalized architectural frustum polygons
 * tailored to a room's Manor3DSpec (floor, ceiling, side walls, back wall,
 * skylight facets, and feature quads).
 */
export function generateManorPolygonMesh(spec: Manor3DSpec): ArchitecturalPolygonFacet[] {
  const insetX = spec.isOutdoor ? 0.14 : 0.22;
  const horizonY = spec.isOutdoor ? 0.46 : 0.44;
  const topInsetY = spec.isOutdoor ? 0.10 : 0.18;
  const bottomInsetY = 0.68;

  const facets: ArchitecturalPolygonFacet[] = [
    // Floor perspective trapezoid
    createFacet(
      `${spec.id}_floor_quad`,
      'floor',
      [
        { x: 0, y: 1 },
        { x: 1, y: 1 },
        { x: 1 - insetX, y: bottomInsetY },
        { x: insetX, y: bottomInsetY },
      ],
      spec.floorPrimaryColor,
      spec.trimColor,
      0.14
    ),
    // Far perspective plane
    createFacet(
      `${spec.id}_far_wall`,
      'wall_far',
      [
        { x: insetX, y: topInsetY },
        { x: 1 - insetX, y: topInsetY },
        { x: 1 - insetX, y: bottomInsetY },
        { x: insetX, y: bottomInsetY },
      ],
      spec.wallColorDay,
      spec.trimColor,
      0.10
    ),
    // Left perspective wall quad
    createFacet(
      `${spec.id}_left_wall`,
      'wall_left',
      [
        { x: 0, y: 0 },
        { x: insetX, y: topInsetY },
        { x: insetX, y: bottomInsetY },
        { x: 0, y: 1 },
      ],
      spec.wallColorDay,
      spec.trimColor,
      0.12
    ),
    // Right perspective wall quad
    createFacet(
      `${spec.id}_right_wall`,
      'wall_right',
      [
        { x: 1 - insetX, y: topInsetY },
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 1 - insetX, y: bottomInsetY },
      ],
      spec.wallColorDay,
      spec.trimColor,
      0.12
    ),
    // Ceiling / canopy trapezoid
    createFacet(
      `${spec.id}_ceiling_quad`,
      'ceiling',
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1 - insetX, y: topInsetY },
        { x: insetX, y: topInsetY },
      ],
      spec.lighting.ceilingColorDay,
      spec.trimColor,
      0.10
    ),
  ];

  // Skylight polygon ribs if room has skylights
  const skylightBands = Math.min(4, Math.ceil(spec.lighting.skylightCount / 10));
  for (let i = 0; i < skylightBands; i++) {
    const t0 = 0.08 + i * 0.2;
    const t1 = t0 + 0.12;
    facets.push(
      createFacet(
        `${spec.id}_skylight_${i}`,
        'skylight',
        [
          { x: 0.25 + t0 * 0.15, y: t0 * topInsetY },
          { x: 0.75 - t0 * 0.15, y: t0 * topInsetY },
          { x: 0.75 - t1 * 0.15, y: t1 * topInsetY },
          { x: 0.25 + t1 * 0.15, y: t1 * topInsetY },
        ],
        '#d6f1ff',
        '#ffffff',
        0.16
      )
    );
  }

  // Primary focal architectural feature polygon (doorway / archway / balcony)
  if (spec.features.length > 0) {
    const primary = spec.features[0];
    facets.push(
      createFacet(
        `${spec.id}_focal_feature`,
        'feature',
        [
          { x: 0.42, y: horizonY - 0.16 },
          { x: 0.58, y: horizonY - 0.16 },
          { x: 0.58, y: bottomInsetY },
          { x: 0.42, y: bottomInsetY },
        ],
        primary.primaryColor,
        primary.accentColor || spec.trimColor,
        0.14
      )
    );
  }

  return facets;
}

/**
 * Renders crisp architectural polygon facet shading and geometric edge highlights
 * onto the active canvas context (used by 3D, 3DPlus, Super3D, and Hybrid modes).
 */
export function renderManorPolygonOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  outlines: ReadonlyArray<ArchitecturalPolygonFacet>,
  options?: { wireframeAlpha?: number; facetAlpha?: number; isNight?: boolean }
): void {
  const wireframeAlpha = options?.wireframeAlpha ?? 0.22;
  const facetAlpha = options?.facetAlpha ?? 0.08;
  const isNight = options?.isNight ?? false;

  ctx.save();
  for (const facet of outlines) {
    if (facet.vertices.length < 3) continue;
    ctx.beginPath();
    facet.vertices.forEach((v, idx) => {
      const sx = v.x * width;
      const sy = v.y * height;
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();

    if (facetAlpha > 0) {
      ctx.globalAlpha = Math.min(0.35, facet.baseAlpha * (facetAlpha / 0.12));
      ctx.fillStyle = isNight ? '#1e293b' : facet.fillColor;
      ctx.fill();
    }

    if (wireframeAlpha > 0) {
      ctx.globalAlpha = wireframeAlpha;
      ctx.strokeStyle = isNight ? 'rgba(190, 225, 255, 0.7)' : facet.strokeColor;
      ctx.lineWidth = facet.role === 'feature' ? 1.5 : 1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function createScientificManorPolygonModule(spec: Manor3DSpec): ScientificManorPolygonModule {
  const outlines = generateManorPolygonMesh(spec);
  const totalNormalizedSurfaceArea = outlines.reduce((sum, f) => sum + f.signedArea, 0);

  return {
    name: `${spec.name} Polygons`,
    spec,
    outlines,
    totalNormalizedSurfaceArea,
    buildMeshForViewport: (width, height) =>
      outlines.map((facet) => {
        const screenVertices = facet.vertices.map((v) => ({ x: v.x * width, y: v.y * height }));
        return {
          facet,
          screenVertices,
          screenArea: Math.abs(calculatePolygonArea(screenVertices)),
          screenCentroid: calculatePolygonCentroid(screenVertices),
        };
      }),
    hitTestFacet: (normX, normY) => {
      for (let i = outlines.length - 1; i >= 0; i--) {
        if (isPointInsidePolygon({ x: normX, y: normY }, outlines[i].vertices)) {
          return outlines[i];
        }
      }
      return null;
    },
    sampleTriangleWeights: (p, a, b, c) => calculateBarycentricWeights(p, a, b, c),
    renderOverlay: (ctx, width, height, options) => {
      renderManorPolygonOverlay(ctx, width, height, outlines, options);
    },
  };
}
