/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export type OfflineDistroTarget =
  | 'web-online'
  | 'offline-html'
  | 'chromeos'
  | 'everdrive'
  | 'linux-appimage'
  | 'linux-deb'
  | 'linux-mint-mate-deb'
  | 'linux-mint-lmde-deb'
  | 'linux-debian-iso'
  | 'linux-mint-mate-iso'
  | 'linux-mint-lmde-iso'
  | 'freedos'
  | 'freedos-offline';

declare global {
  interface Window {
    __POODLE_OFFLINE_DISTRO__?: boolean;
    __POODLE_DISTRO_TARGET__?: OfflineDistroTarget;
  }
}

const KNOWN_OFFLINE_TARGETS: ReadonlySet<string> = new Set<OfflineDistroTarget>([
  'offline-html',
  'chromeos',
  'everdrive',
  'linux-appimage',
  'linux-deb',
  'linux-mint-mate-deb',
  'linux-mint-lmde-deb',
  'linux-debian-iso',
  'linux-mint-mate-iso',
  'linux-mint-lmde-iso',
  'freedos',
  'freedos-offline',
]);

export function getDistroTarget(): OfflineDistroTarget {
  if (typeof window !== 'undefined' && window.__POODLE_DISTRO_TARGET__) {
    return window.__POODLE_DISTRO_TARGET__;
  }
  const envTarget = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
    ?.VITE_DISTRO_TARGET;
  if (envTarget && KNOWN_OFFLINE_TARGETS.has(envTarget)) {
    return envTarget as OfflineDistroTarget;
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

export function isFreeDOSDistro(): boolean {
  const target = getDistroTarget();
  return target === 'freedos' || target.startsWith('freedos-');
}

export function isChromeOSDistro(): boolean {
  return getDistroTarget() === 'chromeos';
}

export function isEverDriveDistro(): boolean {
  return getDistroTarget() === 'everdrive';
}

/**
 * True for native desktop/cartridge offline distros (Linux Mint MATE/LMDE, Debian Live ISO,
 * Linux AppImage, FreeDOS, Chrome OS, and EverDrive) that share identical menu bar ergonomics:
 * Alt+Shift+F toggle, omitted expand/collapse buttons, Return-to-Landing on the left,
 * zero interstitial ads, and full-viewport HUD strictly above canvas.
 */
export function isDesktopOfflineDistro(): boolean {
  return (
    isLinuxDistro() ||
    isFreeDOSDistro() ||
    isChromeOSDistro() ||
    isEverDriveDistro()
  );
}
