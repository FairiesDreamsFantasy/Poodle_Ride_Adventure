/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Paradigms/ProceduralMathEngine.ts
 *
 * Rust/C++ inspired high-performance typed array procedural math,
 * polygon triangulation, ray-marching, and pixelation grid generation.
 */

import { ProceduralRenderStyle } from './Types';
import { TemplateRenderStyle } from '../Arena/Template/Types';
import { VoronoiAndNoiseEngine } from '../Computer_Science/VoronoiAndNoiseEngine';

export interface Projected2DPoint {
  x: number;
  y: number;
  scale: number;
  visible: boolean;
}

export class ProceduralMathEngine {
  /** Deterministic linear congruence generator seeded for procedural math */
  public static seededRandom(seed: number): () => number {
    let state = (seed * 1103515245 + 12345) | 0;
    return () => {
      state = (Math.imul(state, 1103515245) + 12345) | 0;
      return (state >>> 0) / 4294967296;
    };
  }

  /** Generates procedural polygon vertex coordinates for 3D/Simulated3D architectural rendering */
  public static generateProceduralPolygons(
    seed: number,
    width: number,
    height: number,
    count: number = 8
  ): { x: number; y: number; z: number }[][] {
    const rng = this.seededRandom(seed);
    const polygons: { x: number; y: number; z: number }[][] = [];

    for (let i = 0; i < count; i++) {
      const cx = rng() * width;
      const cy = rng() * height;
      const radius = 40 + rng() * 120;
      const sides = 3 + Math.floor(rng() * 4); // Triangle to Hexagon
      const poly: { x: number; y: number; z: number }[] = [];

      for (let s = 0; s < sides; s++) {
        const angle = (s / sides) * Math.PI * 2;
        poly.push({
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          z: 20 + rng() * 80,
        });
      }
      polygons.push(poly);
    }
    return polygons;
  }

  /** Packs triangle-fan vertices [x, y, z] into a contiguous Float32Array for high-throughput rendering */
  public static generatePackedTriangleFanBuffer(
    seed: number,
    width: number,
    height: number,
    polygonCount: number = 8
  ): { vertices: Float32Array; vertexCounts: Uint8Array } {
    const polys = this.generateProceduralPolygons(seed, width, height, polygonCount);
    let totalVertices = 0;
    const vertexCounts = new Uint8Array(polys.length);
    for (let i = 0; i < polys.length; i++) {
      vertexCounts[i] = polys[i].length;
      totalVertices += polys[i].length;
    }

    const vertices = new Float32Array(totalVertices * 3);
    let cursor = 0;
    for (let i = 0; i < polys.length; i++) {
      for (const v of polys[i]) {
        vertices[cursor++] = v.x;
        vertices[cursor++] = v.y;
        vertices[cursor++] = v.z;
      }
    }
    return { vertices, vertexCounts };
  }

  /** Perspective 3D -> 2D projection for Simulated_3-D / 3-D procedural structures */
  public static project3DPointTo2D(
    wx: number,
    wy: number,
    wz: number,
    cameraX: number,
    cameraY: number,
    viewportW: number,
    viewportH: number,
    focalLength: number = 320
  ): Projected2DPoint {
    const relX = wx - cameraX;
    const relDepth = Math.max(12, wy - cameraY + 140);
    const scale = focalLength / relDepth;
    return {
      x: viewportW * 0.5 + relX * scale,
      y: viewportH * 0.55 - wz * scale,
      scale,
      visible: relDepth > 12 && scale > 0.02,
    };
  }

  /** Generates a quantized procedural terrain/pixelation grid encoded in Uint8Array */
  public static generateQuantizedBiomeGrid(
    seed: number,
    cols: number,
    rows: number,
    widthFeet: number,
    lengthFeet: number
  ): Uint8Array {
    const safeCols = Math.max(4, Math.min(64, Math.floor(cols)));
    const safeRows = Math.max(4, Math.min(64, Math.floor(rows)));
    const { packedSitesFloat32 } = VoronoiAndNoiseEngine.generateVoronoiZones(seed, widthFeet, lengthFeet, 6);
    const perm = VoronoiAndNoiseEngine.buildPermutationTable(seed + 17);
    const grid = new Uint8Array(safeCols * safeRows);

    for (let r = 0; r < safeRows; r++) {
      for (let c = 0; c < safeCols; c++) {
        const fx = ((c + 0.5) / safeCols) * widthFeet;
        const fy = ((r + 0.5) / safeRows) * lengthFeet;
        const voronoiIdx = VoronoiAndNoiseEngine.findNearestSiteIndex(fx, fy, packedSitesFloat32);
        const fbm = VoronoiAndNoiseEngine.fbm2D(fx * 0.005, fy * 0.005, perm, 2);
        grid[r * safeCols + c] = ((voronoiIdx & 0x07) << 2) | (Math.floor(fbm * 3.99) & 0x03);
      }
    }
    return grid;
  }

  /** Resolves procedural render style based on seed and thematic keywords */
  public static resolveProceduralRenderStyle(seed: number, theme: string): ProceduralRenderStyle {
    const rng = this.seededRandom(seed);
    const lower = (theme || '').toLowerCase();
    if (lower.includes('pixel') || lower.includes('retro')) return 'Pixelation';
    if (lower.includes('polygon') || lower.includes('geometry')) return 'Polygons';
    if (lower.includes('simulated') || lower.includes('depth')) return 'Simulated3D';
    if (lower.includes('hybrid') || lower.includes('blend')) return 'Hybrid';

    const styles: ProceduralRenderStyle[] = ['Simulated3D', '2D', '3D', 'Polygons', 'Pixelation', 'Hybrid'];
    return styles[Math.floor(rng() * styles.length)];
  }

  /** Maps procedural render styles strictly onto canonical TemplateRenderStyle union values */
  public static mapProceduralToTemplateRenderStyle(style: ProceduralRenderStyle): TemplateRenderStyle {
    switch (style) {
      case 'Simulated3D':
        return 'Simulated_3-D';
      case '2D':
        return '2-D';
      case '3D':
        return '3-D';
      case 'Polygons':
        return '3-D';
      case 'Pixelation':
        return 'Pixelated';
      case 'Hybrid':
      default:
        return 'Hybrid';
    }
  }
}
