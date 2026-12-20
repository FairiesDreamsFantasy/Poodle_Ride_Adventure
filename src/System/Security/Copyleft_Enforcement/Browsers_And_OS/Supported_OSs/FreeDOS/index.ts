/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Browsers_And_OS/Supported_OSs/FreeDOS/index.ts
 *
 * Full FreeDOS & DOS-Community Compatibility Module.
 * Supports FreeDOS, FDOS, DOSBox, DOSBox-X, DOSEMU/DOSEMU2, OpenDOS, DR-DOS,
 * MS-DOS, PC-DOS, offline `START.BAT` / `READ_DOS.TXT` drive-letter installs,
 * and DOS browsers (Arachne, Dillo-DOS, Links2, ELinks, Retawq, Bobcat, Lynx).
 */

export interface OpenOSProfile {
  readonly id: string;
  readonly label: string;
  readonly openSourceKernel: boolean;
  readonly tokens: readonly string[];
}

export const FREEDOS_OS_PROFILE: OpenOSProfile = {
  id: 'freedos',
  label: 'FreeDOS / DOS',
  openSourceKernel: true,
  tokens: [
    'freedos',
    'fdos',
    'dosbox-x',
    'dosbox',
    'dosemu2',
    'dosemu',
    'opendos',
    'dr-dos',
    'drdos',
    'ms-dos',
    'msdos',
    'pc-dos',
    'pcdos',
    'dos32',
    'djgpp',
    'arachne',
    'dillo-dos',
  ],
} as const;

export const FREEDOS_COMPATIBILITY_CONFIG = {
  osId: 'freedos',
  launcherBatchFile: 'START.BAT',
  guideFile: 'READ_DOS.TXT',
  archiveSuffix: 'FreeDOS_Edition.zip',
  supportedDOSBrowsers: [
    'Arachne',
    'Dillo-DOS',
    'Links2',
    'ELinks',
    'Lynx',
    'Bobcat',
    'NetSurf',
    'Retawq',
  ] as const,
  keyboardFirstControls: true,
  offlineFileDriveLettersSupported: true,
  drmFreeGuaranteed: true,
} as const;

/**
 * Returns true if the User-Agent or navigator.platform identifies FreeDOS,
 * DOSBox/DOSEMU, or another DOS-compatible environment.
 */
export function isFreeDOSOrDOS(userAgent = '', platform = ''): boolean {
  const signal = `${userAgent} ${platform}`.toLowerCase();
  return FREEDOS_OS_PROFILE.tokens.some((token) => signal.includes(token));
}

/**
 * Recognizes DOS / FreeDOS drive-letter offline file URLs (e.g. `file:///c:/poodle/index.html`,
 * `file://c:\poodle\index.html`, or `file:///d:/freedos/start.bat`).
 */
export function isDOSOfflineDrivePath(href = '', protocol = ''): boolean {
  const lowerProto = protocol.toLowerCase();
  const lowerHref = href.toLowerCase();
  if (lowerProto !== 'file:' && !lowerHref.startsWith('file:')) {
    return false;
  }
  return /^file:\/{2,3}[a-z]:[\\/]/i.test(lowerHref);
}
