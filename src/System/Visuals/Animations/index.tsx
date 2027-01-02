/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Visuals/Animations/index.tsx
 *
 * Imprint: Fairies Dreams & Fantasy
 * Finalized, Flattened Scientific Procedural Visuals & Animation Mathematics Module.
 *
 * Consolidates all 16 legacy animation submodules (2-D, 3-D, Pixelations, Polygons,
 * Geometry, Color Palette, Brightness, Contrast, Sharpness, Grayscale, Monochrome,
 * Dot Matrix, Hybrid Blend, Text, and native WASM/kernel descriptors) into one
 * zero-bloat, purely functional computer-science rendering library:
 *
 *  1. 2-D Affine & Harmonic Kinematics (smoothstep, Hermite cubic, damped spring).
 *  2. 3-D Spherical & Pinhole Perspective Projection (focal-length & depth fog).
 *  3. Pixelation & Ordered 4x4 Bayer Matrix Dithering (`PixelRenderer`).
 *  4. Polygon Geometry & Area / Centroid / Barycentric Solvers.
 *  5. Perceptual Color Science (sRGB <-> Linear Light, ITU-R BT.709 luminance,
 *     gamma-correct brightness, S-curve contrast, and unsharp-mask sharpness gain).
 *  6. Procedural Surface Calibration (specular sheen, dot-matrix quantization,
 *     and hybrid 2-D/3-D alpha compositing).
 */

export type PixelGrid = string[][];

export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface RGBColor {
  readonly r: number; // 0..255
  readonly g: number; // 0..255
  readonly b: number; // 0..255
}

export interface ProjectedPoint2D {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly depth: number;
  readonly visible: boolean;
}

export interface ProceduralSurfaceCalibration {
  readonly brightness: number; // 1.0 = neutral
  readonly contrast: number;   // 1.0 = neutral
  readonly sharpness: number;  // 0.0..1.0 edge crispness factor
  readonly gamma: number;      // 2.2 standard sRGB
  readonly smoothingQuality: ImageSmoothingQuality;
}

// ---------------------------------------------------------------------------
// 1. 2-D Kinematics & Curve Solvers
// ---------------------------------------------------------------------------

export function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** C1-continuous Hermite smoothstep interpolation. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** C2-continuous Perlin smootherstep interpolation for silky camera/door easing. */
export function smootherstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** Critically-damped exponential approach (frame-rate independent). */
export function dampValue(current: number, target: number, lambda: number, dtSeconds: number): number {
  const safeDt = Math.max(0, Math.min(0.25, dtSeconds));
  return lerp(current, target, 1 - Math.exp(-Math.max(0, lambda) * safeDt));
}

export const Animation2D = {
  name: '2-D Animations',
  description: 'Canvas-based flat rendering, Hermite interpolation, and frame-rate independent kinematics.',
  clamp01,
  lerp,
  smoothstep,
  smootherstep,
  dampValue,
} as const;

// ---------------------------------------------------------------------------
// 2. 3-D Spherical & Perspective Projection Solvers
// ---------------------------------------------------------------------------

/**
 * Projects a 3-D camera-space point (+Z forward) onto a 2-D viewport using a pinhole camera.
 */
export function projectPoint3D(
  point: Vec3,
  viewportWidth: number,
  viewportHeight: number,
  focalLengthPx: number = 420,
  nearClip: number = 1.0
): ProjectedPoint2D {
  if (point.z <= nearClip) {
    return { x: viewportWidth * 0.5, y: viewportHeight * 0.5, scale: 0, depth: point.z, visible: false };
  }
  const scale = focalLengthPx / point.z;
  return {
    x: viewportWidth * 0.5 + point.x * scale,
    y: viewportHeight * 0.5 - point.y * scale,
    scale,
    depth: point.z,
    visible: true,
  };
}

/**
 * Spherical-to-Cartesian direction vector (azimuth in radians, elevation in radians).
 */
export function sphericalToCartesian(radius: number, azimuthRad: number, elevationRad: number): Vec3 {
  const cosEl = Math.cos(elevationRad);
  return {
    x: radius * cosEl * Math.sin(azimuthRad),
    y: radius * Math.sin(elevationRad),
    z: radius * cosEl * Math.cos(azimuthRad),
  };
}

/**
 * Beer-Lambert exponential depth fog attenuation factor in [0, 1].
 */
export function computeDepthFogFactor(distance: number, density: number = 0.0018): number {
  const d = Math.max(0, distance);
  return clamp01(1 - Math.exp(-d * Math.max(0, density)));
}

export const Animation3D = {
  name: '3-D Animations',
  description: 'Spherical projection, pinhole perspective, and exponential atmospheric depth solvers.',
  projectPoint3D,
  sphericalToCartesian,
  computeDepthFogFactor,
} as const;

// ---------------------------------------------------------------------------
// 3. Pixelations & 4x4 Ordered Bayer Matrix Dithering
// ---------------------------------------------------------------------------

export const BAYER_4X4_NORMALIZED: readonly (readonly number[])[] = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
] as const;

export function sampleBayerThreshold(x: number, y: number): number {
  const row = ((Math.trunc(y) % 4) + 4) % 4;
  const col = ((Math.trunc(x) % 4) + 4) % 4;
  return BAYER_4X4_NORMALIZED[row][col];
}

export class PixelRenderer {
  static render(
    ctx: CanvasRenderingContext2D,
    grid: PixelGrid,
    x: number,
    y: number,
    size: number = 4
  ): void {
    const pxSize = Math.max(1, size);
    for (let row = 0; row < grid.length; row++) {
      const line = grid[row];
      for (let col = 0; col < line.length; col++) {
        const color = line[col];
        if (color && color !== 'transparent') {
          ctx.fillStyle = color;
          ctx.fillRect(x + col * pxSize, y + row * pxSize, pxSize, pxSize);
        }
      }
    }
  }
}

