/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Browsers_And_OS/Supported_OSs/Android/index.ts
 */

import { OpenOSProfile } from '../FreeDOS';

export const ANDROID_OS_PROFILES: readonly OpenOSProfile[] = [
  { id: 'grapheneos', label: 'GrapheneOS', openSourceKernel: true, tokens: ['grapheneos'] },
  { id: 'lineageos', label: 'LineageOS', openSourceKernel: true, tokens: ['lineageos'] },
  { id: 'android', label: 'Android / AOSP', openSourceKernel: true, tokens: ['android'] },
] as const;

export function isAndroidOS(userAgent = '', platform = ''): boolean {
  const signal = `${userAgent} ${platform}`.toLowerCase();
  return ANDROID_OS_PROFILES.some((p) => p.tokens.some((t) => signal.includes(t)));
}
