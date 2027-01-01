/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  TTSEnglishVariantId,
  TTSFemaleVariantId,
  TTSLanguageId,
  TTSResolvedPlan,
} from '../types';
import {
  DEFAULT_FEMALE_VARIANT_ID,
  getFemaleVariantProfile,
  isKnownFemaleVoice,
} from '../Variants';
import { getFirefoxEnglishVariant } from './Language/English';

export { FIREFOX_ENGLISH_VARIANTS, getFirefoxEnglishVariant } from './Language/English';
export * from '../Variants';

const JAPANESE_PREFERRED_TOKENS: readonly string[] = [
  'Japanese',
  'Microsoft Haruka',
  'Kyoko',
  'Google 日本語',
];

function normalizeLangTag(tag: string): string {
  return (tag || '').replace(/_/g, '-').toLowerCase();
}

function voiceMatchesStrictLanguage(voice: SpeechSynthesisVoice, bcp47: string): boolean {
  return normalizeLangTag(voice.lang) === normalizeLangTag(bcp47);
}

function voiceMatchesFamily(voice: SpeechSynthesisVoice, bcp47: string): boolean {
  const voiceTag = normalizeLangTag(voice.lang);
  const family = normalizeLangTag(bcp47).split('-')[0];
  return voiceTag === family || voiceTag.startsWith(`${family}-`);
}

/**
 * Deterministic voice selector for Firefox (including Linux Mint MATE & LMDE
 * speech-dispatcher / espeak-ng / mbrola voice backends).
 * Preserves natural pitch & rate (1.0) and strict regional BCP-47 matching.
 */
export function resolveFirefoxTTSPlan(
  voices: readonly SpeechSynthesisVoice[],
  languageId: TTSLanguageId = 'EN_En-RP',
  variantId: TTSFemaleVariantId = DEFAULT_FEMALE_VARIANT_ID
): TTSResolvedPlan {
  const variant = getFemaleVariantProfile(variantId);
  const isJapanese = languageId === 'Japanese';
  const englishSpec = !isJapanese
    ? getFirefoxEnglishVariant(languageId as TTSEnglishVariantId)
    : null;

  const bcp47 = isJapanese ? 'ja-JP' : englishSpec!.bcp47;
  const languageTokens = isJapanese
    ? JAPANESE_PREFERRED_TOKENS
    : englishSpec!.preferredVoiceTokens;

  const exactRegionalVoices = voices.filter((v) => voiceMatchesStrictLanguage(v, bcp47));
  const familyVoices =
    exactRegionalVoices.length > 0
      ? exactRegionalVoices
      : voices.filter((v) => voiceMatchesFamily(v, bcp47));

  let selectedVoice: SpeechSynthesisVoice | null = null;

  const variantTokens = isJapanese ? JAPANESE_PREFERRED_TOKENS : variant.firefoxPreferredVoices;
  for (const token of variantTokens) {
    const lowerToken = token.toLowerCase();
    const match = familyVoices.find((v) => v.name.toLowerCase().includes(lowerToken));
    if (match) {
      selectedVoice = match;
      break;
    }
  }

  if (!selectedVoice) {
    const femalePool = familyVoices.filter(isKnownFemaleVoice);
    if (femalePool.length > 0) {
      const idx = Math.min(variant.index - 1, femalePool.length - 1);
      selectedVoice = femalePool[idx];
    }
  }

  if (!selectedVoice) {
    for (const token of languageTokens) {
      const lowerToken = token.toLowerCase();
      const match = familyVoices.find((v) => v.name.toLowerCase().includes(lowerToken));
      if (match) {
        selectedVoice = match;
        break;
      }
    }
  }

  if (!selectedVoice && familyVoices.length > 0) {
    selectedVoice = familyVoices[0];
  }

  return {
    engine: 'firefox',
    languageId,
    variantId: variant.id,
    bcp47,
    rate: englishSpec?.naturalRate ?? variant.naturalRate,
    pitch: englishSpec?.naturalPitch ?? variant.naturalPitch,
    volume: 1.0,
    voice: selectedVoice,
  };
}
