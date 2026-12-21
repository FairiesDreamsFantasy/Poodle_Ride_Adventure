/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Firmware_And_BIOS/FirmwareBiosRegistry.ts
 *
 * Scientific Firmware & BIOS Compatibility Registry for GNU GPL v3 Hardware Freedom.
 * Guarantees full support across:
 *  1. Legacy BIOS (IBM PC BIOS, Phoenix, Award, AMI Classic, CSM, DOS INT 10h/13h)
 *  2. Open-Source BIOS / Firmware (Coreboot, Libreboot, Canoeboot, SeaBIOS, Dasharo,
 *     Heads, System76 Open Firmware, LinuxBoot, U-Boot, TianoCore EDK II / OVMF,
 *     OpenBIOS, OpenFirmware IEEE 1275, Petitboot, Tow-Boot, Slim Bootloader, oreboot)
 *  3. Modern UEFI (UEFI 2.x, EDK II, ARM SBBR/EBBR, standard desktop/laptop UEFI)
 *  4. Custom BIOS (user-flashed custom BIOS, modded UEFI, community ROMs, CFW bootloaders)
 *  5. Other / Unreported BIOS types (fail-open guarantee — standard browsers intentionally
 *     do not expose raw hardware firmware for privacy, and are always fully permitted).
 */

import { CopyleftRuntimeSnapshot } from '../Environment';

export type FirmwareBiosCategory =
  | 'LEGACY_BIOS'
  | 'OPEN_SOURCE_BIOS'
  | 'MODERN_UEFI'
  | 'CUSTOM_BIOS'
  | 'OTHER_OR_UNREPORTED_BIOS';

export interface FirmwareBiosProfile {
  readonly id: string;
  readonly label: string;
  readonly category: FirmwareBiosCategory;
  readonly isOpenSourceFirmware: boolean;
  readonly tokens: readonly string[];
  readonly windowGlobals?: readonly string[];
}

export interface FirmwareBiosAssessment {
  readonly category: FirmwareBiosCategory;
  readonly profileId: string;
  readonly profileLabel: string;
  readonly isOpenSourceFirmware: boolean;
  readonly isSupported: true;
  readonly hardwareFreedomPreserved: true;
}

export const SUPPORTED_FIRMWARE_BIOS_PROFILES: readonly FirmwareBiosProfile[] = [
  // 1. Open-Source BIOS & Libre Firmware
  {
    id: 'coreboot_libreboot',
    label: 'Open-Source BIOS (Coreboot / Libreboot / Canoeboot / Dasharo / Heads / System76 Open)',
    category: 'OPEN_SOURCE_BIOS',
    isOpenSourceFirmware: true,
    tokens: [
      'coreboot',
      'libreboot',
      'canoeboot',
      'dasharo',
      'heads-firmware',
      'system76-open',
      'linuxboot',
      'oreboot',
      'slimbootloader',
    ],
    windowGlobals: ['__COREBOOT_FIRMWARE__', '__LIBREBOOT_FIRMWARE__', '__OPEN_SOURCE_BIOS__'],
  },
  {
    id: 'seabios_uboot_openfirmware',
    label: 'Open-Source Firmware (SeaBIOS / U-Boot / TianoCore EDK II / OVMF / OpenBIOS / OpenFirmware / Petitboot / Tow-Boot)',
    category: 'OPEN_SOURCE_BIOS',
    isOpenSourceFirmware: true,
    tokens: [
      'seabios',
      'u-boot',
      'uboot',
      'tianocore',
      'edk2',
      'ovmf',
      'openbios',
      'openfirmware',
      'petitboot',
      'tow-boot',
      'qemu-bios',
    ],
    windowGlobals: ['__SEABIOS_FIRMWARE__', '__UBOOT_FIRMWARE__', '__TIANOCORE_OVMF__'],
  },

  // 2. Custom & User-Modified BIOS / Bootloaders
  {
    id: 'custom_bios',
    label: 'Custom / User-Modified BIOS & Community Bootloader',
    category: 'CUSTOM_BIOS',
    isOpenSourceFirmware: false,
    tokens: [
      'custom-bios',
      'custom_bios',
      'custombios',
      'modded-bios',
      'modded-uefi',
      'custom-uefi',
      'custom-firmware',
      'hekate',
      'cerbios',
      'boot9strap',
    ],
    windowGlobals: ['__CUSTOM_BIOS__', '__CUSTOM_FIRMWARE__'],
  },

  // 3. Legacy BIOS (16-bit / CSM / Classic PC BIOS)
  {
    id: 'legacy_bios',
    label: 'Legacy BIOS (PC-Compatible / Award / Phoenix / AMI / CSM / DOS Legacy Boot)',
    category: 'LEGACY_BIOS',
    isOpenSourceFirmware: false,
    tokens: [
      'legacy-bios',
      'legacy_bios',
      'legacybios',
      'award-bios',
      'phoenix-bios',
      'ami-bios',
      'csm-boot',
      'int13-bios',
      'freedos',
      'dosbox',
      'dosemu',
    ],
    windowGlobals: ['__LEGACY_BIOS__'],
  },

  // 4. Modern UEFI
  {
    id: 'modern_uefi',
    label: 'Modern UEFI (UEFI 2.x / EFI / ARM SBBR-EBBR)',
    category: 'MODERN_UEFI',
    isOpenSourceFirmware: false,
    tokens: ['uefi', 'efi-boot', 'sbbr', 'ebbr', 'insyde-uefi', 'aptio'],
    windowGlobals: ['__MODERN_UEFI__', '__UEFI_FIRMWARE__'],
  },
] as const;

/**
 * Classifies firmware/BIOS type purely from optional non-invasive signals or
 * explicit platform hints. Guarantees `isSupported: true` across Legacy BIOS,
 * Open-Source BIOS, Modern UEFI, Custom BIOS, and all other/unreported BIOS types.
 */
export function assessFirmwareAndBIOS(
  snapshot: CopyleftRuntimeSnapshot
): FirmwareBiosAssessment {
  const { userAgent, platform, win } = snapshot;
  const explicitBiosHint =
    typeof win.__BIOS_TYPE__ === 'string'
      ? win.__BIOS_TYPE__.toLowerCase()
      : typeof win.__FIRMWARE_TYPE__ === 'string'
      ? win.__FIRMWARE_TYPE__.toLowerCase()
      : '';

  const signal = `${explicitBiosHint} ${userAgent} ${platform}`.toLowerCase();

  for (const profile of SUPPORTED_FIRMWARE_BIOS_PROFILES) {
    const matchedToken = profile.tokens.some((token) => signal.includes(token));
    const matchedGlobal =
      profile.windowGlobals?.some((key) => Boolean(win[key])) ?? false;

    if (matchedToken || matchedGlobal) {
      return {
        category: profile.category,
        profileId: profile.id,
        profileLabel: profile.label,
        isOpenSourceFirmware: profile.isOpenSourceFirmware,
        isSupported: true,
        hardwareFreedomPreserved: true,
      };
    }
  }

  return {
    category: 'OTHER_OR_UNREPORTED_BIOS',
    profileId: 'other_or_unreported_bios',
    profileLabel: 'Other / Standard Unreported BIOS or Firmware (Fail-Open Supported)',
    isOpenSourceFirmware: false,
    isSupported: true,
    hardwareFreedomPreserved: true,
  };
}

/** Universal fail-open firmware support check across all BIOS/UEFI classes. */
export const isSupportedFirmwareOrBIOS = (): boolean => true;
