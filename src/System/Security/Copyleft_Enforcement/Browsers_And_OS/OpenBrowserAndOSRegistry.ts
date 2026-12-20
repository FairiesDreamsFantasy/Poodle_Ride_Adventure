/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * src/System/Security/Copyleft_Enforcement/Browsers_And_OS/OpenBrowserAndOSRegistry.ts
 *
 * Scientific Registry & Classifier of Open, Privacy-Hardened, Standard & DOS-Community
 * Browsers and Operating Systems (backed by canonical `Supported_Browsers/` & `Supported_OSs/`).
 */

import { CopyleftRuntimeSnapshot } from '../Environment';
import {
  OPEN_BROWSER_PROFILES,
  OpenBrowserProfile,
  isDOSBrowser,
} from './Supported_Browsers';
import {
  OPEN_OS_PROFILES,
  OpenOSProfile,
  isFreeDOSOrDOS,
} from './Supported_OSs';

export type { OpenBrowserProfile, OpenOSProfile };
export { OPEN_BROWSER_PROFILES, OPEN_OS_PROFILES };

export interface OpenBrowserAndOSClassification {
  readonly browserId: string;
  readonly browserLabel: string;
  readonly osId: string;
  readonly osLabel: string;
  readonly isPrivacyHardenedOrStrippedUA: boolean;
  readonly isOpenSourceOS: boolean;
  readonly isFreeDOS: boolean;
  readonly isDOSBrowser: boolean;
}

/**
 * Classifies the runtime browser and OS purely for informational transparency and
 * open-compatibility calibration. Stripped or empty User-Agents, FreeDOS/DOS
 * environments, and DOS browsers are always permitted and never penalized.
 */
export function classifyOpenBrowserAndOS(
  snapshot: CopyleftRuntimeSnapshot
): OpenBrowserAndOSClassification {
  const ua = snapshot.userAgent;
  const combinedOsSignal = `${ua} ${snapshot.platform}`.trim();
  const dosOS = isFreeDOSOrDOS(ua, snapshot.platform);
  const dosBrowser = isDOSBrowser(ua);

  if (!ua) {
    return {
      browserId: 'privacy_stripped_ua',
      browserLabel: 'Privacy-Hardened / Stripped-UA Browser',
      osId: dosOS ? 'freedos' : 'unknown_open_os',
      osLabel: dosOS ? 'FreeDOS / DOS' : 'Open / Unreported OS',
      isPrivacyHardenedOrStrippedUA: true,
      isOpenSourceOS: dosOS,
      isFreeDOS: dosOS,
      isDOSBrowser: false,
    };
  }

  const matchedBrowser = OPEN_BROWSER_PROFILES.find((profile) =>
    profile.tokens.some((token) => ua.includes(token))
  );

  const matchedOS = OPEN_OS_PROFILES.find((profile) =>
    profile.tokens.some((token) => combinedOsSignal.includes(token))
  );

  // Brave exposes navigator.brave without always advertising "brave" in userAgent
  const hasBraveGlobal =
    typeof navigator !== 'undefined' && Boolean((navigator as any)?.brave);

  const browserId = hasBraveGlobal
    ? 'brave'
    : matchedBrowser?.id ?? 'generic_open_browser';
  const browserLabel = hasBraveGlobal
    ? 'Brave'
    : matchedBrowser?.label ?? 'Open Standards Browser';

  const isPrivacyHardenedOrStrippedUA =
    hasBraveGlobal ||
    Boolean(matchedBrowser?.privacyHardened) ||
    ua === 'mozilla/5.0' ||
    ua.includes('rv:115.0') ||
    ua.includes('rv:128.0');

  return {
    browserId,
    browserLabel,
    osId: matchedOS?.id ?? (dosOS ? 'freedos' : 'unknown_open_os'),
    osLabel: matchedOS?.label ?? (dosOS ? 'FreeDOS / DOS' : 'Open / Standard OS'),
    isPrivacyHardenedOrStrippedUA,
    isOpenSourceOS: Boolean(matchedOS?.openSourceKernel) || dosOS,
    isFreeDOS: matchedOS?.id === 'freedos' || dosOS,
    isDOSBrowser: dosBrowser,
  };
}
