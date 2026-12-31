/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export type OfflineDistroTarget =
  | 'web-online'
  | 'offline-html'
  | 'linux-appimage'
  | 'linux-deb'
  | 'linux-mint-mate-deb'
  | 'linux-mint-lmde-deb';

declare global {
  interface Window {
    __POODLE_OFFLINE_DISTRO__?: boolean;
    __POODLE_DISTRO_TARGET__?: OfflineDistroTarget;
  }
}

export function getDistroTarget(): OfflineDistroTarget {
  if (typeof window !== 'undefined' && window.__POODLE_DISTRO_TARGET__) {
    return window.__POODLE_DISTRO_TARGET__;
  }
  const envTarget = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
    ?.VITE_DISTRO_TARGET;
  if (
    envTarget === 'offline-html' ||
    envTarget === 'linux-appimage' ||
    envTarget === 'linux-deb' ||
    envTarget === 'linux-mint-mate-deb' ||
    envTarget === 'linux-mint-lmde-deb'
  ) {
    return envTarget;
  }
  if (typeof window !== 'undefined' && window.location?.protocol === 'file:') {
    return 'offline-html';
  }
  return 'web-online';
}

export function isOfflineDistroMode(): boolean {
  if (typeof window !== 'undefined') {
    if (window.__POODLE_OFFLINE_DISTRO__ === true) return true;
    if (window.location?.protocol === 'file:') return true;
  }
  const envOffline = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
    ?.VITE_OFFLINE_DISTRO;
  if (envOffline === 'true' || envOffline === '1') return true;
  return getDistroTarget() !== 'web-online';
}

export function isLinuxDistro(): boolean {
  const target = getDistroTarget();
  return target.startsWith('linux-');
}