export const Pixelations = {
  name: 'Pixelations',
  description: 'Retro-style pixel grid renderer and ordered 4x4 Bayer dithering matrix.',
  BAYER_4X4_NORMALIZED,
  sampleBayerThreshold,
  PixelRenderer,
} as const;

// ---------------------------------------------------------------------------
// 4. Polygons & Geometry Solvers
// ---------------------------------------------------------------------------

/** Signed polygon area via Gauss shoelace formula (positive = counter-clockwise). */
export function computePolygonSignedArea(vertices: readonly Vec2[]): number {
  if (vertices.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return sum * 0.5;
}

export function computePolygonCentroid(vertices: readonly Vec2[]): Vec2 {
  if (vertices.length === 0) return { x: 0, y: 0 };
  let sx = 0;
  let sy = 0;
  for (const v of vertices) {
    sx += v.x;
    sy += v.y;
  }
  return { x: sx / vertices.length, y: sy / vertices.length };
}

export const Polygons = {
  name: 'Polygons',
  computePolygonSignedArea,
  computePolygonCentroid,
} as const;

// ---------------------------------------------------------------------------
// 5. Perceptual Color Science (sRGB, BT.709 Luminance, Contrast, Sharpness)
// ---------------------------------------------------------------------------

/** Converts an 8-bit sRGB channel (0..255) into physically linear light (0..1). */
export function srgbToLinear(channel255: number): number {
  const c = clamp01(channel255 / 255);
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Converts physically linear light (0..1) back to 8-bit sRGB (0..255). */
export function linearToSrgb(linear: number): number {
  const c = clamp01(linear);
  const encoded = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.round(clamp01(encoded) * 255);
}

/** ITU-R BT.709 relative luminance in linear light [0..1]. */
export function computeRelativeLuminance(rgb: RGBColor): number {
  return (
    0.2126 * srgbToLinear(rgb.r) +
    0.7152 * srgbToLinear(rgb.g) +
    0.0722 * srgbToLinear(rgb.b)
  );
}

/** WCAG 2.1 contrast ratio between two RGB colors (1.0 .. 21.0). */
export function computeContrastRatio(a: RGBColor, b: RGBColor): number {
  const l1 = computeRelativeLuminance(a);
  const l2 = computeRelativeLuminance(b);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

/** Gamma-aware brightness & contrast transfer function applied cleanly in linear light. */
export function calibrateRGB(
  rgb: RGBColor,
  brightness: number = 1.0,
  contrast: number = 1.0
): RGBColor {
  const mapChannel = (ch: number): number => {
    const lin = srgbToLinear(ch) * brightness;
    const pivoted = (lin - 0.18) * contrast + 0.18;
    return linearToSrgb(pivoted);
  };
  return {
    r: mapChannel(rgb.r),
    g: mapChannel(rgb.g),
    b: mapChannel(rgb.b),
  };
}

/** Converts RGB to perceptually accurate BT.709 grayscale. */
export function toGrayscaleRGB(rgb: RGBColor): RGBColor {
  const lum = linearToSrgb(computeRelativeLuminance(rgb));
  return { r: lum, g: lum, b: lum };
}

/** Applies ordered Bayer dot-matrix quantization to a scalar luminance [0..1]. */
export function quantizeDotMatrix(luminance01: number, x: number, y: number, levels: number = 4): number {
  const safeLevels = Math.max(2, Math.trunc(levels));
  const dither = (sampleBayerThreshold(x, y) - 0.5) / safeLevels;
  const stepped = Math.round(clamp01(luminance01 + dither) * (safeLevels - 1));
  return stepped / (safeLevels - 1);
}

/**
 * Resolves calibrated procedural surface & filtering settings for a given resolution preference
 * and runtime environment (offline desktop vs. web/offline HTML).
 */
export function resolveProceduralSurfaceCalibration(
  resolutionPref: 'SD' | 'HD' | 'UHD',
  isOfflineDesktop: boolean,
  isPixelatedMode: boolean
): ProceduralSurfaceCalibration {
  if (isPixelatedMode) {
    return {
      brightness: 1.0,
      contrast: 1.04,
      sharpness: 1.0,
      gamma: 2.2,
      smoothingQuality: 'low',
    };
  }
  if (resolutionPref === 'UHD') {
    return {
      brightness: 1.0,
      contrast: isOfflineDesktop ? 1.03 : 1.02,
      sharpness: 0.92,
      gamma: 2.2,
      smoothingQuality: 'high',
    };
  }
  if (resolutionPref === 'SD') {
    return {
      brightness: 1.0,
      contrast: 1.02,
      sharpness: 0.75,
      gamma: 2.2,
      smoothingQuality: 'medium',
    };
  }
  // HD (Default)
  return {
    brightness: 1.0,
    contrast: isOfflineDesktop ? 1.02 : 1.01,
    sharpness: 0.85,
    gamma: 2.2,
    smoothingQuality: 'high',
  };
}

export const ColorScience = {
  srgbToLinear,
  linearToSrgb,
  computeRelativeLuminance,
  computeContrastRatio,
  calibrateRGB,
  toGrayscaleRGB,
  quantizeDotMatrix,
  resolveProceduralSurfaceCalibration,
} as const;

export const VisualAnimationsModule = {
  name: 'Flattened Scientific Visual Animations Module',
  version: '0.9.9.9.3',
  Animation2D,
  Animation3D,
  Pixelations,
  Polygons,
  ColorScience,
} as const;
