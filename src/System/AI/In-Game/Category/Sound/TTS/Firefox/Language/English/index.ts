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
    fallbackBcp47Prefixes: ['en-GB-x-rp', 'en-GB', 'en_GB', 'en-gb', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Received Pronunciation)+f1',
      'English (Received Pronunciation)+female1',
      'English (Great Britain)+f1',
      'English (Great Britain)+female1',
      'Google UK English Female',
      'Microsoft Libby',
      'Microsoft Hazel',
      'Serena',
      'Martha',
    ],
  },
  'EN_UK': {
    id: 'EN_UK',
    label: 'English (United Kingdom)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-GB', 'en-GB-x-rp', 'en_GB', 'en-gb', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Great Britain)+f1',
      'English (Great Britain)+female1',
      'Google UK English Female',
      'Microsoft Sonia',
      'Microsoft Libby',
      'Microsoft Hazel',
      'Kate',
      'Serena',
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
      'English (America)+f1',
      'English (America)+female1',
      'Google US English',
      'Microsoft Jenny',
      'Microsoft Aria',
      'Microsoft Zira',
      'Samantha',
      'mb-us1',
    ],
  },
  'En_Rastafari': {
    id: 'En_Rastafari',
    label: 'English (Rastafari / Jamaican Cadence)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-JM', 'en-029', 'en-GB', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Caribbean)+f1',
      'English (Caribbean)+female1',
      'English (Great Britain)+f1',
      'Google UK English Female',
      'Microsoft Hazel',
      'Serena',
    ],
  },
  'En_JP_UK': {
    id: 'En_JP_UK',
    label: 'English (UK-JP Pronunciation)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-GB', 'en-GB-x-rp', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'English (Great Britain)+f1',
      'Google UK English Female',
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
      'English (America)+f1',
      'Google US English',
      'Microsoft Zira',
      'Samantha',
    ],
  },
};

export function getFirefoxEnglishVariant(variantId: TTSEnglishVariantId): TTSEnglishLanguageSpec {
  return FIREFOX_ENGLISH_VARIANTS[variantId] || FIREFOX_ENGLISH_VARIANTS['EN_En-RP'];
}
