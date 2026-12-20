/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Open_Forks/ForkCompatibilityAI.ts
 *
 * Scientific Open-Source Fork & DRM-Free Packaging Compatibility Engine.
 * Guarantees that legitimate GNU GPL v3 forks—whether hosted on GitHub Pages,
 * Codeberg, GitLab, itch.io, self-hosted domains, localhost, offline file://
 * folders, or DRM-free Electron/Tauri/Capacitor/Cordova desktop/mobile builds—
 * are NEVER blocked or degraded.
 */

import { CopyleftRuntimeSnapshot } from '../Environment';
import { isDOSOfflineDrivePath } from '../Browsers_And_OS/Supported_OSs/FreeDOS';
import { assessOpenOEMInstall } from '../Browsers_And_OS/OEM_Open_Systems';

export type ForkDistributionChannel =
  | 'OFFICIAL_DRM_FREE_ORIGIN'
  | 'LOCAL_DEVELOPMENT'
  | 'OFFLINE_FILE_DISTRIBUTION'
  | 'OPEN_OEM_PREINSTALL'
  | 'COMMUNITY_WEB_FORK'
  | 'OPEN_DRM_FREE_WRAPPER_FORK'
  | 'NON_BROWSER_RUNTIME';

export interface ForkCompatibilityAssessment {
  readonly channel: ForkDistributionChannel;
  readonly isLegitimateOpenDistribution: boolean;
  readonly isThirdPartyFork: boolean;
  readonly hasDesktopOrMobileWrapper: boolean;
  readonly wrapperRuntimeName?: string;
  readonly hasClosedBinaryDRMLock: boolean;
  readonly isDOSOfflineDrive?: boolean;
}

const OFFICIAL_HOSTS = new Set<string>([
  'arcade.fairiesdreamsfantasy.com',
  'fairiesdreamsfantasy.com',
  'www.fairiesdreamsfantasy.com',
]);

const LOCAL_HOSTS = new Set<string>(['localhost', '127.0.0.1', '::1', '0.0.0.0']);

/**
 * Detects whether the runtime is an open desktop/mobile container (Electron, Tauri,
 * Cordova, Capacitor, NW.js, Neutralino). Having a wrapper alone is NOT DRM.
 */
export function detectBinaryWrapperRuntime(
  snapshot: CopyleftRuntimeSnapshot
): { present: boolean; runtimeName?: string } {
  const { win, userAgent, protocol } = snapshot;
  if (win.electron || userAgent.includes('electron/')) {
    return { present: true, runtimeName: 'Electron' };
  }
  if (win.__TAURI__ || win.__TAURI_INTERNALS__ || protocol === 'tauri:') {
    return { present: true, runtimeName: 'Tauri' };
  }
  if (win.Capacitor || protocol === 'capacitor:') {
    return { present: true, runtimeName: 'Capacitor' };
  }
  if (win.cordova) {
    return { present: true, runtimeName: 'Cordova' };
  }
  if (win.nw || userAgent.includes('nwjs')) {
    return { present: true, runtimeName: 'NW.js' };
  }
  if (win.NL_APPID) {
    return { present: true, runtimeName: 'Neutralinojs' };
  }
  return { present: false };
}

/**
 * Two-factor DRM verifier for packaged desktop/mobile binaries.
 * Only returns true when an actual closed-storefront or DRM lock signal is detected.
 * Legitimate DRM-free GPL v3 Electron/Tauri/Capacitor/Cordova forks return `false`.
 */
