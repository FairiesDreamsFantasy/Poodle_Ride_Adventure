/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Environment/RuntimeSnapshot.ts
 *
 * Zero-Fingerprinting Runtime & Physical-Media Snapshot Capture.
 *
 * Scientific Design:
 * - Physical optical discs, writable CD-R/DVD-R/BD-R discs, OEM open-source
 *   disc pressings, cartridges, tapes, and native digital builds do NOT require
 *   a web browser.
 * - Explicitly models legitimate OEM homebrew/open-source discs (`protectionSkipped`),
 *   special open-source disc manufacturers, and all user-writable optical disc formats
 *   so they are NEVER falsely affected.
 * - Zero player/device PII: never touches WebGL, canvas readback, AudioContext,
 *   cookies, fonts, IP addresses, or hardware serials.
 */

export type PhysicalMediumKind =
  | 'OPTICAL_DISC'
  | 'CARTRIDGE'
  | 'VHS_TAPE'
  | 'AUDIO_CASSETTE'
  | 'DIGITAL_PACKAGE'
  | 'UNKNOWN';

export type FilesystemFormat =
  | 'ISO9660'
  | 'UDF'
  | 'CDFS'
  | 'ROCKRIDGE'
  | 'JOLIET'
  | 'FAT32'
  | 'EXT4'
  | 'NTFS'
  | 'APFS'
  | 'EXFAT'
  | 'UNKNOWN';

export type DiscMediaForm =
  | 'PRESSED_ROM'
  | 'CD_R'
  | 'CD_RW'
  | 'DVD_R'
  | 'DVD_PLUS_R'
  | 'DVD_RW'
  | 'DVD_PLUS_RW'
  | 'DVD_RAM'
  | 'BD_R'
  | 'BD_RE'
  | 'M_DISC'
  | 'OEM_OPEN_SOURCE_PRESSING'
  | 'UNKNOWN';

export type LegitimateOrStoreDistributionSource =
  | 'OFFICIAL_WEB'
  | 'ITCH_IO'
  | 'ARCHIVE_ORG'
  | 'GIT_REPO'
  | 'LOCAL_ARCHIVE'
  | 'DRM_FREE_DISC_BACKUP'
  | 'OEM_HOMEBREW_DISC'
  | 'WRITABLE_OPTICAL_DISC'
  | 'APPIMAGE'
  | 'FLATPAK'
  | 'SNAP'
  | 'DMG'
  | 'ZIP'
  | 'COMMERCIAL_STORE_DRM'
  | 'UNKNOWN';

export interface PhysicalMediaDescriptor {
  readonly mediumType?: PhysicalMediumKind;
  readonly filesystemType?: FilesystemFormat;
  readonly discMediaForm?: DiscMediaForm;
  readonly volumeLabel?: string;
  readonly oemDiscManufacturer?: string;
  readonly protectionSkipped?: boolean;
  readonly autorunTarget?: string;
  readonly driverOrFilterNames?: readonly string[];
  readonly sectorVerificationFlags?: readonly string[];
  readonly distributionSource?: LegitimateOrStoreDistributionSource;
  readonly licenseSpdxPresent?: boolean;
}

export interface NormalizedPhysicalMediaSnapshot {
  readonly hasPhysicalMediaSignals: boolean;
  readonly mediumType: PhysicalMediumKind;
  readonly filesystemType: FilesystemFormat;
  readonly discMediaForm: DiscMediaForm;
  readonly volumeLabel: string;
  readonly oemDiscManufacturer: string;
  readonly protectionSkipped: boolean;
  readonly isWritableOpticalMedia: boolean;
  readonly isLegitOemHomebrewDisc: boolean;
  readonly autorunTarget: string;
  readonly driverOrFilterNames: readonly string[];
  readonly sectorVerificationFlags: readonly string[];
  readonly distributionSource: LegitimateOrStoreDistributionSource;
  readonly licenseSpdxPresent: boolean;
}

export interface CopyleftRuntimeSnapshot {
  readonly hasBrowserGlobals: boolean;
  readonly userAgent: string;
  readonly platform: string;
  readonly href: string;
  readonly protocol: string;
  readonly hostname: string;
  /** Unified host record (`window` merged over `globalThis`), available even without a browser. */
  readonly win: Record<string, any>;
  readonly runtimeHost: Record<string, any>;
  readonly physicalMedia: NormalizedPhysicalMediaSnapshot;
}

const WRITABLE_DISC_FORMS = new Set<DiscMediaForm>([
  'CD_R',
  'CD_RW',
  'DVD_R',
  'DVD_PLUS_R',
  'DVD_RW',
  'DVD_PLUS_RW',
  'DVD_RAM',
  'BD_R',
  'BD_RE',
  'M_DISC',
]);

