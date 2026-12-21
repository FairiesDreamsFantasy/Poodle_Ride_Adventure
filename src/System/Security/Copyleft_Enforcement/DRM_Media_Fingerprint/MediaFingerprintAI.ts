/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/DRM_Media_Fingerprint/MediaFingerprintAI.ts
 *
 * Scientific Unauthorized DRM-Enabling Media & Browser-Free Physical-Counterfeit
 * Fingerprinting Engine.
 *
 * Scientific Calibration:
 *   1. Physical discs, cartridges, tapes, and native digital builds do NOT have web
 *      browsers. Therefore this engine inspects BOTH `snapshot.physicalMedia`
 *      (filesystems like ISO9660/UDF/CDFS, driver/filter binaries such as Sony `$sys$`
 *      XCP / MediaMax / SecuROM / SafeDisc / StarForce, autorun targets, and disc
 *      sector/ATIP/subchannel traps) AND active browser/host signals uniformly.
 *   2. Legitimate DRM-free digital copies (ZIP, itch.io, archive.org, AppImage,
 *      Flatpak, Snap, DMG, player-burned CD-R/DVD-R backups, FreeDOS, Linux Mint,
 *      open GPL v3 forks) ALWAYS return `NONE` and remain 100% unaffected.
 *   3. ZERO player/user PII: deterministic hashes use canonical mechanism IDs only.
 */

import { CopyleftRuntimeSnapshot } from '../Environment';
import { evaluateHomebrewOrModdedConsole } from '../Homebrew_And_Modded_Consoles';
import { computeFnv1aViaWasm } from '../Native_And_Offline/WebAssembly/WasmCopyleftBridge';

export type DRMMediaVectorId =
  | 'OPTICAL_DISC_SOFTWARE_DRM'
  | 'SWITCH_CARTRIDGE_DRM_LOCK'
  | 'VHS_ANALOG_SIGNAL_DRM'
  | 'CASSETTE_TONE_SCRAMBLER_DRM'
  | 'DIGITAL_WRAPPER_DRM_LOCK'
  | 'SERVER_CLOUD_LICENSE_WALL'
  | 'CLOSED_CONSOLE_SDK_LOCK'
  | 'SOFTWARE_ROOTKIT_DRM_SHIM'
  | 'EME_FORCED_KEY_SESSION'
  | 'HDCP_OUTPUT_ENFORCEMENT'
  | 'TPM_HARDWARE_ATTESTATION_LOCK'
  | 'ENCRYPTED_MEDIA_CONTAINER_WRAPPER'
  | 'CLOSED_STORE_RECEIPT_CONTAINER'
  | 'LICENSE_STRIPPING_HIJACK';

export type PhysicalOrDigitalMediaClass =
  | 'NONE'
  | 'OPTICAL_DISC'
  | 'SWITCH_CARTRIDGE'
  | 'VHS_TAPE'
  | 'AUDIO_CASSETTE'
  | 'DIGITAL_BINARY_WRAPPER'
  | 'SERVER_LICENSE_WALL'
  | 'CLOSED_CONSOLE_SDK'
  | 'ACTIVE_DRM_MEDIA';

export interface PhysicalMediaTraceReport {
  readonly mediaClass: PhysicalOrDigitalMediaClass;
  readonly mediaClassCode: string;
  readonly mediumLabel: string;
  readonly subtypeCode: string;
  readonly carrierChannel: string;
  readonly filesystemDetected: string;
  readonly lockMechanisms: readonly string[];
  readonly mechanismCodes: readonly string[];
  readonly softwareDrmBlocked: boolean;
  readonly evaluatedWithoutBrowser: boolean;
  readonly consumerReportSummary: string;
}

export interface DRMMediaVectorSpec {
  readonly id: DRMMediaVectorId;
  readonly label: string;
  readonly weight: number;
}

export interface DRMMediaFingerprintReport {
  /** Deterministic unique medium-tagged FNV-1a digest ('NONE' when clean). */
  readonly fingerprintId: string;
  /** Compact high-visibility stamp baked into the Switch DRM bottom-right watermark. */
  readonly watermarkFingerprintTag: string;
  readonly activeDRMVectors: readonly DRMMediaVectorId[];
  readonly activeVectorLabels: readonly string[];
  readonly physicalMediaTrace: PhysicalMediaTraceReport;
  readonly detectedSignature?: string;
  readonly passiveBrowserCapabilitiesPreserved: true;
  readonly playerPrivacyProtected: true;
  readonly isUnauthorizedDRMMedia: boolean;
  readonly isLegitimateOpenForkSafe: boolean;
}

