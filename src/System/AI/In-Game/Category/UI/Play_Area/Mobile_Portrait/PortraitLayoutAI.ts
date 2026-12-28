/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/AI/In-Game/Category/UI/Play_Area/Mobile_Portrait/PortraitLayoutAI.ts
 *
 * Scientific Portrait Viewport & Device Separation Engine for Poodle Ride Adventure.
 * Keeps Landscape desktop/tablet layouts 100% preserved while dynamically separating:
 *   - Phone Portrait  (Mobile_Portrait/Phone)  — short side < 600px
 *   - Tablet Portrait (Mobile_Portrait/Tablet) — short side >= 600px
 *
 * Default portrait screen mode is 'retro_upper_landscape' (classic handheld/arcade upper viewport,
 * zero speaker grills) with an instant toggle to 'full_vertical' (full vertical screen utilization).
 */

import { useEffect, useState } from 'react';

export type MobileDeviceClass = 'phone' | 'tablet' | 'desktop';
export type PlayAreaLayoutMode = 'landscape' | 'phone_portrait' | 'tablet_portrait';
export type PortraitCanvasScreenMode = 'retro_upper_landscape' | 'full_vertical';

export interface ViewportSnapshot {
  width: number;
  height: number;
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  hasCoarsePointer: boolean;
}

export interface MobilePortraitLayoutMetrics {
  deviceClass: MobileDeviceClass;
  layoutMode: PlayAreaLayoutMode;
  isPortrait: boolean;
  isPhoneOrTablet: boolean;
  isPhonePortrait: boolean;
  isTabletPortrait: boolean;
  viewportWidth: number;
  viewportHeight: number;
  shortSidePx: number;
  longSidePx: number;
  defaultCanvasScreenMode: PortraitCanvasScreenMode;
  /** Non-scrolling vertical allocation ratios (sum <= 1.0 of 100dvh) */
  menuBarHeightPx: number;
  hudBarHeightPx: number;
  touchDeckBudgetPx: number;
  /** Selection screen portrait ergonomic layout guidance */
  selectionGridColumns: number;
  minTouchTargetPx: number;
}

export const TABLET_SHORT_SIDE_THRESHOLD_PX = 600;
export const DEFAULT_PORTRAIT_CANVAS_MODE: PortraitCanvasScreenMode = 'retro_upper_landscape';

export function readCurrentViewportSnapshot(): ViewportSnapshot {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      width: 1280,
      height: 800,
      userAgent: '',
      platform: '',
      maxTouchPoints: 0,
      hasCoarsePointer: false,
    };
  }

  const width = Math.max(1, Math.round(window.innerWidth || document.documentElement?.clientWidth || 1280));
  const height = Math.max(1, Math.round(window.innerHeight || document.documentElement?.clientHeight || 800));
  const userAgent = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  let hasCoarsePointer = false;
  try {
    hasCoarsePointer = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  } catch {
    hasCoarsePointer = false;
  }

  return {
    width,
    height,
    userAgent,
    platform,
    maxTouchPoints,
    hasCoarsePointer,
  };
}

/**
 * Scientifically determines if the current device is a phone or tablet
 * (iPad, iPhone, Android tablet/phone, or coarse-pointer touch handheld).
 * Never classifies standard desktop/laptop non-touch browsers as phone/tablet.
 */
export function classifyMobileDevice(snapshot: ViewportSnapshot): MobileDeviceClass {
  const ua = snapshot.userAgent || '';
  const shortSide = Math.min(snapshot.width, snapshot.height);
  const longSide = Math.max(snapshot.width, snapshot.height);

  // Android TV boxes, Google TV, Fire TV, Nvidia Shield, Bravia, and Smart TVs
  // do not have touchscreens and must strictly use keyboard or game controller mode.
  const isTVDevice =
    /Android TV|GoogleTV|AFTB|AFTT|AFTM|AFTS|AFTN|AFTMM|AFTR|SHIELD|BRAVIA|MiBOX|MIBOX|ADT-|SmartTV|Web0S|Tizen|\bTV\b/i.test(
      ua
    );
  const hasTouchHardware = snapshot.maxTouchPoints > 0 || snapshot.hasCoarsePointer;
  if (isTVDevice || (/Android/i.test(ua) && !/Mobile/i.test(ua) && !hasTouchHardware)) {
    return 'desktop';
  }

  const isIPadUA =
    /iPad/i.test(ua) ||
    ((snapshot.platform === 'MacIntel' || /Macintosh/i.test(ua)) && snapshot.maxTouchPoints > 1);
  const isIPhoneUA = /iPhone|iPod/i.test(ua);
  const isAndroidUA = /Android/i.test(ua);
  const isAndroidPhoneUA = isAndroidUA && /Mobile/i.test(ua);
  const isAndroidTabletUA = isAndroidUA && !/Mobile/i.test(ua);
  const isGenericTabletUA = /Tablet|PlayBook|Silk|Kindle|KFAPWI|SM-T|SM-X/i.test(ua);
  const isGenericMobileUA = /Mobi|Mobile|Windows Phone|BlackBerry/i.test(ua);

  if (isIPadUA || isAndroidTabletUA || isGenericTabletUA) {
    return shortSide < TABLET_SHORT_SIDE_THRESHOLD_PX && isIPhoneUA ? 'phone' : 'tablet';
  }

  if (isIPhoneUA || isAndroidPhoneUA || isGenericMobileUA) {
    return shortSide >= TABLET_SHORT_SIDE_THRESHOLD_PX ? 'tablet' : 'phone';
  }

  // Fallback for unlisted touch tablets / foldable phones with desktop-mode UAs
  if (hasTouchHardware && snapshot.hasCoarsePointer && longSide <= 1600) {
    return shortSide >= TABLET_SHORT_SIDE_THRESHOLD_PX ? 'tablet' : 'phone';
  }

  return 'desktop';
}

