/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export interface HardwareProfile {
  isLegacy: boolean;
  isMobile: boolean;
  isiPad: boolean;
  isAndroid: boolean;
  targetFPS: number;
  targetFrameBudgetMs: number;
  useGPU: boolean;
  ramLimitMB: number;
  isBabylonFree: boolean;
  maxDPR: number;
  canvasMemoryOptimized: boolean;
}

export function detectHardwareProfile(): HardwareProfile {
  const nav = typeof navigator !== 'undefined' ? navigator : ({} as Navigator);
  const ua = nav.userAgent || '';
  const ram = (nav as any).deviceMemory || 4;
  const isiPad =
    /iPad|iPhone|iPod/i.test(ua) ||
    ((nav.platform === 'MacIntel' || /Macintosh/i.test(ua)) && (nav.maxTouchPoints || 0) > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isiPad || isAndroid || /Mobi/i.test(ua);
  const isLegacy = ram <= 4 || isMobile;
  // iPadOS WebKit strictly enforces IOSurface + Jetsam limits across Safari, CriOS, and FxiOS;
  // capping DPR at 1.0 reduces canvas backing-store VRAM by 36%+ with zero gameplay/HUD changes.
  const maxDPR = isiPad ? 1.0 : (isLegacy ? 1.25 : (isMobile ? 1.5 : 2.0));
  const targetFPS = 60;

  return {
    isLegacy,
    isMobile,
    isiPad,
    isAndroid,
    targetFPS,
    targetFrameBudgetMs: 1000 / targetFPS,
    useGPU: !isLegacy,
    ramLimitMB: isiPad ? Math.min(256, ram * 1024 * 0.08) : ram * 1024 * 0.1,
    isBabylonFree: true,
    maxDPR,
    canvasMemoryOptimized: isMobile || isiPad
  };
}

export function applyLegacyConstraints(ctx: CanvasRenderingContext2D) {
  ctx.imageSmoothingEnabled = false;
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}

export * from './General';
