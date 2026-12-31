/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { TTSEnglishLanguageSpec, TTSEnglishVariantId } from '../../../types';

/**
 * Firefox (Gecko / Linux Mint MATE & LMDE speech-dispatcher / espeak-ng / Windows SAPI / macOS)
 * English language variant definitions.
 * Uses pure natural rate/pitch (1.0) without arbitrary distortion.
 */
export const FIREFOX_ENGLISH_VARIANTS: Readonly<Record<TTSEnglishVariantId, TTSEnglishLanguageSpec>> = {
  'EN_En-RP': {
    id: 'EN_En-RP',
    label: 'English (Received Pronunciation)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-GB', 'en_GB', 'en-gb', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Received Pronunciation)',
      'English (Great Britain)',
      'Microsoft Hazel',
      'Serena',
      'Martha',
      'Google UK English Female',
      'en-gb',
    ],
  },
  'EN_UK': {
    id: 'EN_UK',
    label: 'English (United Kingdom)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-GB', 'en_GB', 'en-gb', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Great Britain)',
      'Microsoft Sonia',
      'Microsoft Hazel',
      'Kate',
      'en-gb',
    ],
  },
  'EN_US': {
    id: 'EN_US',
    label: 'English (United States)',
    bcp47: 'en-US',
    fallbackBcp47Prefixes: ['en-US', 'en_US', 'en-us', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (America)',
      'English (United States)',
      'Microsoft Zira',
      'Samantha',
      'Google US English',
      'en-us',
    ],
  },
  'En_Rastafari': {
    id: 'En_Rastafari',
    label: 'English (Rastafari / Jamaican Cadence)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-JM', 'en-GB', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Caribbean)',
      'English (Great Britain)',
      'Microsoft Hazel',
      'Serena',
    ],
  },
  'En_JP_UK': {
    id: 'En_JP_UK',
    label: 'English (UK-JP Pronunciation)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-GB', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Great Britain)',
      'Microsoft Hazel',
      'Serena',
    ],
  },
  'En_JP_US': {
    id: 'En_JP_US',
    label: 'English (US-JP Pronunciation)',
    bcp47: 'en-US',
    fallbackBcp47Prefixes: ['en-US', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (America)',
      'Microsoft Zira',
      'Samantha',
    ],
  },
};

export function getFirefoxEnglishVariant(variantId: TTSEnglishVariantId): TTSEnglishLanguageSpec {
  return FIREFOX_ENGLISH_VARIANTS[variantId] || FIREFOX_ENGLISH_VARIANTS['EN_En-RP'];
}
