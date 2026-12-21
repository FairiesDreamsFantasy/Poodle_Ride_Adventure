/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Browsers_And_OS/Supported_OSs/Linux/index.ts
 */

import { OpenOSProfile } from '../FreeDOS';

export const LINUX_OS_PROFILES: readonly OpenOSProfile[] = [
  {
    id: 'linux_mint',
    label: 'Linux Mint',
    openSourceKernel: true,
    tokens: ['linuxmint', 'linux mint', 'mintbox'],
  },
  {
    id: 'pop_os',
    label: 'Pop!_OS (System76 Linux)',
    openSourceKernel: true,
    tokens: ['pop!_os', 'pop_os', 'popos', 'system76'],
  },
  {
    id: 'tuxedo_os',
    label: 'TUXEDO OS (Linux)',
    openSourceKernel: true,
    tokens: ['tuxedo'],
  },
  {
    id: 'fsf_free_linux',
    label: 'FSF-Endorsed Free Linux (Trisquel / GNU Guix / Parabola / PureOS)',
    openSourceKernel: true,
    tokens: ['trisquel', 'guix', 'parabola', 'pureos', 'librem', 'hyperbola'],
  },
  {
    id: 'steamos',
    label: 'SteamOS (Linux)',
    openSourceKernel: true,
    tokens: ['steamos', 'steam deck'],
  },
  {
    id: 'linux',
    label: 'GNU/Linux',
    openSourceKernel: true,
    tokens: [
      'linux',
      'x11',
      'ubuntu',
      'kubuntu',
      'xubuntu',
      'lubuntu',
      'debian',
      'fedora',
      'arch',
      'nixos',
      'gentoo',
      'alpine',
      'opensuse',
      'elementary',
      'zorin',
      'manjaro',
      'mxlinux',
      'mx linux',
      'endeavouros',
      'bazzite',
      'nobara',
      'chimeraos',
      'cachyos',
      'raspbian',
      'raspberry pi',
      'voidlinux',
      'slackware',
      'wayland',
    ],
  },
] as const;

export function isLinuxMint(userAgent = '', platform = ''): boolean {
  const signal = `${userAgent} ${platform}`.toLowerCase();
  return LINUX_OS_PROFILES[0].tokens.some((t) => signal.includes(t));
}

export function isLinuxOS(userAgent = '', platform = ''): boolean {
  const signal = `${userAgent} ${platform}`.toLowerCase();
  return (
    !signal.includes('android') &&
    LINUX_OS_PROFILES.some((p) => p.tokens.some((t) => signal.includes(t)))
  );
}
