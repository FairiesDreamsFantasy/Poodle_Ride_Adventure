/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
export * from './types';
export * from './Variants';
export * from './Chrome';
export * from './Firefox';
export {
  CentralizedTTS,
  detectTTSBrowserEngine,
  normalizeTTSLanguage,
} from './General/TTSCentralEngine';
export { OnboardScreenReader } from './General/OnboardScreenReader';
export { default } from './General/TTSCentralEngine';
