/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * SubpixelSamplingFilters.ts
 * Mathematical resampling impulse-response kernels (Lanczos-3, Mitchell-Netravali,
 * Catmull-Rom, Bilinear, Nearest) and mipmap LOD bias solvers for crisp sprite/canvas scaling.
 */

export type ResamplingKernelType =
  | 'nearest'
  | 'bilinear'
  | 'catmull-rom'
  | 'mitchell-netravali'
  | 'lanczos3';

export interface SubpixelSamplingProfile {
  kernel: ResamplingKernelType;
  supportRadius: number;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: 'low' | 'medium' | 'high';
  mipLodBias: number;
}

function sinc(x: number): number {
  if (Math.abs(x) < 1e-8) return 1.0;
  const px = Math.PI * x;
  return Math.sin(px) / px;
}

export function evaluateLanczosKernel(x: number, radius: number = 3): number {
  const ax = Math.abs(x);
  if (ax >= radius) return 0;
  return sinc(ax) * sinc(ax / radius);
}

export function evaluateCubicBCKernel(x: number, B: number = 1 / 3, C: number = 1 / 3): number {
  const ax = Math.abs(x);
  if (ax < 1) {
    return (
      ((12 - 9 * B - 6 * C) * ax * ax * ax +
        (-18 + 12 * B + 6 * C) * ax * ax +
        (6 - 2 * B)) /
      6
    );
  }
  if (ax < 2) {
    return (
      ((-B - 6 * C) * ax * ax * ax +
        (6 * B + 30 * C) * ax * ax +
        (-12 * B - 48 * C) * ax +
        (8 * B + 24 * C)) /
      6
    );
  }
  return 0;
}

export function evaluateResamplingWeight(
  kernel: ResamplingKernelType,
  offset: number
): number {
  const ax = Math.abs(offset);
  switch (kernel) {
    case 'nearest':
      return ax < 0.5 ? 1 : 0;
    case 'bilinear':
      return ax < 1 ? 1 - ax : 0;
    case 'catmull-rom':
      return evaluateCubicBCKernel(ax, 0, 0.5);
    case 'mitchell-netravali':
      return evaluateCubicBCKernel(ax, 1 / 3, 1 / 3);
    case 'lanczos3':
      return evaluateLanczosKernel(ax, 3);
  }
}

export function computeMipmapLodBias(sourceWidth: number, targetWidth: number): number {
  if (sourceWidth <= 0 || targetWidth <= 0) return 0;
  return Number(Math.log2(sourceWidth / targetWidth).toFixed(4));
}

export function buildSubpixelSamplingProfile(
  kernel: ResamplingKernelType,
  sourceWidth: number,
  targetWidth: number
): SubpixelSamplingProfile {
  const supportMap: Record<ResamplingKernelType, number> = {
    nearest: 0.5,
    bilinear: 1.0,
    'catmull-rom': 2.0,
    'mitchell-netravali': 2.0,
    lanczos3: 3.0,
  };

  return {
    kernel,
    supportRadius: supportMap[kernel],
    imageSmoothingEnabled: kernel !== 'nearest',
    imageSmoothingQuality:
      kernel === 'nearest' || kernel === 'bilinear'
        ? 'low'
        : kernel === 'catmull-rom'
          ? 'medium'
          : 'high',
    mipLodBias: computeMipmapLodBias(sourceWidth, targetWidth),
  };
}
