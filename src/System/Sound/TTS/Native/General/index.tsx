/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/TTS/Native/General/index.tsx
 *
 * Native SpeechSynthesis Browser Platform Detection & Utterance Defaults.
 */

export const NATIVE_TTS_DEFAULT_LOCALE = 'EN_En-RP';

export type NativeBrowserPlatform = 'firefox' | 'chrome' | 'universal';

export function detectBrowserVoicePlatform(): NativeBrowserPlatform {
  if (typeof navigator === 'undefined') return 'universal';
  const ua = navigator.userAgent;
  if (/firefox/i.test(ua)) return 'firefox';
  if (/chrome|chromium|crios/i.test(ua) && !/edge|edg/i.test(ua)) return 'chrome';
  return 'universal';
}

export function normalizeTTSRateAndPitch(rate: number = 1.0, pitch: number = 1.0): { rate: number; pitch: number } {
  return {
    rate: Math.max(0.5, Math.min(2.0, rate)),
    pitch: Math.max(0.5, Math.min(2.0, pitch))
  };
}
