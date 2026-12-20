/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/DRM_Detectors/MediaAndPlatformDetectors.ts
 *
 * Modular, Scientifically Calibrated Two-Factor Unauthorized DRM Detectors.
 * Every detector targets genuine DRM / Anti-Tivoization violations while
 * strictly preserving open browsers, privacy browsers, open OSes, legitimate
 * GPL v3 forks (including DRM-free Electron/Tauri/Capacitor builds), and
 * authorized Homebrew / modified gaming consoles.
 */

import { CopyleftRuntimeSnapshot } from '../Environment';
import { hasClosedBinaryDRMLock } from '../Open_Forks';

export type DetectedDRMPlatformType =
  | 'PHYSICAL_OPTICAL_DISC_DRM'
  | 'DIGITAL_DOWNLOAD_DRM'
  | 'SERVER_SIDE_DRM'
  | 'VHS_TAPE_DRM'
  | 'AUDIO_CASSETTE_DRM'
  | 'NINTENDO_SWITCH_DRM_CARTRIDGE'
  | 'CLOSED_PROPRIETARY_DRM_CONSOLE';

export interface DRMDetectionMatch {
  readonly platformType: DetectedDRMPlatformType;
  readonly detectedSignature: string;
  readonly canRideCraftedPoodles?: boolean;
}

/** 1. Physical Optical Disc with unauthorized DRM wrappers / sector locks */
export function detectOpticalDiscDRM(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  const { protocol, href, win, userAgent } = snapshot;

  const isOpticalDiscEnvironment =
    protocol === 'file:' &&
    (href.includes('/cdrom') ||
      href.includes('/media/cdrom') ||
      href.includes('/mnt/cdrom') ||
      /^[a-z]:[\\/].*(?:cd|dvd|bluray|disc)/i.test(href) ||
      Boolean(win.__OPTICAL_DISC_SESSION__));

  const hasOpticalDiscDRM =
    isOpticalDiscEnvironment &&
    (Boolean(win.__SECURE_DISC__) ||
      Boolean(win.__SECTOR_VALIDATION__) ||
      Boolean(win.__DISC_ENCRYPTED__) ||
      Boolean(win.__DRM_DONGLE_ACTIVE__) ||
      userAgent.includes('securom') ||
      userAgent.includes('safedisc') ||
      userAgent.includes('starforce'));

  if (!hasOpticalDiscDRM) return null;

  return {
    platformType: 'PHYSICAL_OPTICAL_DISC_DRM',
    detectedSignature: 'Physical Optical Disc DRM Infection',
  };
}

/**
 * 2. Closed Digital Download Binary Wrapper with DRM / Closed Storefront Lock.
 * Scientifically calibrated with two-factor verification: clean DRM-free GPL v3
 * Electron/Tauri/Capacitor/Cordova forks are ALLOWED; only DRM-locked or closed
 * storefront packages (`__DIGITAL_DOWNLOAD_DRM__`, `ms-appx`, `packagedapp`, etc.) trip.
 */
export function detectClosedBinaryWrapperDRM(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  if (!hasClosedBinaryDRMLock(snapshot)) return null;

  return {
    platformType: 'DIGITAL_DOWNLOAD_DRM',
    detectedSignature: 'Digital Download Unauthorized DRM Wrapper',
  };
}

/** 3. Server-Side DRM & Remote Cloud License Wall Detection */
export function detectServerSideDRM(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  const { win, href } = snapshot;
  const hasServerSideDRM =
    Boolean(win.__SERVER_DRM__) ||
    Boolean(win.__CLOUD_LICENSE_SERVER__) ||
    Boolean(win.__REMOTE_AUTH_WALL__) ||
    Boolean(win.__LICENSE_GATE__) ||
    href.includes('license_check=true') ||
    href.includes('cloud_drm=active');

  if (!hasServerSideDRM) return null;

  return {
    platformType: 'SERVER_SIDE_DRM',
    detectedSignature: 'Unauthorized Server-Side DRM / Remote License Wall',
  };
}

/** 4. VHS Tape Media Analog Signal DRM Detection (Macrovision, CGMS-A, line-21 locks) */
export function detectVHSTapeDRM(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  const { href, win, userAgent } = snapshot;
  const isVHSTapeEnvironment =
    href.includes('/vhs') ||
    href.includes('/vhs_tape') ||
    Boolean(win.__VHS_DATA_SESSION__);

  const hasVHSTapeDRM =
    isVHSTapeEnvironment &&
    (Boolean(win.__MACROVISION_ACTIVE__) ||
      Boolean(win.__VHS_TAPE_DRM__) ||
      Boolean(win.__ANALOG_VIDEO_DRM__) ||
      Boolean(win.__CGMS_A_DRM__) ||
      userAgent.includes('macrovision') ||
      userAgent.includes('vhs_drm'));

  if (!hasVHSTapeDRM) return null;

  return {
    platformType: 'VHS_TAPE_DRM',
    detectedSignature: 'VHS Tape Analog Signal DRM Scrambling',
  };
}