const DRM_VECTOR_SPECS: Readonly<Record<DRMMediaVectorId, DRMMediaVectorSpec>> = Object.freeze({
  OPTICAL_DISC_SOFTWARE_DRM: {
    id: 'OPTICAL_DISC_SOFTWARE_DRM',
    label: 'Physical Optical Disc Software/Sector DRM (SecuROM / SafeDisc / StarForce / ATIP / XCP)',
    weight: 120,
  },
  SWITCH_CARTRIDGE_DRM_LOCK: {
    id: 'SWITCH_CARTRIDGE_DRM_LOCK',
    label: 'Counterfeit Commercial Switch Cartridge DRM / Lotcheck ROM Lock',
    weight: 125,
  },
  VHS_ANALOG_SIGNAL_DRM: {
    id: 'VHS_ANALOG_SIGNAL_DRM',
    label: 'Analog VHS Signal Copy-Protection DRM (Macrovision / CGMS-A)',
    weight: 115,
  },
  CASSETTE_TONE_SCRAMBLER_DRM: {
    id: 'CASSETTE_TONE_SCRAMBLER_DRM',
    label: 'Audio Cassette FSK Tone Scrambler / Datasette DRM Lock',
    weight: 115,
  },
  DIGITAL_WRAPPER_DRM_LOCK: {
    id: 'DIGITAL_WRAPPER_DRM_LOCK',
    label: 'Digital Copy Software DRM Wrapper / Closed Store Package Lock',
    weight: 105,
  },
  SERVER_CLOUD_LICENSE_WALL: {
    id: 'SERVER_CLOUD_LICENSE_WALL',
    label: 'Server-Side Cloud License / Remote Auth DRM Wall',
    weight: 105,
  },
  CLOSED_CONSOLE_SDK_LOCK: {
    id: 'CLOSED_CONSOLE_SDK_LOCK',
    label: 'Closed Proprietary Console Native DRM Container',
    weight: 110,
  },
  SOFTWARE_ROOTKIT_DRM_SHIM: {
    id: 'SOFTWARE_ROOTKIT_DRM_SHIM',
    label: 'Stealth Software DRM / Rootkit Driver Shim (Sony XCP / MediaMax / Kernel DRM)',
    weight: 130,
  },
  EME_FORCED_KEY_SESSION: {
    id: 'EME_FORCED_KEY_SESSION',
    label: 'Forced EME / CDM Key Session Lock (Widevine / PlayReady / FairPlay)',
    weight: 100,
  },
  HDCP_OUTPUT_ENFORCEMENT: {
    id: 'HDCP_OUTPUT_ENFORCEMENT',
    label: 'HDCP Hardware Display Output Restriction',
    weight: 95,
  },
  TPM_HARDWARE_ATTESTATION_LOCK: {
    id: 'TPM_HARDWARE_ATTESTATION_LOCK',
    label: 'Hardware Attestation / TPM DRM Gate',
    weight: 90,
  },
  ENCRYPTED_MEDIA_CONTAINER_WRAPPER: {
    id: 'ENCRYPTED_MEDIA_CONTAINER_WRAPPER',
    label: 'Encrypted Commercial DRM Media Container',
    weight: 85,
  },
  CLOSED_STORE_RECEIPT_CONTAINER: {
    id: 'CLOSED_STORE_RECEIPT_CONTAINER',
    label: 'Closed Storefront Receipt / Anti-Tamper DRM Container',
    weight: 80,
  },
  LICENSE_STRIPPING_HIJACK: {
    id: 'LICENSE_STRIPPING_HIJACK',
    label: 'GPL v3+ Attribution Stripped or Replaced with Permissive/Proprietary License (Apache-2.0 / MIT)',
    weight: 110,
  },
});

/**
 * O(1) bounded SPDX header verifier strictly enforcing GNU GPL v3.0 or later
 * (`GPL-3.0-or-later` / `GPL-3.0+`) and explicitly rejecting permissive Apache-2.0,
 * MIT, BSD, or `GPL-3.0-only` substitutions.
 */
export function verifyGpl3OrLaterSpdxHeader(headerText: string): boolean {
  if (typeof headerText !== 'string' || headerText.length === 0) return false;
  const lines = headerText.split(/\r?\n/, 24);
  const forbiddenPermissive = [
    'apache-2.0',
    'mit',
    'bsd-',
    'isc',
    'unlicense',
    'proprietary',
    'gpl-3.0-only',
  ];
  for (const line of lines) {
    const low = line.toLowerCase();
    const idx = low.indexOf('spdx-license-identifier:');
    if (idx === -1) continue;
    const expr = low.slice(idx + 'spdx-license-identifier:'.length).trim();
    if (forbiddenPermissive.some((bad) => expr.includes(bad))) {
      return false;
    }
    if (expr.includes('gpl-3.0-or-later') || expr.includes('gpl-3.0+')) {
      return true;
    }
  }
  return false;
}

const MEDIA_CLASS_CODES: Readonly<Record<PhysicalOrDigitalMediaClass, string>> = Object.freeze({
  NONE: 'NONE',
  OPTICAL_DISC: 'DISC',
  SWITCH_CARTRIDGE: 'CART-NX',
  VHS_TAPE: 'VHS',
  AUDIO_CASSETTE: 'TAPE',
  DIGITAL_BINARY_WRAPPER: 'DIGI',
  SERVER_LICENSE_WALL: 'NET',
  CLOSED_CONSOLE_SDK: 'CON',
  ACTIVE_DRM_MEDIA: 'CDM',
});

const MEDIA_CLASS_LABELS: Readonly<Record<PhysicalOrDigitalMediaClass, string>> = Object.freeze({
  NONE: 'Clean DRM-Free Environment',
  OPTICAL_DISC: 'Physical Optical Disc (CD / DVD / Blu-ray)',
  SWITCH_CARTRIDGE: 'Nintendo Switch Physical Game Card Cartridge',
  VHS_TAPE: 'Analog VHS Magnetic Tape Media',
  AUDIO_CASSETTE: 'Data / Audio Cassette Magnetic Tape Media',
  DIGITAL_BINARY_WRAPPER: 'Closed Digital Download Package / Binary Wrapper',
  SERVER_LICENSE_WALL: 'Remote Server / Cloud License Gate',
  CLOSED_CONSOLE_SDK: 'Closed Proprietary Console Wrapper',
  ACTIVE_DRM_MEDIA: 'Unauthorized DRM-Enabling Media / Software Lock',
});