export function isPhoneOrTabletViewport(snapshot?: ViewportSnapshot): boolean {
  const s = snapshot || readCurrentViewportSnapshot();
  return classifyMobileDevice(s) !== 'desktop';
}

/**
 * Evaluates exact layout mode and non-scrolling vertical budget for Portrait Phone / Portrait Tablet.
 * Landscape orientation always resolves to 'landscape', preserving existing desktop/landscape Play Area 100%.
 */
export function evaluateMobilePortraitLayout(
  snapshot?: ViewportSnapshot
): MobilePortraitLayoutMetrics {
  const s = snapshot || readCurrentViewportSnapshot();
  const deviceClass = classifyMobileDevice(s);
  const isPortrait = s.height > s.width;
  const isPhoneOrTablet = deviceClass !== 'desktop';

  let layoutMode: PlayAreaLayoutMode = 'landscape';
  if (isPortrait && deviceClass === 'phone') {
    layoutMode = 'phone_portrait';
  } else if (isPortrait && deviceClass === 'tablet') {
    layoutMode = 'tablet_portrait';
  }

  const shortSidePx = Math.min(s.width, s.height);
  const longSidePx = Math.max(s.width, s.height);

  const isTabletPortrait = layoutMode === 'tablet_portrait';
  const isPhonePortrait = layoutMode === 'phone_portrait';

  // Exact non-scrolling vertical allocation budgets tailored to screen height
  const menuBarHeightPx = isTabletPortrait ? 52 : 44;
  const hudBarHeightPx = isTabletPortrait ? 52 : 42;
  const touchDeckBudgetPx = isTabletPortrait
    ? Math.min(290, Math.max(210, Math.round(s.height * 0.25)))
    : Math.min(230, Math.max(168, Math.round(s.height * 0.29)));

  const selectionGridColumns = isPhonePortrait ? 2 : isTabletPortrait ? 3 : 4;
  const minTouchTargetPx = isTabletPortrait ? 52 : 44;

  return {
    deviceClass,
    layoutMode,
    isPortrait,
    isPhoneOrTablet,
    isPhonePortrait,
    isTabletPortrait,
    viewportWidth: s.width,
    viewportHeight: s.height,
    shortSidePx,
    longSidePx,
    defaultCanvasScreenMode: DEFAULT_PORTRAIT_CANVAS_MODE,
    menuBarHeightPx,
    hudBarHeightPx,
    touchDeckBudgetPx,
    selectionGridColumns,
    minTouchTargetPx,
  };
}

/**
 * Computes canvas container styling classes and portrait render scaling hints
 * for either Retro Upper-Landscape or Full-Vertical portrait screen modes.
 */
export function resolvePortraitCanvasFrame(
  screenMode: PortraitCanvasScreenMode,
  isTablet: boolean,
  touchControlsVisible: boolean
): {
  wrapperClassName: string;
  canvasClassName: string;
  modeLabel: string;
} {
  if (screenMode === 'retro_upper_landscape') {
    return {
      wrapperClassName: isTablet
        ? 'w-full max-w-[960px] mx-auto aspect-[4/3] max-h-full rounded-2xl overflow-hidden border-4 border-pink-700/80 bg-black shadow-[0_0_40px_rgba(236,72,153,0.18)]'
        : 'w-full aspect-[4/3] max-h-full rounded-xl overflow-hidden border-2 border-pink-700/80 bg-black shadow-[0_0_24px_rgba(236,72,153,0.16)]',
      canvasClassName: 'w-full h-full object-contain block focus:outline-none',
      modeLabel: 'Retro Screen',
    };
  }

  // Full-Vertical mode: fills the entire available vertical play-area slot cleanly without scrollbars
  return {
    wrapperClassName: isTablet
      ? `w-full h-full max-w-[1024px] mx-auto rounded-2xl overflow-hidden border-4 border-pink-700/80 bg-black shadow-[0_0_40px_rgba(236,72,153,0.2)] ${touchControlsVisible ? '' : 'border-emerald-600/70'}`
      : 'w-full h-full rounded-xl overflow-hidden border-2 border-pink-700/80 bg-black shadow-[0_0_24px_rgba(236,72,153,0.18)]',
    canvasClassName: 'w-full h-full object-cover block focus:outline-none',
    modeLabel: 'Full Vertical',
  };
}

/**
 * Live React hook subscribing to resize and orientationchange events
 * for real-time portrait/landscape layout separation with zero memory leaks.
 */
export function useMobilePortraitLayout(): MobilePortraitLayoutMetrics {
  const [metrics, setMetrics] = useState<MobilePortraitLayoutMetrics>(() =>
    evaluateMobilePortraitLayout()
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;
    const handleResize = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        setMetrics(evaluateMobilePortraitLayout());
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return metrics;
}
