/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Native Linux / ISO / EverDrive Host Runtime Bridge
 * Version 0.9.9.9.3
 *
 * Strictly offline-only: never emits network requests during web-online play.
 * Connects to the compiled C11/C++17 loopback host (`http://127.0.0.1:<port>/api/native/*`)
 * when running inside the native GTK3/WebKitGTK fullscreen window or kiosk fallback.
 */

import { isOfflineDistroMode } from './offlineDistro';

export interface NativeHostHealth {
  ok: boolean;
  version: string;
  arch: string;
  windowMode: string;
  fullscreen: boolean;
  cpuCores: number;
  cpuModel: string;
  memTotalMb: number;
  memAvailableMb: number;
  pacer60fpsUs: number;
  skyRampWidthFt: number;
  payloadBytes: number;
  payloadFnv1a64: string;
  payloadCrc32: string;
  selftestPassed: boolean;
  selftestCount: number;
}

export interface NativeKinematicsResult {
  x: number;
  y: number;
  headingDeg: number;
  distanceTraveledFt: number;
  gallopBeatIndex: number;
}

export interface NativeRaycastResult {
  hit: boolean;
  tNear: number;
  tFar: number;
  hitX: number;
  hitY: number;
}

let cachedHealth: NativeHostHealth | null = null;
let bridgeInitialized = false;
let f11ListenerAttached = false;

export function isLoopbackNativeHostOrigin(): boolean {
  if (typeof window === 'undefined') return false;
  if (!isOfflineDistroMode()) return false;
  const host = window.location?.hostname;
  return (
    window.location?.protocol === 'http:' &&
    (host === '127.0.0.1' || host === 'localhost')
  );
}

export function getNativeHostHealth(): NativeHostHealth | null {
  return cachedHealth;
}

export async function probeNativeHostHealth(): Promise<NativeHostHealth | null> {
  if (!isLoopbackNativeHostOrigin()) return null;
  try {
    const res = await fetch('/api/native/health', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as NativeHostHealth;
    if (data && data.ok === true) {
      cachedHealth = data;
      return data;
    }
  } catch {
    // Non-native loopback static server or offline file:// context
  }
  return null;
}

export async function toggleNativeFullscreen(explicitState?: boolean): Promise<boolean> {
  if (isLoopbackNativeHostOrigin() && cachedHealth) {
    try {
      const qs =
        typeof explicitState === 'boolean'
          ? `?state=${explicitState ? '1' : '0'}`
          : '';
      const res = await fetch(`/api/native/fullscreen${qs}`, {
        method: 'POST',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; fullscreen?: boolean };
        if (typeof data.fullscreen === 'boolean') {
          cachedHealth = { ...cachedHealth, fullscreen: data.fullscreen };
          return data.fullscreen;
        }
      }
    } catch {
      // Fall back to DOM Fullscreen API below
    }
  }

  if (typeof document !== 'undefined') {
    try {
      if (explicitState === false || (explicitState === undefined && document.fullscreenElement)) {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
        return false;
      }
      if (document.documentElement?.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        return true;
      }
    } catch {
      // Browser policy requires user gesture
    }
  }
  return false;
}

export async function requestNativeShutdown(): Promise<boolean> {
  if (!isLoopbackNativeHostOrigin() || !cachedHealth) return false;
  try {
    const res = await fetch('/api/native/shutdown', {
      method: 'POST',
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function queryNativeKinematics(params: {
  x: number;
  y: number;
  heading: number;
  speed: number;
  dt: number;
  angvel?: number;
  elapsedMs?: number;
  gaitMs?: number;
}): Promise<NativeKinematicsResult | null> {
  if (!isLoopbackNativeHostOrigin() || !cachedHealth) return null;
  try {
    const qs = new URLSearchParams({
      x: String(params.x),
      y: String(params.y),
      heading: String(params.heading),
      speed: String(params.speed),
      dt: String(params.dt),
      angvel: String(params.angvel ?? 0),
      elapsed_ms: String(params.elapsedMs ?? 0),
      gait_ms: String(params.gaitMs ?? 400),
    });
    const res = await fetch(`/api/native/kinematics?${qs.toString()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as NativeKinematicsResult;
  } catch {
    return null;
  }
}

export async function queryNativeRaycast(params: {
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  minx: number;
  miny: number;
  maxx: number;
  maxy: number;
}): Promise<NativeRaycastResult | null> {
  if (!isLoopbackNativeHostOrigin() || !cachedHealth) return null;
  try {
    const qs = new URLSearchParams({
      ox: String(params.ox),
      oy: String(params.oy),
      dx: String(params.dx),
      dy: String(params.dy),
      minx: String(params.minx),
      miny: String(params.miny),
      maxx: String(params.maxx),
      maxy: String(params.maxy),
    });
    const res = await fetch(`/api/native/raycast?${qs.toString()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as NativeRaycastResult;
  } catch {
    return null;
  }
}

export function initNativeHostBridge(): void {
  if (bridgeInitialized || typeof window === 'undefined') return;
  if (!isOfflineDistroMode()) return;
  bridgeInitialized = true;

  void probeNativeHostHealth();

  if (!f11ListenerAttached) {
    f11ListenerAttached = true;
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'F11' && !e.altKey && !e.ctrlKey && !e.metaKey) {
        if (isLoopbackNativeHostOrigin() && cachedHealth) {
          // Native GTK3 handles F11 directly when running under webkitgtk-native;
          // if running under browser fallback, toggle fullscreen via API/DOM.
          if (!cachedHealth.windowMode.startsWith('webkitgtk-native')) {
            e.preventDefault();
            void toggleNativeFullscreen();
          }
        }
      }
    });
  }
}