/**
 * Pure 32-bit FNV-1a hexadecimal digest computed via compiled WebAssembly
 * bytecode (`WasmCopyleftBridge`) from canonical medium class, mechanism codes,
 * and DRM vector IDs. Zero user or device PII.
 */
export function computeDeterministicMediaHash(
  mediaClass: PhysicalOrDigitalMediaClass,
  vectors: readonly DRMMediaVectorId[],
  mechanismCodes: readonly string[]
): string {
  if (vectors.length === 0) return '00000000';
  const sortedVectors = [...new Set(vectors)].sort().join('|');
  const sortedMechanisms = [...new Set(mechanismCodes)].sort().join('+');
  const canonical = `${mediaClass}::${sortedVectors}::${sortedMechanisms}`;
  const wasmDigest = computeFnv1aViaWasm(canonical);
  return wasmDigest.toString(16).toUpperCase().padStart(8, '0');
}

function buildUniqueFingerprintId(
  mediaClass: PhysicalOrDigitalMediaClass,
  subtypeCode: string,
  vectors: readonly DRMMediaVectorId[],
  mechanismCodes: readonly string[]
): string {
  if (vectors.length === 0 || mediaClass === 'NONE') return 'NONE';
  const prefix = MEDIA_CLASS_CODES[mediaClass];
  const hex = computeDeterministicMediaHash(mediaClass, vectors, mechanismCodes);
  const cleanSubtype = subtypeCode.replace(/[^A-Z0-9]/g, '').slice(0, 12) || 'DRM';
  return `DRM-${prefix}-${cleanSubtype}-${hex}`;
}

function buildWatermarkTag(fingerprintId: string): string {
  if (fingerprintId === 'NONE') return 'DRM-FREE';
  return `WM:${fingerprintId}`;
}

const CLEAN_PHYSICAL_TRACE: PhysicalMediaTraceReport = {
  mediaClass: 'NONE',
  mediaClassCode: 'NONE',
  mediumLabel: MEDIA_CLASS_LABELS.NONE,
  subtypeCode: 'CLEAN',
  carrierChannel: 'drm-free-runtime',
  filesystemDetected: 'STANDARD',
  lockMechanisms: [],
  mechanismCodes: [],
  softwareDrmBlocked: false,
  evaluatedWithoutBrowser: false,
  consumerReportSummary: 'No counterfeit physical media or software DRM detected.',
};

/**
 * Evaluates BOTH browser-free physical media descriptors (`snapshot.physicalMedia` +
 * `snapshot.runtimeHost`) and active runtime lock signals uniformly.
 * Clean DRM-free CD-R/DVD-R backups and legitimate digital copies always return `NONE`.
 */
