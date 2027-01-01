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
  | 'linux-ubuntu-deb'
  | 'linux-ubuntu-iso'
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
  'linux-ubuntu-deb',
  'linux-ubuntu-iso',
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

export function isUbuntuDistro(): boolean {
  const target = getDistroTarget();
  return target === 'linux-ubuntu-deb' || target === 'linux-ubuntu-iso';
}

/**
 * True for offline distros that exclude interstitial ads (Offline HTML, Linux Mint MATE/LMDE,
 * Debian Live, Ubuntu Live ISO, AppImage, FreeDOS, Chrome OS, and EverDrive).
 * Exclusively false for online web AND Ubuntu .deb (`linux-ubuntu-deb`), where interstitial ads remain intact.
 */
export function isInterstitialAdExemptDistro(): boolean {
  return isOfflineDistroMode() && getDistroTarget() !== 'linux-ubuntu-deb';
}

/**
 * True for native desktop/cartridge offline distros (Linux Mint MATE/LMDE, Debian Live ISO,
 * Ubuntu, Linux AppImage, FreeDOS, Chrome OS, and EverDrive) that share identical menu bar ergonomics:
 * Alt+Shift+F toggle, omitted expand/collapse buttons, Return-to-Landing on the left,
 * and full-viewport HUD strictly above canvas.
 */
export function isDesktopOfflineDistro(): boolean {
  return (
    isLinuxDistro() ||
    isFreeDOSDistro() ||
    isChromeOSDistro() ||
    isEverDriveDistro()
  );
}

/**
 * Cleanly stops active speech synthesis and requests an OS-native window close (Ctrl+W)
 * on offline distributions without ever blocking the browser's native Ctrl+W tab/window close.
 */
export function triggerCleanOsExit(stopSpeechFn?: () => void): boolean {
  try {
    stopSpeechFn?.();
  } catch {
    // Keep shutdown resilient
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore speech driver teardown errors on exit
  }

  if (typeof window !== 'undefined') {
    const win = window as Window & { __POODLE_NATIVE_EXIT__?: () => void };
    if (typeof win.__POODLE_NATIVE_EXIT__ === 'function') {
      win.__POODLE_NATIVE_EXIT__();
      return true;
    }
    if (isOfflineDistroMode() && typeof window.close === 'function') {
      window.close();
      return true;
    }
  }
  return false;
}
