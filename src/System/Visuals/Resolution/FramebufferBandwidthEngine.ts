/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * FramebufferBandwidthEngine.ts
 * Calculates RGBA8 / RGBA16F / RGBA32F framebuffer allocations, depth-stencil footprints,
 * 64KB tile memory blocks, and sustained memory bandwidth in GB/s for each resolution tier.
 */

import { VisualsResolutionAssemblyCInstance } from './Assembly/C/General';
import type { ResolutionTierId } from './ResolutionTierRegistry';
import { getResolutionScientificSpec } from './ResolutionTierRegistry';

export type ColorBufferFormat = 'RGBA8' | 'RGBA16F' | 'RGBA32F';

export interface FramebufferBudgetReport {
  tierId: ResolutionTierId;
  colorFormat: ColorBufferFormat;
  bytesPerPixel: number;
  bufferCount: number;
  includeDepthStencil: boolean;
  colorBytes: number;
  depthStencilBytes: number;
  totalBytes: number;
  totalMegabytes: number;
  bandwidthAt60HzGBps: number;
  bandwidthAt120HzGBps: number;
  tileBlocks64KB: number;
}

const BYTES_PER_PIXEL_BY_FORMAT: Record<ColorBufferFormat, number> = {
  RGBA8: 4,
  RGBA16F: 8,
  RGBA32F: 16,
};

const DEPTH_STENCIL_D24S8_BYTES = 4;
const TILE_BLOCK_64KB_BYTES = 65536;
const BYTES_PER_MB = 1024 * 1024;
const BYTES_PER_GB = 1024 * 1024 * 1024;

export function calculateFramebufferBudget(
  tierId: ResolutionTierId,
  colorFormat: ColorBufferFormat = 'RGBA8',
  bufferCount: number = 3,
  includeDepthStencil: boolean = true
): FramebufferBudgetReport {
  const spec = getResolutionScientificSpec(tierId);
  const bytesPerPixel = BYTES_PER_PIXEL_BY_FORMAT[colorFormat];
  const singleColorBytes = VisualsResolutionAssemblyCInstance.computeFramebufferByteSize(
    spec.profile.width,
    spec.profile.height,
    bytesPerPixel
  );
  const colorBytes = singleColorBytes * Math.max(1, bufferCount);
  const singleDepthBytes = includeDepthStencil
    ? VisualsResolutionAssemblyCInstance.computeFramebufferByteSize(
        spec.profile.width,
        spec.profile.height,
        DEPTH_STENCIL_D24S8_BYTES
      )
    : 0;
  const depthStencilBytes = singleDepthBytes;
  const totalBytes = colorBytes + depthStencilBytes;

  // Read + Write per presented frame across single active color + depth surfaces
  const perFrameTransferBytes = (singleColorBytes + singleDepthBytes) * 2;
  const bandwidthAt60HzGBps = Number(((perFrameTransferBytes * 60) / BYTES_PER_GB).toFixed(4));
  const bandwidthAt120HzGBps = Number(((perFrameTransferBytes * 120) / BYTES_PER_GB).toFixed(4));

  return {
    tierId,
    colorFormat,
    bytesPerPixel,
    bufferCount,
    includeDepthStencil,
    colorBytes,
    depthStencilBytes,
    totalBytes,
    totalMegabytes: Number((totalBytes / BYTES_PER_MB).toFixed(3)),
    bandwidthAt60HzGBps,
    bandwidthAt120HzGBps,
    tileBlocks64KB: Math.ceil(totalBytes / TILE_BLOCK_64KB_BYTES),
  };
}

export function selectHighestSafeTierForVRAM(
  vramBudgetMB: number,
  orderedTiers: readonly ResolutionTierId[],
  colorFormat: ColorBufferFormat = 'RGBA8'
): ResolutionTierId {
  let selected: ResolutionTierId = orderedTiers[0] ?? 'HD';
  for (const tierId of orderedTiers) {
    const budget = calculateFramebufferBudget(tierId, colorFormat, 3, true);
    if (budget.totalMegabytes <= vramBudgetMB) {
      selected = tierId;
    } else {
      break;
    }
  }
  return selected;
}