export function fingerprintUnauthorizedDRMMedia(
  snapshot: CopyleftRuntimeSnapshot
): DRMMediaFingerprintReport {
  const { win, userAgent, href, protocol, physicalMedia, hasBrowserGlobals } = snapshot;
  const drivers = physicalMedia.driverOrFilterNames;
  const sectorFlags = physicalMedia.sectorVerificationFlags;
  const autorun = physicalMedia.autorunTarget;

  const hasDriver = (...needles: string[]) =>
    drivers.some((d) => needles.some((n) => d.includes(n))) ||
    needles.some((n) => autorun.includes(n));
  const hasSectorFlag = (...flags: string[]) =>
    sectorFlags.some((f) => flags.includes(f));

  const vectors: DRMMediaVectorId[] = [];
  const mechanismCodes: string[] = [];
  const lockMechanisms: string[] = [];

  const addMechanism = (code: string, description: string) => {
    if (!mechanismCodes.includes(code)) mechanismCodes.push(code);
    if (!lockMechanisms.includes(description)) lockMechanisms.push(description);
  };

  // --- A. Stealth Software DRM & Rootkit Drivers (Sony XCP / MediaMax / Kernel DRM Shims) ---
  const hasXCPDriver =
    Boolean(win.__XCP_ROOTKIT_DRM__) ||
    Boolean(win.__SONY_XCP_DRM__) ||
    hasDriver('$sys$', 'aries.sys', 'xcp') ||
    userAgent.includes('sony-xcp') ||
    userAgent.includes('xcp-drm');
  if (hasXCPDriver) {
    addMechanism('XCP', 'Sony BMG XCP-Class Stealth $sys$ Rootkit DRM Driver');
  }

  const hasMediaMaxDriver =
    Boolean(win.__MEDIAMAX_DRM__) ||
    hasDriver('mediamax', 'sbcself') ||
    userAgent.includes('mediamax-drm');
  if (hasMediaMaxDriver) {
    addMechanism('MEDIAMAX', 'SunnComm MediaMax-Class Disc Filter Driver');
  }

  const hasKernelRootkitDriver =
    Boolean(win.__HIDESYS_FILTER__) ||
    Boolean(win.__ROOTKIT_DRM_DRIVER__) ||
    Boolean(win.__KERNEL_DRM_SHIM__) ||
    hasDriver('rootkit', 'hidesys', 'drm_shim') ||
    userAgent.includes('rootkit-drm');
  if (hasKernelRootkitDriver) {
    addMechanism('ROOTKIT', 'Hidden Kernel/Process Rootkit DRM Shim');
  }

  const hasSoftwareDrmDaemon =
    Boolean(win.__SOFTWARE_DRM_DAEMON__) ||
    hasDriver('drm_daemon', 'licsrv.exe') ||
    userAgent.includes('software-drm-shim');
  if (hasSoftwareDrmDaemon) {
    addMechanism('SWDRM', 'Background Software DRM License Daemon');
  }

  if (
    hasXCPDriver ||
    hasMediaMaxDriver ||
    hasKernelRootkitDriver ||
    hasSoftwareDrmDaemon
  ) {
    vectors.push('SOFTWARE_ROOTKIT_DRM_SHIM');
  }

  // --- B. Physical Optical Disc Software Drivers & Physical Sector/Topology Traps ---
  // Works WITHOUT a web browser via ISO9660/UDF/CDFS + driver/sector inspection.
  const isOpticalFilesystemOrMount =
    physicalMedia.mediumType === 'OPTICAL_DISC' ||
    ['ISO9660', 'UDF', 'CDFS', 'ROCKRIDGE', 'JOLIET'].includes(physicalMedia.filesystemType) ||
    (protocol === 'file:' &&
      (href.includes('/cdrom') ||
        href.includes('/media/cdrom') ||
        href.includes('/mnt/cdrom') ||
        /^[a-z]:[\\/].*(?:cd|dvd|bluray|disc)/i.test(href))) ||
    Boolean(win.__OPTICAL_DISC_SESSION__);

  const hasSecuROM =
    Boolean(win.__SECUROM_ACTIVE__) ||
    hasDriver('securom', 'ua80.sys', 'cms16', 'cms32') ||
    userAgent.includes('securom');
  const hasSafeDisc =
    Boolean(win.__SAFEDISC_ACTIVE__) ||
    hasDriver('safedisc', 'secdrv', 'drvmgt', 'clcd16') ||
    userAgent.includes('safedisc');
  const hasStarForce =
    Boolean(win.__STARFORCE_ACTIVE__) ||
    hasDriver('starforce', 'sfdrv', 'sfsync', 'sfhlp') ||
    userAgent.includes('starforce');
  const hasTages =
    Boolean(win.__TAGES_DRM__) ||
    hasDriver('tages', 'atksgt', 'lirsgt') ||
    userAgent.includes('tagès-drm') ||
    userAgent.includes('tages-drm');
  const hasProtectDisc =
    Boolean(win.__PROTECTDISC_DRM__) ||
    hasDriver('protectdisc') ||
    userAgent.includes('protectdisc');

  const hasATIPCheck = hasSectorFlag('ATIP_CHECK');
  const hasSubchannelLock = hasSectorFlag('SUBCHANNEL_Q_LOCK');
  const hasBadSectorTrap = hasSectorFlag('BAD_SECTOR_TRAP', 'DPM_TIMING_CHECK');
  const hasCSSScramble = hasSectorFlag('CSS_SCRAMBLE');
  const hasAACSBusLock = hasSectorFlag('AACS_BUS_ENCRYPTION');

  const hasAnyOpticalSectorOrEncryptionFlag =
    Boolean(win.__SECURE_DISC__) ||
    Boolean(win.__SECTOR_VALIDATION__) ||
    Boolean(win.__DISC_ENCRYPTED__) ||
    Boolean(win.__DRM_DONGLE_ACTIVE__) ||
    hasATIPCheck ||
    hasSubchannelLock ||
    hasBadSectorTrap ||
    hasCSSScramble ||
    hasAACSBusLock;

  const hasOpticalDiscDRM =
    hasSecuROM ||
    hasSafeDisc ||
    hasStarForce ||
    hasTages ||
    hasProtectDisc ||
    (isOpticalFilesystemOrMount &&
      (hasAnyOpticalSectorOrEncryptionFlag ||
        hasXCPDriver ||
        hasMediaMaxDriver ||
        hasKernelRootkitDriver));

  if (hasOpticalDiscDRM) {
    vectors.push('OPTICAL_DISC_SOFTWARE_DRM');
    if (hasSecuROM) addMechanism('SECUROM', 'SecuROM Optical Disc Software DRM');
    if (hasSafeDisc) addMechanism('SAFEDISC', 'SafeDisc (secdrv) Optical Disc Software DRM');
    if (hasStarForce) addMechanism('STARFORCE', 'StarForce Kernel Driver Disc DRM');
    if (hasTages) addMechanism('TAGES', 'Tagès Optical Disc Driver Protection');
    if (hasProtectDisc) addMechanism('PROTECTDISC', 'ProtectDisc Physical/Software DRM');
    if (hasATIPCheck) addMechanism('ATIP', 'Optical Disc ATIP Pre-Groove Authentication Check');
    if (hasSubchannelLock) addMechanism('SUBCH', 'Subchannel-Q Physical Topology Lock');
    if (hasBadSectorTrap) addMechanism('DPMTRAP', 'Bad-Sector / DPM Timing Anti-Copy Trap');
    if (hasCSSScramble) addMechanism('CSS', 'DVD Content Scramble System (CSS) Lock');
    if (hasAACSBusLock) addMechanism('AACS', 'Blu-ray AACS Bus Encryption Lock');
    if (Boolean(win.__SECURE_DISC__)) addMechanism('SECUREDISC', 'SecureDisc Sector Lock');
    if (Boolean(win.__SECTOR_VALIDATION__)) addMechanism('SECTORLOCK', 'Physical Bad-Sector Validation Check');
    if (Boolean(win.__DISC_ENCRYPTED__)) addMechanism('DISCENC', 'Encrypted Optical Disc Image Lock');
    if (Boolean(win.__DRM_DONGLE_ACTIVE__)) addMechanism('DONGLE', 'Hardware DRM Dongle Requirement');
  }

  // --- C. Counterfeit Nintendo Switch Physical Cartridge (Browser or Hardware Descriptor) ---
  const isSwitchHardwareSignal =
    physicalMedia.mediumType === 'CARTRIDGE' ||
    userAgent.includes('nintendo switch') ||
    Boolean(win.Nintendo) ||
    Boolean(win.nx) ||
    Boolean(win.__NINTENDO_CARTRIDGE__);

  const hasCartridgeDRMSignal =
    hasSectorFlag('CART_LOTCHECK_SIG', 'NX_XCI_CERT') ||
    href.includes('/switch_cart') ||
    href.includes('/gamecard') ||
    Boolean(win.__SWITCH_CARTRIDGE_DRM__) ||
    Boolean(win.__NX_CARD_ROM__) ||
    userAgent.includes('lotcheck');

  if (isSwitchHardwareSignal && hasCartridgeDRMSignal) {
    vectors.push('SWITCH_CARTRIDGE_DRM_LOCK');
    if (userAgent.includes('lotcheck') || hasSectorFlag('CART_LOTCHECK_SIG')) {
      addMechanism('LOTCHECK', 'Closed Switch Lotcheck Compliance DRM');
    }
    if (Boolean(win.__NX_CARD_ROM__) || hasSectorFlag('NX_XCI_CERT')) {
      addMechanism('NXROM', 'Encrypted NX Game Card ROM Lock');
    }
    if (Boolean(win.__SWITCH_CARTRIDGE_DRM__)) {
      addMechanism('CARTDRM', 'Switch Physical Cartridge DRM Flag');
    }
    if (href.includes('/gamecard') || href.includes('/switch_cart')) {
      addMechanism('GAMECARD', 'Counterfeit Switch Game Card Partition');
    }
  }

  // --- D. VHS Tape Analog Signal DRM ---
  const isVHSEnvironment =
    physicalMedia.mediumType === 'VHS_TAPE' ||
    href.includes('/vhs') ||
    href.includes('/vhs_tape') ||
    Boolean(win.__VHS_DATA_SESSION__);
  const hasVHSDRM =
    isVHSEnvironment &&
    (hasSectorFlag('MACROVISION_AGC', 'CGMS_A') ||
      Boolean(win.__MACROVISION_ACTIVE__) ||
      Boolean(win.__VHS_TAPE_DRM__) ||
      Boolean(win.__ANALOG_VIDEO_DRM__) ||
      Boolean(win.__CGMS_A_DRM__) ||
      userAgent.includes('macrovision') ||
      userAgent.includes('vhs_drm'));

  if (hasVHSDRM) {
    vectors.push('VHS_ANALOG_SIGNAL_DRM');
    if (hasSectorFlag('MACROVISION_AGC') || Boolean(win.__MACROVISION_ACTIVE__) || userAgent.includes('macrovision')) {
      addMechanism('MACROVISION', 'Macrovision Analog AGC Signal Scrambler');
    }
    if (hasSectorFlag('CGMS_A') || Boolean(win.__CGMS_A_DRM__)) {
      addMechanism('CGMSA', 'CGMS-A Analog Copy Generation Lock');
    }
    if (Boolean(win.__VHS_TAPE_DRM__) || Boolean(win.__ANALOG_VIDEO_DRM__) || userAgent.includes('vhs_drm')) {
      addMechanism('VHSLOCK', 'VHS Tape Analog Copy Protection');
    }
  }

  // --- E. Audio Cassette Data Scrambler DRM ---
  const isCassetteEnvironment =
    physicalMedia.mediumType === 'AUDIO_CASSETTE' ||
    href.includes('/cassette') ||
    href.includes('/datasette') ||
    href.includes('/tape_loader') ||
    Boolean(win.__CASSETTE_DATA_SESSION__);
  const hasCassetteDRM =
    isCassetteEnvironment &&
    (hasSectorFlag('FSK_SCRAMBLE') ||
      Boolean(win.__CASSETTE_DRM__) ||
      Boolean(win.__AUDIO_TONE_LOCK__) ||
      Boolean(win.__DATASSETTE_SCRAMBLER__) ||
      Boolean(win.__FSK_TONE_GATE__) ||
      userAgent.includes('datasette_drm') ||
      userAgent.includes('cassette_scrambler'));

  if (hasCassetteDRM) {
    vectors.push('CASSETTE_TONE_SCRAMBLER_DRM');
    if (hasSectorFlag('FSK_SCRAMBLE') || Boolean(win.__FSK_TONE_GATE__)) {
      addMechanism('FSK', 'FSK Audio Tone Gate DRM');
    }
    if (Boolean(win.__DATASSETTE_SCRAMBLER__) || userAgent.includes('datasette_drm')) {
      addMechanism('DATASETTE', 'Datasette Tape Loader Scrambler');
    }
    if (Boolean(win.__AUDIO_TONE_LOCK__) || Boolean(win.__CASSETTE_DRM__) || userAgent.includes('cassette_scrambler')) {
      addMechanism('CASSETTE', 'Audio Cassette Tone DRM Lock');
    }
  }

  // --- F. Digital Binary / Commercial Software DRM Wrapper (Never triggers on clean digital copies) ---
  const hasDigitalSoftwareDrmArtifact =
    physicalMedia.distributionSource === 'COMMERCIAL_STORE_DRM' ||
    hasDriver('denuvo', 'irdeto', 'arxan', 'vmprotect', 'themida', 'steam_drm', 'epic_drm');

  const hasDigitalBinaryDRM =
    Boolean(win.__DIGITAL_DOWNLOAD_DRM__) ||
    Boolean(win.__DRM_LOCKED_BINARY__) ||
    Boolean(win.__CLOSED_STORE_LOCK__) ||
    Boolean(win.__STORE_RECEIPT_REQUIRED__) ||
    Boolean(win.__DENUVO_ACTIVE__) ||
    Boolean(win.__IRDETO_DRM__) ||
    Boolean(win.__ARXAN_DRM__) ||
    Boolean(win.__VMPROTECT_DRM__) ||
    Boolean(win.__THEMIDA_DRM__) ||
    hasDigitalSoftwareDrmArtifact ||
    userAgent.includes('ms-appx') ||
    userAgent.includes('steam_drm') ||
    userAgent.includes('epic_drm') ||
    userAgent.includes('drm_wrapper') ||
    userAgent.includes('denuvo-drm') ||
    userAgent.includes('irdeto-drm') ||
    userAgent.includes('arxan-drm') ||
    href.startsWith('ms-appx://') ||
    href.startsWith('ms-appx-web://');

  if (hasDigitalBinaryDRM) {
    vectors.push('DIGITAL_WRAPPER_DRM_LOCK');
    if (Boolean(win.__DENUVO_ACTIVE__) || hasDriver('denuvo') || userAgent.includes('denuvo-drm')) {
      addMechanism('DENUVO', 'Denuvo Anti-Tamper Software DRM');
    }
    if (Boolean(win.__IRDETO_DRM__) || hasDriver('irdeto') || userAgent.includes('irdeto-drm')) {
      addMechanism('IRDETO', 'Irdeto Software DRM Wrapper');
    }
    if (Boolean(win.__ARXAN_DRM__) || hasDriver('arxan') || userAgent.includes('arxan-drm')) {
      addMechanism('ARXAN', 'Arxan Software DRM Shield');
    }
    if (Boolean(win.__VMPROTECT_DRM__) || Boolean(win.__THEMIDA_DRM__) || hasDriver('vmprotect', 'themida')) {
      addMechanism('OBFUSCATOR', 'Commercial Software DRM Packer (VMProtect / Themida)');
    }
    if (userAgent.includes('ms-appx') || href.startsWith('ms-appx://') || href.startsWith('ms-appx-web://')) {
      addMechanism('APPX', 'Closed Microsoft Store AppX DRM Container');
    }
    if (userAgent.includes('steam_drm') || hasDriver('steam_drm')) {
      addMechanism('STEAMDLL', 'Commercial Steam DRM Stub Wrapper');
    }
    if (userAgent.includes('epic_drm') || hasDriver('epic_drm')) {
      addMechanism('EPICDRM', 'Commercial Epic DRM Wrapper');
    }
    if (
      Boolean(win.__DIGITAL_DOWNLOAD_DRM__) ||
      Boolean(win.__DRM_LOCKED_BINARY__) ||
      Boolean(win.__CLOSED_STORE_LOCK__) ||
      Boolean(win.__STORE_RECEIPT_REQUIRED__) ||
      physicalMedia.distributionSource === 'COMMERCIAL_STORE_DRM'
    ) {
      addMechanism('DIGILOCK', 'Digital Download Unauthorized DRM Lock');
    }
  }

  // --- G. Server-Side Cloud License Wall ---
  const hasServerDRM =
    Boolean(win.__SERVER_DRM__) ||
    Boolean(win.__CLOUD_LICENSE_SERVER__) ||
    Boolean(win.__REMOTE_AUTH_WALL__) ||
    Boolean(win.__LICENSE_GATE__) ||
    href.includes('license_check=true') ||
    href.includes('cloud_drm=active');

  if (hasServerDRM) {
    vectors.push('SERVER_CLOUD_LICENSE_WALL');
    if (Boolean(win.__CLOUD_LICENSE_SERVER__) || href.includes('cloud_drm=active')) {
      addMechanism('CLOUD', 'Cloud License Verification Server');
    } else if (Boolean(win.__REMOTE_AUTH_WALL__)) {
      addMechanism('AUTHWALL', 'Remote DRM Authentication Wall');
    } else {
      addMechanism('LICENSE', 'Server-Side License Check Gate');
    }
  }

  // --- H. Closed Proprietary Console Native Wrapper ---
  const isNintendoNativeOnly =
    Boolean(win.Nintendo) ||
    Boolean(win.nx) ||
    Boolean(win.webkit?.messageHandlers?.nintendo) ||
    (userAgent.includes('nintendo switch') && !userAgent.includes('mozilla'));
  const isPlayStationNative =
    Boolean(win.PlayStation) ||
    Boolean(win.psn) ||
    Boolean(win.webkit?.messageHandlers?.playstation) ||
    (userAgent.includes('playstation') && !userAgent.includes('mozilla'));
  const isXboxNative = Boolean(win.Xbox) || Boolean(win.Windows?.Xbox);

  const isAuthorizedHomebrew = evaluateHomebrewOrModdedConsole(snapshot).isHomebrew;

  if (
    !isAuthorizedHomebrew &&
    !hasCartridgeDRMSignal &&
    (isNintendoNativeOnly || isPlayStationNative || isXboxNative)
  ) {
    vectors.push('CLOSED_CONSOLE_SDK_LOCK');
    if (isPlayStationNative) addMechanism('PSN', 'PlayStation Native SDK DRM');
    else if (isXboxNative) addMechanism('XBOX', 'Xbox Native Store DRM');
    else addMechanism('NINTENDO', 'Nintendo Native Console SDK DRM');
  }

  // --- I. Active EME / CDM MediaKey Session (Widevine / PlayReady / FairPlay) ---
  const hasForcedEMESession =
    Boolean(win.__ACTIVE_EME_KEY_SESSION__) ||
    Boolean(win.__DRM_CDM_ACTIVE__) ||
    Boolean(win.__WIDEVINE_LOCK__) ||
    Boolean(win.__PLAYREADY_LOCK__) ||
    Boolean(win.__FAIRPLAY_LOCK__) ||
    Boolean(win.__FORCED_MEDIA_KEYS__) ||
    userAgent.includes('widevine-drm-wrapper') ||
    userAgent.includes('playready-drm-wrapper') ||
    href.includes('drm_cdm=active');

  if (hasForcedEMESession) {
    vectors.push('EME_FORCED_KEY_SESSION');
    if (Boolean(win.__WIDEVINE_LOCK__) || userAgent.includes('widevine-drm-wrapper')) {
      addMechanism('WIDEVINE', 'Forced Widevine CDM Session');
    } else if (Boolean(win.__PLAYREADY_LOCK__) || userAgent.includes('playready-drm-wrapper')) {
      addMechanism('PLAYREADY', 'Forced PlayReady CDM Session');
    } else if (Boolean(win.__FAIRPLAY_LOCK__)) {
      addMechanism('FAIRPLAY', 'Forced FairPlay CDM Session');
    } else {
      addMechanism('EME', 'Forced Browser EME Key Session');
    }
  }

  // --- J. HDCP Hardware Display Output Restriction ---
  const hasHDCPLock =
    Boolean(win.__HDCP_REQUIRED__) ||
    Boolean(win.__HDCP_OUTPUT_PROTECTION__) ||
    Boolean(win.__OUTPUT_PROTECTION_ACTIVE__) ||
    href.includes('hdcp_lock=true');

  if (hasHDCPLock) {
    vectors.push('HDCP_OUTPUT_ENFORCEMENT');
    addMechanism('HDCP', 'HDCP Display Output Copy Restriction');
  }

  // --- K. Hardware Attestation / TPM DRM Gate ---
  const hasHardwareAttestationDRM =
    Boolean(win.__TPM_DRM_GATE__) ||
    Boolean(win.__HARDWARE_ATTESTATION_LOCK__) ||
    Boolean(win.__PLAY_INTEGRITY_DRM__) ||
    Boolean(win.__SAFETYNET_DRM_LOCK__) ||
    Boolean(win.__FAIRPLAY_SIGNING_LOCK__);

  if (hasHardwareAttestationDRM) {
    vectors.push('TPM_HARDWARE_ATTESTATION_LOCK');
    addMechanism('TPM', 'Hardware Attestation / TPM DRM Gate');
  }

  // --- L. Encrypted Commercial DRM Media Container Wrapper ---
  const hasEncryptedContainer =
    Boolean(win.__ENCRYPTED_ARCHIVE_DRM__) ||
    Boolean(win.__DRM_MEDIA_CONTAINER__) ||
    Boolean(win.__ANTI_TAMPER_DRM_GATE__) ||
    userAgent.includes('denuvo-drm') ||
    userAgent.includes('irdeto-drm') ||
    userAgent.includes('arxan-drm');

  if (hasEncryptedContainer) {
    vectors.push('ENCRYPTED_MEDIA_CONTAINER_WRAPPER');
    addMechanism('CONTAINER', 'Encrypted Commercial Media DRM Container');
  }

  // --- M. Closed Storefront Receipt / Commercial DRM Container ---
  const hasClosedStoreContainer =
    Boolean(win.__STORE_ENTITLEMENT_LOCK__) ||
    Boolean(win.__COMMERCIAL_LICENSE_BUNDLE__) ||
    userAgent.includes('ms-store-drm') ||
    userAgent.includes('steam-appid-drm') ||
    userAgent.includes('nintendo-lotcheck-drm');

  if (hasClosedStoreContainer) {
    vectors.push('CLOSED_STORE_RECEIPT_CONTAINER');
    addMechanism('STORE', 'Closed Storefront Receipt Entitlement Lock');
  }

  // --- N. Active GPL v3+ Attribution Stripping or Permissive (Apache-2.0 / MIT) Substitution ---
  const hasPermissiveLicenseSwap =
    Boolean(win.__APACHE_LICENSE_SWAP__) ||
    Boolean(win.__MIT_LICENSE_SWAP__) ||
    Boolean(win.__PERMISSIVE_LICENSE_SWAP__);

  const hasStrippedSpdxHeader = physicalMedia.licenseSpdxPresent === false;

  const hasGPLStripHijack =
    hasPermissiveLicenseSwap ||
    hasStrippedSpdxHeader ||
    (Boolean(win.__GPL_STRIPPED_BY_WRAPPER__) &&
      (vectors.length > 0 ||
        Boolean(win.__COMMERCIAL_PAYWALL__) ||
        Boolean(win.__PROPRIETARY_REBRAND_LOCK__)));

  if (hasGPLStripHijack) {
    vectors.push('LICENSE_STRIPPING_HIJACK');
    if (hasPermissiveLicenseSwap) {
      addMechanism('LICSWAP', 'Unauthorized Permissive License Substitution (Apache-2.0 / MIT Over GPL v3+)');
    } else {
      addMechanism('GPLSTRIP', 'GNU GPL v3+ SPDX Attribution Stripped or Doctored');
    }
  }

  const isUnauthorizedDRMMedia = vectors.length > 0;
  if (!isUnauthorizedDRMMedia) {
    return {
      fingerprintId: 'NONE',
      watermarkFingerprintTag: 'DRM-FREE',
      activeDRMVectors: [],
      activeVectorLabels: [],
      physicalMediaTrace: {
        ...CLEAN_PHYSICAL_TRACE,
        filesystemDetected:
          physicalMedia.filesystemType !== 'UNKNOWN'
            ? physicalMedia.filesystemType
            : 'STANDARD',
        evaluatedWithoutBrowser: !hasBrowserGlobals,
      },
      passiveBrowserCapabilitiesPreserved: true,
      playerPrivacyProtected: true,
      isUnauthorizedDRMMedia: false,
      isLegitimateOpenForkSafe: true,
    };
  }

  let mediaClass: PhysicalOrDigitalMediaClass = 'ACTIVE_DRM_MEDIA';
  let carrierChannel = !hasBrowserGlobals ? 'native-media-runtime' : 'software-media-lock';

  if (vectors.includes('SWITCH_CARTRIDGE_DRM_LOCK')) {
    mediaClass = 'SWITCH_CARTRIDGE';
    carrierChannel = href.includes('/gamecard')
      ? 'nx-gamecard-mount'
      : href.includes('/switch_cart')
      ? 'nx-switch-cart-slot'
      : 'nx-cartridge-rom';
  } else if (vectors.includes('OPTICAL_DISC_SOFTWARE_DRM')) {
    mediaClass = 'OPTICAL_DISC';
    if (physicalMedia.filesystemType !== 'UNKNOWN') {
      carrierChannel = `optical-${physicalMedia.filesystemType.toLowerCase()}-disc`;
    } else if (href.includes('bluray') || href.includes('bdrom')) {
      carrierChannel = 'optical-bluray-disc';
    } else if (href.includes('dvd')) {
      carrierChannel = 'optical-dvd-disc';
    } else if (href.includes('cdrom')) {
      carrierChannel = 'optical-cdrom-disc';
    } else {
      carrierChannel = 'optical-disc-drive';
    }
  } else if (vectors.includes('VHS_ANALOG_SIGNAL_DRM')) {
    mediaClass = 'VHS_TAPE';
    carrierChannel = 'analog-vhs-tape';
  } else if (vectors.includes('CASSETTE_TONE_SCRAMBLER_DRM')) {
    mediaClass = 'AUDIO_CASSETTE';
    carrierChannel = 'magnetic-audio-cassette';
  } else if (vectors.includes('DIGITAL_WRAPPER_DRM_LOCK')) {
    mediaClass = 'DIGITAL_BINARY_WRAPPER';
    carrierChannel = !hasBrowserGlobals
      ? 'standalone-digital-package'
      : 'digital-download-package';
  } else if (vectors.includes('SERVER_CLOUD_LICENSE_WALL')) {
    mediaClass = 'SERVER_LICENSE_WALL';
    carrierChannel = 'remote-license-server';
  } else if (vectors.includes('CLOSED_CONSOLE_SDK_LOCK')) {
    mediaClass = 'CLOSED_CONSOLE_SDK';
    carrierChannel = 'proprietary-console-shell';
  }

  const subtypeCode = mechanismCodes[0] ?? 'DRM';
  const fingerprintId = buildUniqueFingerprintId(
    mediaClass,
    subtypeCode,
    vectors,
    mechanismCodes
  );
  const watermarkFingerprintTag = buildWatermarkTag(fingerprintId);
  const activeVectorLabels = vectors.map((id) => DRM_VECTOR_SPECS[id].label);
  const softwareDrmBlocked =
    vectors.includes('SOFTWARE_ROOTKIT_DRM_SHIM') ||
    vectors.includes('OPTICAL_DISC_SOFTWARE_DRM') ||
    vectors.includes('DIGITAL_WRAPPER_DRM_LOCK') ||
    vectors.includes('EME_FORCED_KEY_SESSION') ||
    vectors.includes('ENCRYPTED_MEDIA_CONTAINER_WRAPPER');

  const filesystemDetected =
    physicalMedia.filesystemType !== 'UNKNOWN' ? physicalMedia.filesystemType : 'STANDARD';

  const consumerReportSummary =
    `Trace ID: ${fingerprintId} | Medium: ${MEDIA_CLASS_LABELS[mediaClass]} ` +
    `(${carrierChannel}, FS=${filesystemDetected}, BrowserPresent=${hasBrowserGlobals}) | ` +
    `Detected DRM: ${lockMechanisms.join(', ')}`;

  const physicalMediaTrace: PhysicalMediaTraceReport = {
    mediaClass,
    mediaClassCode: MEDIA_CLASS_CODES[mediaClass],
    mediumLabel: MEDIA_CLASS_LABELS[mediaClass],
    subtypeCode,
    carrierChannel,
    filesystemDetected,
    lockMechanisms,
    mechanismCodes,
    softwareDrmBlocked,
    evaluatedWithoutBrowser: !hasBrowserGlobals,
    consumerReportSummary,
  };

  return {
    fingerprintId,
    watermarkFingerprintTag,
    activeDRMVectors: vectors,
    activeVectorLabels,
    physicalMediaTrace,
    detectedSignature: `${lockMechanisms[0] ?? activeVectorLabels[0]} [${fingerprintId}]`,
    passiveBrowserCapabilitiesPreserved: true,
    playerPrivacyProtected: true,
    isUnauthorizedDRMMedia: true,
    isLegitimateOpenForkSafe: false,
  };
}
