/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  TTSEnglishVariantId,
  TTSFemaleVariantId,
  TTSLanguageId,
  TTSResolvedPlan,
  TTSVerifiedFemaleVoiceSlot,
} from '../types';
import {
  buildVerifiedFemaleVoiceSlots,
  DEFAULT_FEMALE_VARIANT_ID,
  getFemaleVariantProfile,
  isKnownMaleVoice,
  isVerifiedFemaleVoice,
} from '../Variants';
import { getFirefoxEnglishVariant } from './Language/English';

export { FIREFOX_ENGLISH_VARIANTS, getFirefoxEnglishVariant } from './Language/English';
export * from '../Variants';

const JAPANESE_PREFERRED_TOKENS: readonly string[] = [
  'Microsoft Haruka',
  'Kyoko',
  'Ayumi',
  'Sayaka',
  'Nanami',
  'Google 日本語',
];

function normalizeLangTag(tag: string): string {
  return (tag || '').replace(/_/g, '-').toLowerCase();
}

function voiceMatchesRegionalPrefix(voice: SpeechSynthesisVoice, prefix: string): boolean {
  const voiceTag = normalizeLangTag(voice.lang);
  const target = normalizeLangTag(prefix);
  return voiceTag === target || voiceTag.startsWith(`${target}-`);
}

function voiceMatchesFamily(voice: SpeechSynthesisVoice, bcp47: string): boolean {
  const voiceTag = normalizeLangTag(voice.lang);
  const family = normalizeLangTag(bcp47).split('-')[0];
  return voiceTag === family || voiceTag.startsWith(`${family}-`);
}

function scoreFirefoxVoice(
  voice: SpeechSynthesisVoice,
  regionalPrefixes: readonly string[],
  preferredTokens: readonly string[]
): number {
  const nameLower = (voice.name || '').toLowerCase();
  let score = 0;

  // Regional specificity rank (e.g., en-GB-x-rp > en-GB > en)
  for (let i = 0; i < regionalPrefixes.length; i++) {
    if (voiceMatchesRegionalPrefix(voice, regionalPrefixes[i])) {
      score += (regionalPrefixes.length - i) * 100;
      break;
    }
  }

  // Preferred verified female voice priority
  for (let i = 0; i < preferredTokens.length; i++) {
    if (nameLower.includes(preferredTokens[i].toLowerCase())) {
      score += (preferredTokens.length - i) * 10;
      break;
    }
  }

  return score;
}

/**
 * Single-source-of-truth verified female voice slot list for Firefox
 * (Linux Mint MATE/LMDE speech-dispatcher / espeak-ng / Piper / RHVoice / Windows / macOS).
 * Strictly excludes male voices and bare male espeak-ng defaults.
 */
export function getFirefoxVerifiedFemaleSlots(
  voices: readonly SpeechSynthesisVoice[],
  languageId: TTSLanguageId = 'EN_En-RP'
): TTSVerifiedFemaleVoiceSlot[] {
  const isJapanese = languageId === 'Japanese';
  const englishSpec = !isJapanese
    ? getFirefoxEnglishVariant(languageId as TTSEnglishVariantId)
    : null;
  const bcp47 = isJapanese ? 'ja-JP' : englishSpec!.bcp47;
  const regionalPrefixes = isJapanese
    ? ['ja-JP', 'ja']
    : englishSpec!.fallbackBcp47Prefixes;
  const languageTokens = isJapanese
    ? JAPANESE_PREFERRED_TOKENS
    : englishSpec!.preferredVoiceTokens;

  // Collect verified female voices strictly within exact/regional language subtags first
  const specificPrefixes = regionalPrefixes.filter((p) => normalizeLangTag(p).includes('-'));
  const regionalVerified = voices.filter(
    (v) =>
      specificPrefixes.some((prefix) => voiceMatchesRegionalPrefix(v, prefix)) &&
      isVerifiedFemaleVoice(v)
  );

  // Only broaden to the same language family (e.g. en-*) if the exact region has zero verified female voices
  const verifiedPool =
    regionalVerified.length > 0
      ? regionalVerified
      : voices.filter((v) => voiceMatchesFamily(v, bcp47) && isVerifiedFemaleVoice(v));

  const sortedVerified = [...verifiedPool].sort((a, b) => {
    const diff =
      scoreFirefoxVoice(b, regionalPrefixes, languageTokens) -
      scoreFirefoxVoice(a, regionalPrefixes, languageTokens);
    if (diff !== 0) return diff;
    return (a.name || '').localeCompare(b.name || '');
  });

  return buildVerifiedFemaleVoiceSlots(sortedVerified);
}

/**
 * Deterministic voice selector for Firefox (including Linux Mint MATE & LMDE
 * speech-dispatcher / espeak-ng / mbrola voice backends).
 * Preserves natural pitch & rate (1.0), strict verified female selection, and regional BCP-47 matching.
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
  const regionalPrefixes = isJapanese
    ? ['ja-JP', 'ja']
    : englishSpec!.fallbackBcp47Prefixes;

  const verifiedSlots = getFirefoxVerifiedFemaleSlots(voices, languageId);

  let selectedVoice: SpeechSynthesisVoice | null = null;

  if (verifiedSlots.length > 0) {
    const exactSlot = verifiedSlots.find((slot) => slot.id === variant.id);
    if (exactSlot) {
      selectedVoice = exactSlot.voice;
    } else {
      const clampedIdx = Math.min(variant.index - 1, verifiedSlots.length - 1);
      selectedVoice = verifiedSlots[clampedIdx].voice;
    }
  } else {
    // No verified female voices installed on this OS/browser:
    // Prefer any non-male voice in the target language before falling back to system default.
    const familyVoices = voices.filter((v) => voiceMatchesFamily(v, bcp47));
    const nonMaleVoice = familyVoices.find((v) => !isKnownMaleVoice(v));
    if (nonMaleVoice) {
      selectedVoice = nonMaleVoice;
    } else {
      const regionalFallback = regionalPrefixes
        .map((prefix) => familyVoices.find((v) => voiceMatchesRegionalPrefix(v, prefix)))
        .find((v): v is SpeechSynthesisVoice => Boolean(v));
      selectedVoice = regionalFallback ?? familyVoices[0] ?? null;
    }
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
