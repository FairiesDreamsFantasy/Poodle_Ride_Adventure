/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  TTSBrowserEngineId,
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
import { getChromeEnglishVariant } from './Language/English';

export { CHROME_ENGLISH_VARIANTS, getChromeEnglishVariant } from './Language/English';
export * from '../Variants';

const JAPANESE_PREFERRED_TOKENS: readonly string[] = [
  'Google 日本語',
  'Chrome OS Japanese',
  'Microsoft Haruka',
  'Kyoko',
  'Japanese',
];

function normalizeLangTag(tag: string): string {
  return (tag || '').replace(/_/g, '-').toLowerCase();
}

function voiceMatchesStrictLanguage(voice: SpeechSynthesisVoice, bcp47: string): boolean {
  const voiceTag = normalizeLangTag(voice.lang);
  const targetTag = normalizeLangTag(bcp47);
  return voiceTag === targetTag;
}

function voiceMatchesFamily(voice: SpeechSynthesisVoice, bcp47: string): boolean {
  const voiceTag = normalizeLangTag(voice.lang);
  const family = normalizeLangTag(bcp47).split('-')[0];
  return voiceTag === family || voiceTag.startsWith(`${family}-`);
}

/**
 * Deterministic voice selector for Chrome and Chrome OS.
 *
 * Chrome OS Invariants:
 * 1. Zero arbitrary pitch shifts (`pitch` strictly locked to natural `1.0`).
 * 2. Zero arbitrary rate shifts (`rate` strictly locked to natural `1.0` unless explicitly configured).
 * 3. Strict BCP-47 region priority (e.g. `en-GB` before generic `en`) to prevent unintended
 *    UK/RP -> US English language shifts.
 */
export function resolveChromeTTSPlan(
  voices: readonly SpeechSynthesisVoice[],
  languageId: TTSLanguageId = 'EN_En-RP',
  variantId: TTSFemaleVariantId = DEFAULT_FEMALE_VARIANT_ID,
  isChromeOS: boolean = false
): TTSResolvedPlan {
  const engine: TTSBrowserEngineId = isChromeOS ? 'chromeos' : 'chrome';
  const variant = getFemaleVariantProfile(variantId);

  const isJapanese = languageId === 'Japanese';
  const englishSpec = !isJapanese
    ? getChromeEnglishVariant(languageId as TTSEnglishVariantId)
    : null;

  const bcp47 = isJapanese ? 'ja-JP' : englishSpec!.bcp47;
  const languageTokens = isJapanese
    ? JAPANESE_PREFERRED_TOKENS
    : englishSpec!.preferredVoiceTokens;

  // Pool 1: Exact regional BCP-47 match (prevents en-GB -> en-US drift)
  const exactRegionalVoices = voices.filter((v) => voiceMatchesStrictLanguage(v, bcp47));
  // Pool 2: Broader language family fallback only if exact region has zero voices installed
  const familyVoices =
    exactRegionalVoices.length > 0
      ? exactRegionalVoices
      : voices.filter((v) => voiceMatchesFamily(v, bcp47));

  let selectedVoice: SpeechSynthesisVoice | null = null;

  // Priority A: Female Variant explicit tokens within strict regional pool
  const variantTokens = isJapanese ? JAPANESE_PREFERRED_TOKENS : variant.chromePreferredVoices;
  for (const token of variantTokens) {
    const lowerToken = token.toLowerCase();
    const match = familyVoices.find((v) => v.name.toLowerCase().includes(lowerToken));
    if (match) {
      selectedVoice = match;
      break;
    }
  }

  // Priority B: Distinct indexed female voice within the regional pool (Female 1..5 -> index 0..4)
  if (!selectedVoice) {
    const femalePool = familyVoices.filter(isKnownFemaleVoice);
    if (femalePool.length > 0) {
      const idx = Math.min(variant.index - 1, femalePool.length - 1);
      selectedVoice = femalePool[idx];
    }
  }

  // Priority C: Language-spec preferred tokens within regional pool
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

  // Priority D: First deterministic voice in regional pool
  if (!selectedVoice && familyVoices.length > 0) {
    selectedVoice = familyVoices[0];
  }

  // Strictly preserve natural 1.0 pitch & rate on Chrome OS (no arbitrary shifts)
  const rate = isChromeOS ? 1.0 : (englishSpec?.naturalRate ?? variant.naturalRate);
  const pitch = isChromeOS ? 1.0 : (englishSpec?.naturalPitch ?? variant.naturalPitch);

  return {
    engine,
    languageId,
    variantId: variant.id,
    bcp47,
    rate,
    pitch,
    volume: 1.0,
    voice: selectedVoice,
  };
}
