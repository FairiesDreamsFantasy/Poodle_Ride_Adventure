/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  TTSFemaleVariantId,
  TTSFemaleVariantProfile,
  TTSVerifiedFemaleVoiceSlot,
  TTSVoiceGender,
} from '../types';

export const FEMALE_VARIANT_IDS: readonly TTSFemaleVariantId[] = [
  'Female_1',
  'Female_2',
  'Female_3',
  'Female_4',
  'Female_5',
];

export const FEMALE_1_PROFILE: TTSFemaleVariantProfile = {
  id: 'Female_1',
  index: 1,
  displayName: 'Female 1',
  description: 'First verified female voice for the active language (default).',
  chromePreferredVoices: [
    'Google UK English Female',
    'Chrome OS UK English',
    'Microsoft Libby',
    'Microsoft Hazel',
    'Serena',
    'Martha',
    'en-gb+f1',
    'en+f1',
  ],
  firefoxPreferredVoices: [
    'English (Received Pronunciation)+f1',
    'English (Received Pronunciation)+female1',
    'English (Great Britain)+f1',
    'English (Great Britain)+female1',
    'Microsoft Libby',
    'Microsoft Hazel',
    'Serena',
    'Martha',
  ],
  naturalRate: 1.0,
  naturalPitch: 1.0,
  chromeOsLockNatural: true,
};

