/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './OpenBrowserAndOSRegistry';
export * from './OEM_Open_Systems';
export {
  isChromium,
  isFirefox,
  isDOSBrowser,
  isPrivacyHardenedBrowser,
  checkBrowserSupport,
} from './Supported_Browsers';
export {
  FREEDOS_OS_PROFILE,
  FREEDOS_COMPATIBILITY_CONFIG,
  isFreeDOSOrDOS,
  isDOSOfflineDrivePath,
  LINUX_OS_PROFILES,
  isLinuxMint,
  isLinuxOS,
  ANDROID_OS_PROFILES,
  isAndroidOS,
  IOS_OS_PROFILE,
  isIOS,
  detectOS,
  isSupportedOS,
} from './Supported_OSs';
export type { DetectedOSName } from './Supported_OSs';