function normalizePhysicalMedia(
  explicit?: PhysicalMediaDescriptor,
  hostObj?: Record<string, any>
): NormalizedPhysicalMediaSnapshot {
  const hostDescriptor = (hostObj?.__FDF_PHYSICAL_MEDIA__ ?? undefined) as
    | PhysicalMediaDescriptor
    | undefined;
  const src: PhysicalMediaDescriptor = {
    ...hostDescriptor,
    ...explicit,
  };

  const discMediaForm: DiscMediaForm = src.discMediaForm ?? 'UNKNOWN';
  const distributionSource: LegitimateOrStoreDistributionSource =
    src.distributionSource ?? 'UNKNOWN';
  const oemDiscManufacturer =
    typeof src.oemDiscManufacturer === 'string' ? src.oemDiscManufacturer.trim() : '';
  const protectionSkipped = Boolean(src.protectionSkipped);

  const isWritableOpticalMedia =
    WRITABLE_DISC_FORMS.has(discMediaForm) ||
    distributionSource === 'WRITABLE_OPTICAL_DISC' ||
    distributionSource === 'DRM_FREE_DISC_BACKUP';

  const isLegitOemHomebrewDisc =
    distributionSource === 'OEM_HOMEBREW_DISC' ||
    discMediaForm === 'OEM_OPEN_SOURCE_PRESSING' ||
    (protectionSkipped && oemDiscManufacturer.length > 0);

  const hasSignals = Boolean(
    explicit ||
      hostDescriptor ||
      src.mediumType ||
      src.filesystemType ||
      src.discMediaForm ||
      src.volumeLabel ||
      src.oemDiscManufacturer ||
      src.protectionSkipped ||
      src.autorunTarget ||
      (src.driverOrFilterNames && src.driverOrFilterNames.length > 0) ||
      (src.sectorVerificationFlags && src.sectorVerificationFlags.length > 0)
  );

  return {
    hasPhysicalMediaSignals: hasSignals,
    mediumType: src.mediumType ?? 'UNKNOWN',
    filesystemType: src.filesystemType ?? 'UNKNOWN',
    discMediaForm,
    volumeLabel: typeof src.volumeLabel === 'string' ? src.volumeLabel.trim() : '',
    oemDiscManufacturer,
    protectionSkipped,
    isWritableOpticalMedia,
    isLegitOemHomebrewDisc,
    autorunTarget:
      typeof src.autorunTarget === 'string' ? src.autorunTarget.trim().toLowerCase() : '',
    driverOrFilterNames: Array.isArray(src.driverOrFilterNames)
      ? src.driverOrFilterNames
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim().toLowerCase())
      : [],
    sectorVerificationFlags: Array.isArray(src.sectorVerificationFlags)
      ? src.sectorVerificationFlags
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim().toUpperCase())
      : [],
    distributionSource,
    licenseSpdxPresent: src.licenseSpdxPresent ?? true,
  };
}

/**
 * Captures a normalized, read-only runtime + physical-media snapshot without
 * invoking any browser fingerprinting APIs, and without requiring a web browser.
 */
export function captureRuntimeSnapshot(
  mediaContext?: PhysicalMediaDescriptor
): CopyleftRuntimeSnapshot {
  const gHost = (typeof globalThis !== 'undefined' ? globalThis : {}) as Record<string, any>;
  const hasBrowserGlobals = typeof window !== 'undefined' && typeof navigator !== 'undefined';

  if (!hasBrowserGlobals) {
    return {
      hasBrowserGlobals: false,
      userAgent: '',
      platform:
        typeof process !== 'undefined' && typeof process.platform === 'string'
          ? process.platform.toLowerCase()
          : '',
      href: '',
      protocol: '',
      hostname: '',
      win: gHost,
      runtimeHost: gHost,
      physicalMedia: normalizePhysicalMedia(mediaContext, gHost),
    };
  }

  const win = window as unknown as Record<string, any>;
  const mergedWin: Record<string, any> = { ...gHost, ...win };
  const userAgent =
    typeof navigator.userAgent === 'string' ? navigator.userAgent.toLowerCase() : '';
  const platform =
    typeof navigator.platform === 'string' ? navigator.platform.toLowerCase() : '';
  const loc = window.location;
  const href = loc && typeof loc.href === 'string' ? loc.href.toLowerCase() : '';
  const protocol =
    loc && typeof loc.protocol === 'string' ? loc.protocol.toLowerCase() : '';

  let hostname = '';
  if (loc && typeof loc.hostname === 'string' && loc.hostname.length > 0) {
    hostname = loc.hostname.toLowerCase();
  } else if (href) {
    try {
      hostname = new URL(href).hostname.toLowerCase();
    } catch {
      hostname = '';
    }
  }

  return {
    hasBrowserGlobals: true,
    userAgent,
    platform,
    href,
    protocol,
    hostname,
    win: mergedWin,
    runtimeHost: gHost,
    physicalMedia: normalizePhysicalMedia(mediaContext, mergedWin),
  };
}