export function hasClosedBinaryDRMLock(snapshot: CopyleftRuntimeSnapshot): boolean {
  const { win, userAgent, href } = snapshot;

  // Explicit DRM-free open-source fork declaration never trips unless an active DRM lock overrides it
  const hasExplicitDRMFlag =
    Boolean(win.__DIGITAL_DOWNLOAD_DRM__) ||
    Boolean(win.__DRM_LOCKED_BINARY__) ||
    Boolean(win.__CLOSED_STORE_LOCK__) ||
    Boolean(win.__STORE_RECEIPT_REQUIRED__) ||
    Boolean(win.__DENUVO_ACTIVE__);

  const hasClosedStorePackageUA =
    userAgent.includes('ms-appx') ||
    userAgent.includes('packagedapp') ||
    userAgent.includes('steam_drm') ||
    userAgent.includes('epic_drm') ||
    userAgent.includes('drm_wrapper');

  const hasClosedStoreProtocol =
    href.startsWith('ms-appx://') || href.startsWith('ms-appx-web://');

  return hasExplicitDRMFlag || hasClosedStorePackageUA || hasClosedStoreProtocol;
}

/**
 * Assesses distribution origin and fork compatibility without ever restricting hostnames.
 */
export function assessForkCompatibility(
  snapshot: CopyleftRuntimeSnapshot
): ForkCompatibilityAssessment {
  if (!snapshot.hasBrowserGlobals) {
    return {
      channel: 'NON_BROWSER_RUNTIME',
      isLegitimateOpenDistribution: true,
      isThirdPartyFork: false,
      hasDesktopOrMobileWrapper: false,
      hasClosedBinaryDRMLock: false,
    };
  }

  const wrapper = detectBinaryWrapperRuntime(snapshot);
  const drmLocked = hasClosedBinaryDRMLock(snapshot);
  const oem = assessOpenOEMInstall(snapshot);

  if (oem.isOpenOEMInstall && !drmLocked) {
    return {
      channel: 'OPEN_OEM_PREINSTALL',
      isLegitimateOpenDistribution: true,
      isThirdPartyFork: !OFFICIAL_HOSTS.has(snapshot.hostname),
      hasDesktopOrMobileWrapper: wrapper.present,
      wrapperRuntimeName: wrapper.runtimeName,
      hasClosedBinaryDRMLock: false,
      isDOSOfflineDrive: isDOSOfflineDrivePath(snapshot.href, snapshot.protocol),
    };
  }

  if (wrapper.present) {
    return {
      channel: 'OPEN_DRM_FREE_WRAPPER_FORK',
      isLegitimateOpenDistribution: !drmLocked,
      isThirdPartyFork: !OFFICIAL_HOSTS.has(snapshot.hostname),
      hasDesktopOrMobileWrapper: true,
      wrapperRuntimeName: wrapper.runtimeName,
      hasClosedBinaryDRMLock: drmLocked,
    };
  }

  if (snapshot.protocol === 'file:' || isDOSOfflineDrivePath(snapshot.href, snapshot.protocol)) {
    return {
      channel: 'OFFLINE_FILE_DISTRIBUTION',
      isLegitimateOpenDistribution: true,
      isThirdPartyFork: true,
      hasDesktopOrMobileWrapper: false,
      hasClosedBinaryDRMLock: drmLocked,
      isDOSOfflineDrive: isDOSOfflineDrivePath(snapshot.href, snapshot.protocol),
    };
  }

  if (
    LOCAL_HOSTS.has(snapshot.hostname) ||
    snapshot.hostname.endsWith('.local') ||
    snapshot.hostname.startsWith('192.168.') ||
    snapshot.hostname.startsWith('10.')
  ) {
    return {
      channel: 'LOCAL_DEVELOPMENT',
      isLegitimateOpenDistribution: true,
      isThirdPartyFork: true,
      hasDesktopOrMobileWrapper: false,
      hasClosedBinaryDRMLock: drmLocked,
    };
  }

  if (OFFICIAL_HOSTS.has(snapshot.hostname)) {
    return {
      channel: 'OFFICIAL_DRM_FREE_ORIGIN',
      isLegitimateOpenDistribution: true,
      isThirdPartyFork: false,
      hasDesktopOrMobileWrapper: false,
      hasClosedBinaryDRMLock: drmLocked,
    };
  }

  return {
    channel: 'COMMUNITY_WEB_FORK',
    isLegitimateOpenDistribution: true,
    isThirdPartyFork: true,
    hasDesktopOrMobileWrapper: false,
    hasClosedBinaryDRMLock: drmLocked,
  };
}
