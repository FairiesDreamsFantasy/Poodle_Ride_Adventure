/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Browsers_And_OS/OEM_Open_Systems/index.ts
 *
 * Scientific Registry & Evaluator for Open-Source OEM Pre-Installed Machines.
 * Supports desktop, laptop, mini-PC, and SBC hardware shipping with pre-installed
 * open-source operating systems (FreeDOS, Linux Mint, Pop!_OS / System76, TUXEDO OS,
 * Ubuntu/Debian/Fedora OEM, elementary OS, Zorin OS, Manjaro, MX Linux, Trisquel,
 * Guix, PureOS, Raspberry Pi OS, ReactOS, BSD, Haiku) while remaining strictly
 * DRM-free under GNU GPL v3.
 */

import { CopyleftRuntimeSnapshot } from '../../Environment';
import { isDOSOfflineDrivePath, isFreeDOSOrDOS } from '../Supported_OSs/FreeDOS';

export interface OpenOEMProfile {
  readonly id: string;
  readonly label: string;
  readonly osFamily: 'FreeDOS' | 'Linux' | 'BSD' | 'Haiku' | 'ReactOS';
  readonly tokens: readonly string[];
}

export interface OpenOEMAssessment {
  readonly isOpenOEMInstall: boolean;
  readonly matchedProfileId?: string;
  readonly matchedProfileLabel?: string;
  readonly osFamily?: OpenOEMProfile['osFamily'];
  readonly detectedOEMPath: boolean;
  readonly isDRMFreeOEMEligible: boolean;
}

export const OPEN_OEM_OS_PROFILES: readonly OpenOEMProfile[] = [
  {
    id: 'freedos_oem',
    label: 'FreeDOS Pre-Installed OEM PC',
    osFamily: 'FreeDOS',
    tokens: ['freedos', 'fdos', 'freedos-oem', 'dos-oem'],
  },
  {
    id: 'linux_mint_oem',
    label: 'Linux Mint OEM System (Mint / MintBox)',
    osFamily: 'Linux',
    tokens: ['linuxmint', 'linux mint', 'mintbox'],
  },
  {
    id: 'system76_pop_os_oem',
    label: 'System76 / Pop!_OS OEM System',
    osFamily: 'Linux',
    tokens: ['pop!_os', 'pop_os', 'popos', 'system76'],
  },
  {
    id: 'tuxedo_os_oem',
    label: 'TUXEDO OS / TUXEDO Computers OEM System',
    osFamily: 'Linux',
    tokens: ['tuxedo'],
  },
  {
    id: 'ubuntu_debian_fedora_oem',
    label: 'Ubuntu / Debian / Fedora Linux OEM (Slimbook / Star Labs / Framework / Dell / Lenovo)',
    osFamily: 'Linux',
    tokens: ['ubuntu', 'kubuntu', 'xubuntu', 'lubuntu', 'debian', 'fedora', 'slimbook', 'starlabs', 'framework'],
  },
  {
    id: 'community_linux_oem',
    label: 'Community Linux OEM (elementary / Zorin / Manjaro / MX / EndeavourOS / Bazzite / Nobara / openSUSE)',
    osFamily: 'Linux',
    tokens: ['elementary', 'zorin', 'manjaro', 'mxlinux', 'mx linux', 'endeavouros', 'bazzite', 'nobara', 'chimeraos', 'cachyos', 'opensuse', 'voidlinux', 'slackware', 'nixos'],
  },
  {
    id: 'fsf_free_distro_oem',
    label: 'FSF-Endorsed Fully Free Linux OEM (Trisquel / GNU Guix / Parabola / PureOS / Librem)',
    osFamily: 'Linux',
    tokens: ['trisquel', 'guix', 'parabola', 'pureos', 'librem', 'hyperbola'],
  },
  {
    id: 'sbc_linux_oem',
    label: 'ARM SBC Linux OEM (Raspberry Pi OS / Pine64 / Armbian)',
    osFamily: 'Linux',
    tokens: ['raspbian', 'raspberry pi', 'pine64', 'pinebook', 'armbian', 'postmarketos'],
  },
  {
    id: 'bsd_oem',
    label: 'BSD Pre-Installed Open System (FreeBSD / OpenBSD / NetBSD / GhostBSD)',
    osFamily: 'BSD',
    tokens: ['freebsd', 'openbsd', 'netbsd', 'dragonfly', 'ghostbsd'],
  },
  {
    id: 'haiku_oem',
    label: 'Haiku OS Open System',
    osFamily: 'Haiku',
    tokens: ['haiku'],
  },
  {
    id: 'reactos_oem',
    label: 'ReactOS Open-Source Windows-Compatible System',
    osFamily: 'ReactOS',
    tokens: ['reactos'],
  },
] as const;

const OPEN_OEM_PREINSTALL_PATH_PATTERNS: readonly RegExp[] = [
  /\/oem\//i,
  /\/usr\/share\/games\//i,
  /\/usr\/local\/games\//i,
  /\/opt\/poodle/i,
  /\/opt\/fdf/i,
  /\/var\/lib\/flatpak\//i,
  /\/snap\//i,
  /file:\/{2,3}[a-z]:[\\/](?:freedos|oem|games|dos)[\\/]/i,
];

/**
 * Evaluates whether the runtime is an open-source OEM pre-installed machine
 * (e.g. FreeDOS OEM laptop, Linux Mint OEM desktop, System76, TUXEDO, Trisquel, etc.).
 * Purely informational & compatibility-affirming: never bypasses real DRM detection.
 */
export function assessOpenOEMInstall(
  snapshot: CopyleftRuntimeSnapshot
): OpenOEMAssessment {
  const { userAgent, platform, href, protocol, win } = snapshot;
  const signal = `${userAgent} ${platform}`.toLowerCase();

  const matchedProfile = OPEN_OEM_OS_PROFILES.find((profile) =>
    profile.tokens.some((token) => signal.includes(token))
  );

  const detectedOEMPath =
    OPEN_OEM_PREINSTALL_PATH_PATTERNS.some((pattern) => pattern.test(href)) ||
    (isFreeDOSOrDOS(userAgent, platform) && isDOSOfflineDrivePath(href, protocol));

  const hasExplicitOEMFlag =
    win.__OPEN_OEM_PREINSTALL__ === true ||
    win.__FDF_OEM_DRM_FREE__ === true ||
    signal.includes('oem-linux') ||
    signal.includes('oem-freedos') ||
    signal.includes('oem-install');

  const isOpenOEMInstall = Boolean(
    hasExplicitOEMFlag ||
      (matchedProfile && (detectedOEMPath || protocol === 'file:' || signal.includes('oem')))
  );

  return {
    isOpenOEMInstall,
    matchedProfileId: matchedProfile?.id,
    matchedProfileLabel: matchedProfile?.label,
    osFamily: matchedProfile?.osFamily,
    detectedOEMPath,
    isDRMFreeOEMEligible: Boolean(matchedProfile || isOpenOEMInstall),
  };
}
