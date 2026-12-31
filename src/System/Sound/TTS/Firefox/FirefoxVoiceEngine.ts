/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  CentralizedTTS,
  normalizeTTSLanguage,
  resolveFirefoxTTSPlan,
} from "../../../AI/In-Game/Category/Sound/TTS";

export interface FirefoxVoicePreset {
  lang: string;
  rate: number;
  pitch: number;
  preferredVoices: string[];
}

/**
 * FirefoxVoiceEngine - Compatibility adapter delegating directly to the centralized
 * System/AI/In-Game/Category/Sound/TTS/Firefox architecture.
 */
export class FirefoxVoiceEngine {
  public static getFirefoxPreset(language: string = 'EN_En-RP'): FirefoxVoicePreset {
    const langId = normalizeTTSLanguage(language, CentralizedTTS.getLanguage());
    const voices =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis.getVoices()
        : [];
    const plan = resolveFirefoxTTSPlan(
      voices,
      langId,
      CentralizedTTS.getFemaleVariant()
    );

    return {
      lang: plan.bcp47,
      rate: plan.rate,
      pitch: plan.pitch,
      preferredVoices: plan.voice ? [plan.voice.name] : [],
    };
  }

  public static selectBestFirefoxVoice(
    utterance: SpeechSynthesisUtterance,
    language: string = 'EN_En-RP'
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const langId = normalizeTTSLanguage(language, CentralizedTTS.getLanguage());
    const plan = resolveFirefoxTTSPlan(
      window.speechSynthesis.getVoices(),
      langId,
      CentralizedTTS.getFemaleVariant()
    );

    utterance.lang = plan.bcp47;
    utterance.rate = plan.rate;
    utterance.pitch = plan.pitch;
    utterance.volume = plan.volume;
    if (plan.voice) {
      utterance.voice = plan.voice;
    }
  }
}
