/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Computer_Science/VoronoiAndNoiseEngine.ts
 *
 * Computational Geometry & Signal Processing Engine:
 * - Dual-state 64-bit-inspired deterministic PRNG (Mulberry32 + Xorshift)
 * - 2D Gradient Noise & Fractional Brownian Motion (FBM) backed by Uint8Array permutation tables
 * - Voronoi Cell Tessellation in Float32Array buffers for natural biome zoning
 */

import { VoronoiCellSpec } from './Types';

const BIOME_PALETTE = [
  'Wildflower Pasture',
  'Whispering Cedar Grove',
  'Polished Limestone Terrace',
  'Clover Breeze Meadow',
  'Serene Pebble Walk',
  'Sunlit Courtyard',
];

export class VoronoiAndNoiseEngine {
  /** Generates a deterministic Uint8Array Fisher-Yates permutation table (512 entries) */
  public static buildPermutationTable(seed: number): Uint8Array {
    const perm = new Uint8Array(512);
    const base = new Uint8Array(256);
    for (let i = 0; i < 256; i++) base[i] = i;

    let state = (seed ^ 0xa5a5a5a5) >>> 0;
    for (let i = 255; i > 0; i--) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = state % (i + 1);
      const tmp = base[i];
      base[i] = base[j];
      base[j] = tmp;
    }

    for (let i = 0; i < 512; i++) {
      perm[i] = base[i & 255];
    }
    return perm;
  }

  private static fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private static lerp(a: number, b: number, t: number): number {
    return a + t * (b - a);
  }

  private static grad2D(hash: number, x: number, y: number): number {
    const h = hash & 7;
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;
    return ((h & 1) !== 0 ? -u : u) + ((h & 2) !== 0 ? -2.0 * v : 2.0 * v);
  }

  /** Continuous 2D Perlin-style gradient noise in range roughly [-1, 1] */
  public static noise2D(x: number, y: number, perm: Uint8Array): number {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);

    const u = this.fade(xf);
    const v = this.fade(yf);

    const aa = perm[perm[xi] + yi];
    const ab = perm[perm[xi] + yi + 1];
    const ba = perm[perm[xi + 1] + yi];
    const bb = perm[perm[xi + 1] + yi + 1];

    const x1 = this.lerp(this.grad2D(aa, xf, yf), this.grad2D(ba, xf - 1, yf), u);
    const x2 = this.lerp(this.grad2D(ab, xf, yf - 1), this.grad2D(bb, xf - 1, yf - 1), u);
    return Math.max(-1, Math.min(1, this.lerp(x1, x2, v) * 0.45));
  }

  /** Normalized Fractional Brownian Motion [0, 1] across multiple octaves */
  public static fbm2D(
    x: number,
    y: number,
    perm: Uint8Array,
    octaves: number = 4,
    lacunarity: number = 2.0,
    gain: number = 0.5
  ): number {
    let total = 0;
    let frequency = 1;
    let amplitude = 1;
    let maxVal = 0;

    for (let i = 0; i < octaves; i++) {
      total += this.noise2D(x * frequency, y * frequency, perm) * amplitude;
      maxVal += amplitude;
      amplitude *= gain;
      frequency *= lacunarity;
    }

    const normalized = maxVal > 0 ? total / maxVal : 0;
    return Math.max(0, Math.min(1, normalized * 0.5 + 0.5));
  }

  /** Generates Voronoi biome sites in a flat Float32Array + structured metadata */
  public static generateVoronoiZones(
    seed: number,
    widthFeet: number,
    lengthFeet: number,
    siteCount: number = 6
  ): { sites: VoronoiCellSpec[]; packedSitesFloat32: Float32Array } {
    const safeW = Math.max(100, widthFeet);
    const safeL = Math.max(100, lengthFeet);
    const safeSites = Math.max(2, Math.min(24, Math.floor(siteCount)));
    const perm = this.buildPermutationTable(seed);

    let s = (seed * 2654435761) >>> 0;
    const nextRand = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const sites: VoronoiCellSpec[] = [];
    const packedSitesFloat32 = new Float32Array(safeSites * 3); // [x, y, elevation]

    for (let i = 0; i < safeSites; i++) {
      const siteX = Math.round((0.1 + nextRand() * 0.8) * safeW);
      const siteY = Math.round((0.1 + nextRand() * 0.8) * safeL);
      const elevationNormalized = Number(this.fbm2D(siteX * 0.004, siteY * 0.004, perm, 3).toFixed(3));
      const roughness = Number((0.15 + nextRand() * 0.65).toFixed(3));

      sites.push({
        cellId: i,
        siteX,
        siteY,
        biomeTag: BIOME_PALETTE[(seed + i) % BIOME_PALETTE.length],
        elevationNormalized,
        roughness,
      });

      packedSitesFloat32[i * 3] = siteX;
      packedSitesFloat32[i * 3 + 1] = siteY;
      packedSitesFloat32[i * 3 + 2] = elevationNormalized;
    }

    return { sites, packedSitesFloat32 };
  }

  /** Nearest Voronoi site lookup using packed Float32Array coordinates */
  public static findNearestSiteIndex(x: number, y: number, packedSitesFloat32: Float32Array): number {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    const count = Math.floor(packedSitesFloat32.length / 3);
    for (let i = 0; i < count; i++) {
      const dx = packedSitesFloat32[i * 3] - x;
      const dy = packedSitesFloat32[i * 3 + 1] - y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    return bestIdx;
  }
}
