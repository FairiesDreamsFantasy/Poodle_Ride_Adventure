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
  TTSVerifiedFemaleVoiceSlot,
} from '../types';
import {
  buildVerifiedFemaleVoiceSlots,
  DEFAULT_FEMALE_VARIANT_ID,
  getFemaleVariantProfile,
  isKnownMaleVoice,
  isVerifiedFemaleVoice,
} from '../Variants';
import { getChromeEnglishVariant } from './Language/English';

export { CHROME_ENGLISH_VARIANTS, getChromeEnglishVariant } from './Language/English';
export * from '../Variants';

const JAPANESE_PREFERRED_TOKENS: readonly string[] = [
  'Google 日本語',
  'Chrome OS Japanese',
  'Microsoft Haruka',
  'Kyoko',
  'Ayumi',
  'Sayaka',
  'Nanami',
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

function scoreChromeVoice(
  voice: SpeechSynthesisVoice,
  regionalPrefixes: readonly string[],
  preferredTokens: readonly string[],
  isChromeOS: boolean
): number {
  const nameLower = (voice.name || '').toLowerCase();
  let score = 0;

  for (let i = 0; i < regionalPrefixes.length; i++) {
    if (voiceMatchesRegionalPrefix(voice, regionalPrefixes[i])) {
      score += (regionalPrefixes.length - i) * 100;
      break;
    }
  }

  for (let i = 0; i < preferredTokens.length; i++) {
    if (nameLower.includes(preferredTokens[i].toLowerCase())) {
      score += (preferredTokens.length - i) * 10;
      break;
    }
  }

  // On Chrome OS, preserve the default native Chrome OS language voice (already female) at top priority
  if (isChromeOS && /\bchrome\s*os\b/i.test(voice.name || '')) {
    score += 50;
  }

  return score;
}

/**
 * Single-source-of-truth verified female voice slot list for Chrome and Chrome OS.
 * Preserves Chrome OS's native default female language voices intact while blocking male voices.
 */
export function getChromeVerifiedFemaleSlots(
  voices: readonly SpeechSynthesisVoice[],
  languageId: TTSLanguageId = 'EN_En-RP',
  isChromeOS: boolean = false
): TTSVerifiedFemaleVoiceSlot[] {
  const isJapanese = languageId === 'Japanese';
  const englishSpec = !isJapanese
    ? getChromeEnglishVariant(languageId as TTSEnglishVariantId)
    : null;
  const bcp47 = isJapanese ? 'ja-JP' : englishSpec!.bcp47;
  const regionalPrefixes = isJapanese
    ? ['ja-JP', 'ja']
    : englishSpec!.fallbackBcp47Prefixes;
  const languageTokens = isJapanese
    ? JAPANESE_PREFERRED_TOKENS
    : englishSpec!.preferredVoiceTokens;

  const verifyOpts = { allowChromeOSDefaultFemale: isChromeOS };
  const specificPrefixes = regionalPrefixes.filter((p) => normalizeLangTag(p).includes('-'));

  const regionalVerified = voices.filter(
    (v) =>
      specificPrefixes.some((prefix) => voiceMatchesRegionalPrefix(v, prefix)) &&
      isVerifiedFemaleVoice(v, verifyOpts)
  );

  const verifiedPool =
    regionalVerified.length > 0
      ? regionalVerified
      : voices.filter((v) => voiceMatchesFamily(v, bcp47) && isVerifiedFemaleVoice(v, verifyOpts));

  const sortedVerified = [...verifiedPool].sort((a, b) => {
    const diff =
      scoreChromeVoice(b, regionalPrefixes, languageTokens, isChromeOS) -
      scoreChromeVoice(a, regionalPrefixes, languageTokens, isChromeOS);
    if (diff !== 0) return diff;
    return (a.name || '').localeCompare(b.name || '');
  });

  return buildVerifiedFemaleVoiceSlots(sortedVerified);
}

/**
 * Deterministic voice selector for Chrome and Chrome OS.
 *
 * Chrome OS Invariants:
 * 1. Zero arbitrary pitch shifts (`pitch` strictly locked to natural `1.0`).
 * 2. Zero arbitrary rate shifts (`rate` strictly locked to natural `1.0`).
 * 3. Preserves Chrome OS's normal default female language voice (`Chrome OS UK English`, etc.).
 * 4. Strict BCP-47 region priority (e.g. `en-GB` before generic `en`) to prevent unintended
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
  const regionalPrefixes = isJapanese
    ? ['ja-JP', 'ja']
    : englishSpec!.fallbackBcp47Prefixes;

  const verifiedSlots = getChromeVerifiedFemaleSlots(voices, languageId, isChromeOS);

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
