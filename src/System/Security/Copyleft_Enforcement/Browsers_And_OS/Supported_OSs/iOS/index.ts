/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Browsers_And_OS/Supported_OSs/iOS/index.ts
 */

import { OpenOSProfile } from '../FreeDOS';

export const IOS_OS_PROFILE: OpenOSProfile = {
  id: 'ios',
  label: 'iOS / iPadOS',
  openSourceKernel: false,
  tokens: ['iphone', 'ipad', 'ipod'],
} as const;

export function isIOS(userAgent = '', platform = ''): boolean {
  const signal = `${userAgent} ${platform}`.toLowerCase();
  return IOS_OS_PROFILE.tokens.some((t) => signal.includes(t));
}
