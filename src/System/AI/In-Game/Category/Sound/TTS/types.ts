/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export type TTSBrowserEngineId =
  | 'chromeos'
  | 'chrome'
  | 'firefox'
  | 'webkit'
  | 'standard';

export type TTSEnglishVariantId =
  | 'EN_En-RP'
  | 'EN_UK'
  | 'EN_US'
  | 'En_Rastafari'
  | 'En_JP_UK'
  | 'En_JP_US';

export type TTSLanguageId = TTSEnglishVariantId | 'Japanese';

export type TTSFemaleVariantId =
  | 'Female_1'
  | 'Female_2'
  | 'Female_3'
  | 'Female_4'
  | 'Female_5';

export interface TTSEnglishLanguageSpec {
  readonly id: TTSEnglishVariantId;
  readonly label: string;
  readonly bcp47: string;
  readonly fallbackBcp47Prefixes: readonly string[];
  readonly naturalRate: number;
  readonly naturalPitch: number;
  readonly preferredVoiceTokens: readonly string[];
}

export interface TTSFemaleVariantProfile {
  readonly id: TTSFemaleVariantId;
  readonly index: 1 | 2 | 3 | 4 | 5;
  readonly displayName: string;
  readonly description: string;
  /**
   * Ordered voice tokens matched against SpeechSynthesisVoice.name (case-insensitive).
   * Deterministic candidate selection avoids arbitrary pitch shifting.
   */
  readonly chromePreferredVoices: readonly string[];
  readonly firefoxPreferredVoices: readonly string[];
  /**
   * Natural voice tuning for non-ChromeOS desktop environments when distinct
   * OS voices are unavailable. On Chrome OS, pitch & rate are strictly locked
   * to natural 1.0 to prevent overlap and arbitrary pitch/rate shifts.
   */
  readonly naturalRate: number;
  readonly naturalPitch: number;
  readonly chromeOsLockNatural: true;
}

export interface TTSResolvedPlan {
  readonly engine: TTSBrowserEngineId;
  readonly languageId: TTSLanguageId;
  readonly variantId: TTSFemaleVariantId;
  readonly bcp47: string;
  readonly rate: number;
  readonly pitch: number;
  readonly volume: number;
  readonly voice: SpeechSynthesisVoice | null;
}

export type TTSVoiceGender = 'female' | 'male' | 'unknown';

export interface TTSVerifiedFemaleVoiceSlot {
  readonly id: TTSFemaleVariantId;
  readonly index: 1 | 2 | 3 | 4 | 5;
  readonly displayName: string;
  readonly voiceName: string;
  readonly voiceLang: string;
  readonly voice: SpeechSynthesisVoice;
}

export interface TTSSpeakOptions {
  readonly language?: TTSLanguageId | string;
  readonly variant?: TTSFemaleVariantId;
  readonly rate?: number;
  readonly pitch?: number;
  readonly volume?: number;
  /**
   * When true, explicitly honours the provided `language` instead of locking
   * to the active session language. Prevents accidental `'EN_US'` drift.
   */
  readonly explicitLanguageOverride?: boolean;
  /**
   * Routes output to the onboard screen reader (ARIA live region) instead of
   * Web Speech synthesis to prevent double-speaking overlap.
   */
  readonly localScreenReaderOnly?: boolean;
}
