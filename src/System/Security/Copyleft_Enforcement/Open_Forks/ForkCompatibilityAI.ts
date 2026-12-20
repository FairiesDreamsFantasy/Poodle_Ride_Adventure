/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Open_Forks/ForkCompatibilityAI.ts
 *
 * Scientific Open-Source Fork, Legitimate Digital Copy & DRM-Free Packaging Engine.
 * Guarantees that legitimate GNU GPL v3 forks and clean DRM-free digital copies
 * (itch.io, archive.org, GitHub Releases, AppImage, Flatpak, Snap, DMG, ZIP,
 * DRM-free CD-R/DVD-R backups, offline file:// folders, Electron/Tauri/Capacitor)
 * are NEVER blocked or degraded, while genuine commercial DRM wrappers and
 * software rootkit drivers are caught strictly.
 */

import {
  CopyleftRuntimeSnapshot,
  LegitimateOrStoreDistributionSource,
} from '../Environment';
import { isDOSOfflineDrivePath } from '../Browsers_And_OS/Supported_OSs/FreeDOS';
import { assessOpenOEMInstall } from '../Browsers_And_OS/OEM_Open_Systems';

export type ForkDistributionChannel =
  | 'OFFICIAL_DRM_FREE_ORIGIN'
  | 'LOCAL_DEVELOPMENT'
  | 'OFFLINE_FILE_DISTRIBUTION'
  | 'OPEN_OEM_PREINSTALL'
  | 'COMMUNITY_WEB_FORK'
  | 'OPEN_DRM_FREE_WRAPPER_FORK'
  | 'LEGITIMATE_DIGITAL_COPY'
  | 'NON_BROWSER_RUNTIME';

export interface ForkCompatibilityAssessment {
  readonly channel: ForkDistributionChannel;
  readonly isLegitimateOpenDistribution: boolean;
  readonly isThirdPartyFork: boolean;
  readonly hasDesktopOrMobileWrapper: boolean;
  readonly wrapperRuntimeName?: string;
  readonly hasClosedBinaryDRMLock: boolean;
  readonly isDOSOfflineDrive?: boolean;
  readonly distributionSource?: LegitimateOrStoreDistributionSource;
}

const OFFICIAL_HOSTS = new Set<string>([
  'arcade.fairiesdreamsfantasy.com',
  'fairiesdreamsfantasy.com',
  'www.fairiesdreamsfantasy.com',
]);

const LOCAL_HOSTS = new Set<string>(['localhost', '127.0.0.1', '::1', '0.0.0.0']);

const LEGITIMATE_DIGITAL_SOURCES = new Set<LegitimateOrStoreDistributionSource>([
  'OFFICIAL_WEB',
  'ITCH_IO',
  'ARCHIVE_ORG',
  'GIT_REPO',
  'LOCAL_ARCHIVE',
  'DRM_FREE_DISC_BACKUP',
  'OEM_HOMEBREW_DISC',
  'WRITABLE_OPTICAL_DISC',
  'APPIMAGE',
  'FLATPAK',
  'SNAP',
  'DMG',
  'ZIP',
]);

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
 * Two-factor DRM verifier for packaged digital binaries & standalone distributions.
 * Only returns true when an actual closed-storefront, active DRM wrapper, or
 * software rootkit driver is detected. Generic benign packaging metadata is NEVER flagged.
 */
export function hasClosedBinaryDRMLock(snapshot: CopyleftRuntimeSnapshot): boolean {
  const { win, userAgent, href, physicalMedia } = snapshot;

  const hasExplicitDRMFlag =
    Boolean(win.__DIGITAL_DOWNLOAD_DRM__) ||
    Boolean(win.__DRM_LOCKED_BINARY__) ||
    Boolean(win.__CLOSED_STORE_LOCK__) ||
    Boolean(win.__STORE_RECEIPT_REQUIRED__) ||
    Boolean(win.__DENUVO_ACTIVE__) ||
    Boolean(win.__IRDETO_DRM__) ||
    Boolean(win.__ARXAN_DRM__) ||
    Boolean(win.__VMPROTECT_DRM__) ||
    Boolean(win.__THEMIDA_DRM__) ||
    Boolean(win.__XCP_ROOTKIT_DRM__) ||
    Boolean(win.__SONY_XCP_DRM__) ||
    Boolean(win.__MEDIAMAX_DRM__) ||
    Boolean(win.__ROOTKIT_DRM_DRIVER__) ||
    Boolean(win.__KERNEL_DRM_SHIM__) ||
    Boolean(win.__SOFTWARE_DRM_DAEMON__);

  const hasClosedStorePackageUA =
    userAgent.includes('ms-appx') ||
    userAgent.includes('steam_drm') ||
    userAgent.includes('epic_drm') ||
    userAgent.includes('drm_wrapper') ||
    userAgent.includes('denuvo-drm') ||
    userAgent.includes('irdeto-drm') ||
    userAgent.includes('arxan-drm') ||
    userAgent.includes('sony-xcp') ||
    userAgent.includes('xcp-drm') ||
    userAgent.includes('mediamax-drm') ||
    userAgent.includes('rootkit-drm') ||
    userAgent.includes('software-drm-shim');

  const hasClosedStoreProtocol =
    href.startsWith('ms-appx://') || href.startsWith('ms-appx-web://');

  const hasDigitalSoftwareDrmArtifact =
    physicalMedia.distributionSource === 'COMMERCIAL_STORE_DRM' ||
    physicalMedia.driverOrFilterNames.some(
      (d) =>
        d.includes('denuvo') ||
        d.includes('irdeto') ||
        d.includes('arxan') ||
        d.includes('vmprotect') ||
        d.includes('themida') ||
        d.includes('steam_drm') ||
        d.includes('epic_drm')
    );

  return (
    hasExplicitDRMFlag ||
    hasClosedStorePackageUA ||
    hasClosedStoreProtocol ||
    hasDigitalSoftwareDrmArtifact
  );
}

/**
 * Assesses distribution origin, legitimate digital copies, and fork compatibility
 * cleanly across both browser and browser-free runtimes.
 */
export function assessForkCompatibility(
  snapshot: CopyleftRuntimeSnapshot
): ForkCompatibilityAssessment {
  const wrapper = detectBinaryWrapperRuntime(snapshot);
  const drmLocked = hasClosedBinaryDRMLock(snapshot);
  const oem = assessOpenOEMInstall(snapshot);
  const { physicalMedia } = snapshot;

  if (
    (LEGITIMATE_DIGITAL_SOURCES.has(physicalMedia.distributionSource) ||
      physicalMedia.isWritableOpticalMedia ||
      physicalMedia.isLegitOemHomebrewDisc) &&
    !drmLocked
  ) {
    return {
      channel: 'LEGITIMATE_DIGITAL_COPY',
      isLegitimateOpenDistribution: true,
      isThirdPartyFork: physicalMedia.distributionSource !== 'OFFICIAL_WEB',
      hasDesktopOrMobileWrapper: wrapper.present,
      wrapperRuntimeName: wrapper.runtimeName,
      hasClosedBinaryDRMLock: false,
      distributionSource: physicalMedia.distributionSource,
    };
  }

  if (!snapshot.hasBrowserGlobals) {
    return {
      channel: wrapper.present ? 'OPEN_DRM_FREE_WRAPPER_FORK' : 'LEGITIMATE_DIGITAL_COPY',
      isLegitimateOpenDistribution: !drmLocked,
      isThirdPartyFork: false,
      hasDesktopOrMobileWrapper: wrapper.present,
      wrapperRuntimeName: wrapper.runtimeName,
      hasClosedBinaryDRMLock: drmLocked,
      distributionSource: physicalMedia.distributionSource,
    };
  }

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