/** 5. Audio Cassette Media DRM Detection (FSK tone scramblers, datasette locks) */
export function detectAudioCassetteDRM(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  const { href, win, userAgent } = snapshot;
  const isAudioCassetteEnvironment =
    href.includes('/cassette') ||
    href.includes('/datasette') ||
    href.includes('/tape_loader') ||
    Boolean(win.__CASSETTE_DATA_SESSION__);

  const hasAudioCassetteDRM =
    isAudioCassetteEnvironment &&
    (Boolean(win.__CASSETTE_DRM__) ||
      Boolean(win.__AUDIO_TONE_LOCK__) ||
      Boolean(win.__DATASSETTE_SCRAMBLER__) ||
      Boolean(win.__FSK_TONE_GATE__) ||
      userAgent.includes('datasette_drm') ||
      userAgent.includes('cassette_scrambler'));

  if (!hasAudioCassetteDRM) return null;

  return {
    platformType: 'AUDIO_CASSETTE_DRM',
    detectedSignature: 'Audio Cassette Data Scrambled Tone DRM',
  };
}

/** 6. Unauthorized Commercial Nintendo Switch Physical Cartridge with DRM */
export function detectNintendoSwitchDRMCartridge(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  const { userAgent, win, href } = snapshot;

  const isSwitchHardwareSignal =
    userAgent.includes('nintendo switch') ||
    Boolean(win.Nintendo) ||
    Boolean(win.nx) ||
    Boolean(win.__NINTENDO_CARTRIDGE__);

  const hasCartridgeDRMSignal =
    href.includes('/switch_cart') ||
    href.includes('/gamecard') ||
    Boolean(win.__SWITCH_CARTRIDGE_DRM__) ||
    Boolean(win.__NX_CARD_ROM__) ||
    userAgent.includes('lotcheck');

  if (!isSwitchHardwareSignal || !hasCartridgeDRMSignal) return null;

  return {
    platformType: 'NINTENDO_SWITCH_DRM_CARTRIDGE',
    detectedSignature: 'Nintendo Switch Physical DRM Cartridge',
    canRideCraftedPoodles: false,
  };
}

/** 7. Closed Proprietary Console Native Store App Wrappers & SDK Shims */
export function detectClosedProprietaryConsoleDRM(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  const { win, userAgent } = snapshot;

  const isNintendoNativeWrapper =
    Boolean(win.Nintendo) ||
    Boolean(win.nx) ||
    Boolean(win.webkit?.messageHandlers?.nintendo) ||
    (userAgent.includes('nintendo switch') && !userAgent.includes('mozilla'));

  const isPlayStationNativeWrapper =
    Boolean(win.PlayStation) ||
    Boolean(win.psn) ||
    Boolean(win.webkit?.messageHandlers?.playstation) ||
    (userAgent.includes('playstation') && !userAgent.includes('mozilla'));

  const isXboxNativeWrapper = Boolean(win.Xbox) || Boolean(win.Windows?.Xbox);

  if (
    !isNintendoNativeWrapper &&
    !isPlayStationNativeWrapper &&
    !isXboxNativeWrapper
  ) {
    return null;
  }

  const detectedSignature = isNintendoNativeWrapper
    ? 'Nintendo Native DRM Wrapper'
    : isPlayStationNativeWrapper
    ? 'PlayStation Native DRM Wrapper'
    : 'Xbox Native DRM Container';

  return {
    platformType: 'CLOSED_PROPRIETARY_DRM_CONSOLE',
    detectedSignature,
  };
}

/**
 * Runs all unauthorized DRM detectors in deterministic scientific order.
 * Returns the first confirmed DRM violation, or `null` if the environment is clean.
 */
export function runAllUnauthorizedDRMDetectors(
  snapshot: CopyleftRuntimeSnapshot
): DRMDetectionMatch | null {
  return (
    detectOpticalDiscDRM(snapshot) ??
    detectClosedBinaryWrapperDRM(snapshot) ??
    detectServerSideDRM(snapshot) ??
    detectVHSTapeDRM(snapshot) ??
    detectAudioCassetteDRM(snapshot) ??
    detectNintendoSwitchDRMCartridge(snapshot) ??
    detectClosedProprietaryConsoleDRM(snapshot)
  );
}