export const FEMALE_2_PROFILE: TTSFemaleVariantProfile = {
  id: 'Female_2',
  index: 2,
  displayName: 'Female 2',
  description: 'Second verified distinct female voice for the active language.',
  chromePreferredVoices: [
    'Microsoft Sonia',
    'Kate',
    'Victoria',
    'Microsoft Zira',
    'en-gb+f2',
    'en+f2',
  ],
  firefoxPreferredVoices: [
    'English (Received Pronunciation)+f2',
    'English (Received Pronunciation)+female2',
    'English (Great Britain)+f2',
    'English (Great Britain)+female2',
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
  displayName: 'Female 3',
  description: 'Third verified distinct female voice for the active language.',
  chromePreferredVoices: [
    'Samantha',
    'Amy',
    'Microsoft Susan',
    'Stephanie',
    'en-gb+f3',
    'en+f3',
  ],
  firefoxPreferredVoices: [
    'English (Received Pronunciation)+f3',
    'English (Received Pronunciation)+female3',
    'English (Great Britain)+f3',
    'English (Great Britain)+female3',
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
  displayName: 'Female 4',
  description: 'Fourth verified distinct female voice for the active language.',
  chromePreferredVoices: [
    'Emma',
    'Catherine',
    'Microsoft Jenny',
    'Fiona',
    'en-gb+f4',
    'en+f4',
  ],
  firefoxPreferredVoices: [
    'English (Received Pronunciation)+f4',
    'English (Received Pronunciation)+female4',
    'English (Great Britain)+f4',
    'English (Great Britain)+female4',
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
  displayName: 'Female 5',
  description: 'Fifth verified distinct female voice for the active language.',
  chromePreferredVoices: [
    'Microsoft Aria',
    'Moira',
    'Karen',
    'Tessa',
    'en-gb+f5',
    'en+f5',
  ],
  firefoxPreferredVoices: [
    'English (Received Pronunciation)+f5',
    'English (Received Pronunciation)+female5',
    'English (Great Britain)+f5',
    'English (Great Britain)+female5',
    'Microsoft Aria',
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
 * Word-boundary & variant-suffix patterns for known male voices across
 * Linux speech-dispatcher / espeak-ng / MBROLA / Flite / Piper / Windows / macOS / Chrome.
 */
const EXPLICIT_MALE_PATTERNS: readonly RegExp[] = [
  /\bmale\b/i,
  /\bmale[_\s-]?[1-7]\b/i,
  /\+m[1-7]\b/i,
  /\+male[1-7]?\b/i,
  /\bmb-(?:en1|us2|us3|de[246]|fr[13]|es[12])\b/i,
  /\+(?:andy|anxiousandy|boris|croak|denis|diogo|eddy|grandpa|henrique|hugo|jacky|klatt\d*|lee|mario|michael|mr_serious|nguyen|quincy|reed|ricishaymax\d*|rob|robert|travis|whisper|zac)\b/i,
  /\b(?:daniel|george|ryan|david|mark|oliver|arthur|alex|fred|ralph|albert|bruce|junior|thomas|james|richard|guy|christopher|eric|andrew|brian|stephen|william|liam|connor|aaron|gordon|malcolm|rishi|kal|kal16|rms|awb|bdl|alan|northern_english_male|ichoro|ichiro|otoya|keita)\b/i,
];

/**
 * Word-boundary & variant-suffix patterns for verified female voices across
 * Linux speech-dispatcher / espeak-ng / MBROLA / Flite / Piper / RHVoice / Windows / macOS / Chrome.
 */
const EXPLICIT_FEMALE_PATTERNS: readonly RegExp[] = [
  /\bfemale\b/i,
  /\bfemale[_\s-]?[1-5]\b/i,
  /\+f[1-5]\b/i,
  /\+female[1-5]?\b/i,
  /\+whisperf\b/i,
  /\bmb-us1\b/i,
  /\+(?:alicia|annie|genevieve|grandma|linda|steph|steph2|steph3|fiona|amy)\b/i,
  /\b(?:hazel|serena|libby|sonia|martha|kate|victoria|samantha|zira|catherine|susan|emma|amy|fiona|moira|karen|tessa|jenny|jenny_dioco|aria|eva|stephanie|allison|ava|zoe|nicky|joelle|michelle|ana|maisie|bella|clara|emily|natasha|neerja|heera|priya|veena|cori|alba|kathleen|kristin|lessac|ljspeech|slt|clb|elena|anna|lyubov|marianna|irina|svetlana|haruka|kyoko|ayumi|sayaka|nanami|o-ren)\b/i,
  /\bgoogle\s+us\s+english\b/i,
  /\bgoogle\s+uk\s+english\s+female\b/i,
];

/**
 * Bare espeak-ng base voices exposed by Linux speech-dispatcher without a `+fN`/`+femaleN`
 * or named female suffix default to espeak-ng's male formant synthesis.
 */
const BARE_ESPEAK_MALE_DEFAULT_PATTERN =
  /^(?:english\s*\([^)]+\)|en(?:[-_][a-z0-9]+)*|japanese|ja(?:[-_]jp)?)$/i;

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
  '+female1',
  '+female2',
  '+female3',
  '+female4',
  '+female5',
  '+annie',
  '+alicia',
  '+genevieve',
  '+linda',
  '+steph',
  'mb-us1',
  'slt',
  'clb',
];

export function isKnownMaleVoice(voice: SpeechSynthesisVoice): boolean {
  const name = (voice.name || '').trim();
  const uri = (voice.voiceURI || '').trim();
  if (!name && !uri) return false;
  if (EXPLICIT_MALE_PATTERNS.some((rx) => rx.test(name) || rx.test(uri))) {
    return true;
  }
  if (BARE_ESPEAK_MALE_DEFAULT_PATTERN.test(name)) {
    return true;
  }
  return false;
}

export function isVerifiedFemaleVoice(
  voice: SpeechSynthesisVoice,
  options?: { allowChromeOSDefaultFemale?: boolean }
): boolean {
  const name = (voice.name || '').trim();
  const uri = (voice.voiceURI || '').trim();
  if (!name && !uri) return false;
  if (isKnownMaleVoice(voice)) return false;

  if (EXPLICIT_FEMALE_PATTERNS.some((rx) => rx.test(name) || rx.test(uri))) {
    return true;
  }

  // Chrome OS native voices (e.g. "Chrome OS UK English", "Chrome OS US English") are
  // naturally female by default when not tagged male.
  if (options?.allowChromeOSDefaultFemale && /\bchrome\s*os\b/i.test(name)) {
    return true;
  }

  return false;
}

export function classifyVoiceGender(
  voice: SpeechSynthesisVoice,
  options?: { allowChromeOSDefaultFemale?: boolean }
): TTSVoiceGender {
  if (isKnownMaleVoice(voice)) return 'male';
  if (isVerifiedFemaleVoice(voice, options)) return 'female';
  return 'unknown';
}

export function isKnownFemaleVoice(voice: SpeechSynthesisVoice): boolean {
  return isVerifiedFemaleVoice(voice);
}

/**
 * Extracts explicit 1..5 female variant index from voice names like:
 * `English (Great Britain)+f2`, `English (Received Pronunciation)+female3`, `female_1`, etc.
 */
export function extractExplicitFemaleSlotIndex(voice: SpeechSynthesisVoice): (1 | 2 | 3 | 4 | 5) | null {
  const combined = `${voice.name || ''} ${voice.voiceURI || ''}`;
  const match = combined.match(/(?:\+f|\+female|\bfemale[_\s-]?)([1-5])\b/i);
  if (!match) return null;
  const num = Number(match[1]);
  if (num >= 1 && num <= 5) {
    return num as 1 | 2 | 3 | 4 | 5;
  }
  return null;
}

/**
 * Maps an ordered, deduplicated list of verified female voices into accurately named
 * `Female 1`..`Female 5` slots, honoring explicit `+f1..+f5` / `+female1..+female5` slot numbers
 * when present so variants are never mixed up or mislabeled.
 */
export function buildVerifiedFemaleVoiceSlots(
  verifiedVoices: readonly SpeechSynthesisVoice[]
): TTSVerifiedFemaleVoiceSlot[] {
  const seen = new Set<string>();
  const unique: SpeechSynthesisVoice[] = [];
  for (const v of verifiedVoices) {
    const key = `${(v.voiceURI || v.name || '').toLowerCase()}|${(v.lang || '').toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(v);
    }
  }

  if (unique.length === 0) return [];

  const slotted: Array<SpeechSynthesisVoice | null> = [null, null, null, null, null];
  const unslotted: SpeechSynthesisVoice[] = [];

  for (const voice of unique) {
    const explicitSlot = extractExplicitFemaleSlotIndex(voice);
    if (explicitSlot !== null && slotted[explicitSlot - 1] === null) {
      slotted[explicitSlot - 1] = voice;
    } else {
      unslotted.push(voice);
    }
  }

  let nextUnslotted = 0;
  for (let i = 0; i < 5 && nextUnslotted < unslotted.length; i++) {
    if (slotted[i] === null) {
      slotted[i] = unslotted[nextUnslotted++];
    }
  }

  const result: TTSVerifiedFemaleVoiceSlot[] = [];
  for (let i = 0; i < 5; i++) {
    const voice = slotted[i];
    if (!voice) continue;
    const index = (i + 1) as 1 | 2 | 3 | 4 | 5;
    const id = FEMALE_VARIANT_IDS[i];
    result.push({
      id,
      index,
      displayName: `Female ${index} — ${voice.name}`,
      voiceName: voice.name,
      voiceLang: voice.lang,
      voice,
    });
  }

  return result;
}

export function getFemaleVariantProfile(variantId?: TTSFemaleVariantId): TTSFemaleVariantProfile {
  if (variantId && variantId in FEMALE_VOICE_VARIANTS) {
    return FEMALE_VOICE_VARIANTS[variantId];
  }
  return FEMALE_1_PROFILE;
}
