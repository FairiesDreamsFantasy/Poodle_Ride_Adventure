/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/Sound/TTS/Gemini/General/index.tsx
 *
 * Calibrated Gemini TTS Voice & Dialect Profile Registry.
 */

export interface GeminiVoiceProfile {
  localeKey: string;
  voiceName: string;
  accentInstruction: string;
}

export const GEMINI_TTS_VOICE_PROFILES: Record<string, GeminiVoiceProfile> = {
  'EN_En-RP': {
    localeKey: 'EN_En-RP',
    voiceName: 'Kore',
    accentInstruction: 'with a clear British Received Pronunciation accent'
  },
  EN_US: {
    localeKey: 'EN_US',
    voiceName: 'Kore',
    accentInstruction: 'with a friendly US accent'
  },
  En_Rastafari: {
    localeKey: 'En_Rastafari',
    voiceName: 'Kore',
    accentInstruction: 'with a Rastafarian accent'
  },
  Japanese: {
    localeKey: 'Japanese',
    voiceName: 'Kore',
    accentInstruction: 'with a Japanese accent (English JP)'
  }
};

export function resolveGeminiTTSVoiceConfig(language: string): GeminiVoiceProfile {
  if (language.includes('Japanese')) return GEMINI_TTS_VOICE_PROFILES.Japanese;
  if (language.includes('Rastafari') || language.includes('Rastafarian')) {
    return GEMINI_TTS_VOICE_PROFILES.En_Rastafari;
  }
  if (language === 'EN_En-RP') return GEMINI_TTS_VOICE_PROFILES['EN_En-RP'];
  return GEMINI_TTS_VOICE_PROFILES.EN_US;
}
