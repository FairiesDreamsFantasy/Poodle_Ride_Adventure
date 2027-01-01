/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { TTSEnglishLanguageSpec, TTSEnglishVariantId } from '../../../types';

/**
 * Chrome & Chrome OS English language variant definitions.
 * All variants preserve natural rate/pitch (1.0) so Chrome OS never suffers
 * arbitrary pitch shifts or voice distortion.
 */
export const CHROME_ENGLISH_VARIANTS: Readonly<Record<TTSEnglishVariantId, TTSEnglishLanguageSpec>> = {
  'EN_En-RP': {
    id: 'EN_En-RP',
    label: 'English (Received Pronunciation)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-GB', 'en_GB', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'Google UK English Female',
      'Chrome OS UK English',
      'Microsoft Libby',
      'Microsoft Hazel',
      'Serena',
      'Martha',
      'English United Kingdom',
    ],
  },
  'EN_UK': {
    id: 'EN_UK',
    label: 'English (United Kingdom)',
    bcp47: 'en-GB',
    fallbackBcp47Prefixes: ['en-GB', 'en_GB', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'Google UK English Female',
      'Chrome OS UK English',
      'Microsoft Sonia',
      'Microsoft Hazel',
      'Kate',
      'English United Kingdom',
    ],
  },
  'EN_US': {
    id: 'EN_US',
    label: 'English (United States)',
    bcp47: 'en-US',
    fallbackBcp47Prefixes: ['en-US', 'en_US', 'en'],
    naturalRate: 1.0,
    naturalPitch: 1.0,
    preferredVoiceTokens: [
      'Google US English',
      'Chrome OS US English',
      'Microsoft Jenny',
      'Microsoft Aria',
      'Microsoft Zira',
      'Samantha',
      'English United States',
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
      'Google UK English Female',
      'Chrome OS UK English',
      'Microsoft Hazel',
      'Serena',
      'English United Kingdom',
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
      'Google UK English Female',
      'Chrome OS UK English',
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
      'Google US English',
      'Chrome OS US English',
      'Microsoft Zira',
      'Samantha',
    ],
  },
};

export function getChromeEnglishVariant(variantId: TTSEnglishVariantId): TTSEnglishLanguageSpec {
  return CHROME_ENGLISH_VARIANTS[variantId] || CHROME_ENGLISH_VARIANTS['EN_En-RP'];
}
