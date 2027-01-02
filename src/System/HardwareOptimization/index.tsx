/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { isOfflineDistroMode } from '@/src/System/Utilities/offlineDistro';

export interface HardwareProfile {
  isLegacy: boolean;
  isMobile: boolean;
  isiPad: boolean;
  isAndroid: boolean;
  isOfflineDesktop: boolean;
  offlineSupersampleFloor: number;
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
  const rawDeviceMemory = (nav as any).deviceMemory;
  const hasDeviceMemory =
    typeof rawDeviceMemory === 'number' && Number.isFinite(rawDeviceMemory) && rawDeviceMemory > 0;
  const cores =
    typeof nav.hardwareConcurrency === 'number' && Number.isFinite(nav.hardwareConcurrency) && nav.hardwareConcurrency > 0
      ? nav.hardwareConcurrency
      : 4;

  const isiPad =
    /iPad|iPhone|iPod/i.test(ua) ||
    ((nav.platform === 'MacIntel' || /Macintosh/i.test(ua)) && (nav.maxTouchPoints || 0) > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isiPad || isAndroid || /Mobi/i.test(ua);
  const isOfflineDesktop = isOfflineDistroMode() && !isMobile && !isiPad;

  // Firefox and desktop Safari omit navigator.deviceMemory by privacy design.
  // Never penalize modern multi-core desktops as legacy when deviceMemory is unavailable.
  const ram = hasDeviceMemory
    ? rawDeviceMemory
    : isMobile
      ? 4
      : Math.min(16, Math.max(8, cores * 2));

  const isLegacy =
    (hasDeviceMemory && rawDeviceMemory <= 4) ||
    (!isMobile && cores <= 2) ||
    (isMobile && (isiPad || cores <= 4));

  // iPadOS WebKit strictly enforces IOSurface + Jetsam limits across Safari, CriOS, and FxiOS;
  // capping DPR at 1.0 reduces canvas backing-store VRAM by 36%+ with zero gameplay/HUD changes.
  // On offline desktop distributions (local CPU/GPU without network/tab contention), allow
  // calibrated HiDPI procedural supersampling (up to 2.5x, bounded safely in CanvasRenderer).
  const maxDPR = isiPad
    ? 1.0
    : isOfflineDesktop
      ? (isLegacy ? 1.5 : 2.5)
      : (isLegacy ? 1.25 : (isMobile ? 1.5 : 2.0));
  const offlineSupersampleFloor = isOfflineDesktop ? (isLegacy ? 1.25 : 1.5) : 1.0;
  const targetFPS = 60;

  return {
    isLegacy,
    isMobile,
    isiPad,
    isAndroid,
    isOfflineDesktop,
    offlineSupersampleFloor,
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
  if (ctx.imageSmoothingEnabled !== false) {
    ctx.imageSmoothingEnabled = false;
  }
  if (ctx.shadowBlur !== 0) {
    ctx.shadowBlur = 0;
  }
  if (ctx.shadowColor !== 'transparent' && ctx.shadowColor !== 'rgba(0, 0, 0, 0)') {
    ctx.shadowColor = 'transparent';
  }
}

export * from './General';
