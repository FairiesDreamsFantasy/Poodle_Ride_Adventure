/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { TTSFemaleVariantId, TTSFemaleVariantProfile } from '../types';

export const FEMALE_1_PROFILE: TTSFemaleVariantProfile = {
  id: 'Female_1',
  index: 1,
  displayName: 'Female 1 (Primary Natural)',
  description: 'Primary natural female voice (default test & gameplay announcer, zero pitch shift).',
  chromePreferredVoices: [
    'Google UK English Female',
    'Chrome OS UK English',
    'Microsoft Libby',
    'Microsoft Hazel',
    'Serena',
    'Martha',
    'English (Great Britain)',
    'en-gb+f1',
    'en+f1',
  ],
  firefoxPreferredVoices: [
    'English (Great Britain)+f1',
    'English (Received Pronunciation)+f1',
    'mb-en1',
    'Microsoft Hazel',
    'Serena',
    'Martha',
    'English (Great Britain)',
    'en-gb',
  ],
  naturalRate: 1.0,
  naturalPitch: 1.0,
  chromeOsLockNatural: true,
};

export const FEMALE_2_PROFILE: TTSFemaleVariantProfile = {
  id: 'Female_2',
  index: 2,
  displayName: 'Female 2 (Warm Studio)',
  description: 'Second distinct female voice candidate.',
  chromePreferredVoices: [
    'Microsoft Sonia',
    'Kate',
    'Victoria',
    'Google US English',
    'Microsoft Zira',
    'en-gb+f2',
    'en+f2',
  ],
  firefoxPreferredVoices: [
    'English (Great Britain)+f2',
    'English (Received Pronunciation)+f2',
    'Microsoft Sonia',
    'Victoria',
    'Kate',
    'Microsoft Zira',
  ],
  naturalRate: 1.0,
  naturalPitch: 1.0,
  chromeOsLockNatural: true,
};

export const FEMALE_3_PROFILE: TTSFemaleVariantProfile = {
  id: 'Female_3',
  index: 3,
  displayName: 'Female 3 (Clear Narrator)',
  description: 'Third distinct female voice candidate.',
  chromePreferredVoices: [
    'Samantha',
    'Amy',
    'Microsoft Susan',
    'Stephanie',
    'en-gb+f3',
    'en+f3',
  ],
  firefoxPreferredVoices: [
    'English (Great Britain)+f3',
    'English (Received Pronunciation)+f3',
    'Samantha',
    'Amy',
    'Microsoft Susan',
    'Stephanie',
  ],
  naturalRate: 1.0,
  naturalPitch: 1.0,
  chromeOsLockNatural: true,
};

export const FEMALE_4_PROFILE: TTSFemaleVariantProfile = {
  id: 'Female_4',
  index: 4,
  displayName: 'Female 4 (Crisp Announcer)',
  description: 'Fourth distinct female voice candidate.',
  chromePreferredVoices: [
    'Emma',
    'Catherine',
    'Microsoft Jenny',
    'Fiona',
    'en-gb+f4',
    'en+f4',
  ],
  firefoxPreferredVoices: [
    'English (Great Britain)+f4',
    'English (Received Pronunciation)+f4',
    'Emma',
    'Catherine',
    'Microsoft Jenny',
    'Fiona',
  ],
  naturalRate: 1.0,
  naturalPitch: 1.0,
  chromeOsLockNatural: true,
};

export const FEMALE_5_PROFILE: TTSFemaleVariantProfile = {
  id: 'Female_5',
  index: 5,
  displayName: 'Female 5 (Classic Bright)',
  description: 'Fifth distinct female voice candidate.',
  chromePreferredVoices: [
    'Aria',
    'Moira',
    'Karen',
    'Tessa',
    'en-gb+f5',
    'en+f5',
  ],
  firefoxPreferredVoices: [
    'English (Great Britain)+f5',
    'English (Received Pronunciation)+f5',
    'Aria',
    'Moira',
    'Karen',
    'Tessa',
  ],
  naturalRate: 1.0,
  naturalPitch: 1.0,
  chromeOsLockNatural: true,
};

export const FEMALE_VOICE_VARIANTS: Readonly<Record<TTSFemaleVariantId, TTSFemaleVariantProfile>> = {
  Female_1: FEMALE_1_PROFILE,
  Female_2: FEMALE_2_PROFILE,
  Female_3: FEMALE_3_PROFILE,
  Female_4: FEMALE_4_PROFILE,
  Female_5: FEMALE_5_PROFILE,
};

export const FEMALE_VOICE_VARIANT_LIST: readonly TTSFemaleVariantProfile[] = [
  FEMALE_1_PROFILE,
  FEMALE_2_PROFILE,
  FEMALE_3_PROFILE,
  FEMALE_4_PROFILE,
  FEMALE_5_PROFILE,
];

export const DEFAULT_FEMALE_VARIANT_ID: TTSFemaleVariantId = 'Female_1';

/**
 * Shared female voice recognition tokens used deterministically across Chrome & Firefox
 * without duplicating arrays across browser engines.
 */
export const KNOWN_FEMALE_VOICE_TOKENS: readonly string[] = [
  'female',
  'hazel',
  'serena',
  'libby',
  'sonia',
  'martha',
  'kate',
  'victoria',
  'samantha',
  'zira',
  'catherine',
  'susan',
  'emma',
  'amy',
  'fiona',
  'moira',
  'karen',
  'tessa',
  'jenny',
  'aria',
  'eva',
  'stephanie',
  'haruka',
  'kyoko',
  '+f1',
  '+f2',
  '+f3',
  '+f4',
  '+f5',
];

export function isKnownFemaleVoice(voice: SpeechSynthesisVoice): boolean {
  const lower = (voice.name || '').toLowerCase();
  return KNOWN_FEMALE_VOICE_TOKENS.some((token) => lower.includes(token));
}

export function getFemaleVariantProfile(variantId?: TTSFemaleVariantId): TTSFemaleVariantProfile {
  if (variantId && variantId in FEMALE_VOICE_VARIANTS) {
    return FEMALE_VOICE_VARIANTS[variantId];
  }
  return FEMALE_1_PROFILE;
}
