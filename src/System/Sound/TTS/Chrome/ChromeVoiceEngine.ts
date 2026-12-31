/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  CentralizedTTS,
  detectTTSBrowserEngine,
  normalizeTTSLanguage,
  resolveChromeTTSPlan,
} from "../../../AI/In-Game/Category/Sound/TTS";

export interface ChromeVoicePreset {
  lang: string;
  rate: number;
  pitch: number;
  preferredVoices: string[];
}

/**
 * ChromeVoiceEngine - Compatibility adapter delegating directly to the centralized
 * System/AI/In-Game/Category/Sound/TTS/Chrome architecture.
 * Guarantees zero arbitrary pitch/rate shifts on Chrome OS and prevents language drift.
 */
export class ChromeVoiceEngine {
  public static async waitForVoices(): Promise<SpeechSynthesisVoice[]> {
    return CentralizedTTS.waitForVoices();
  }

  public static getChromePreset(language: string = 'EN_En-RP'): ChromeVoicePreset {
    const engine = detectTTSBrowserEngine();
    const langId = normalizeTTSLanguage(language, CentralizedTTS.getLanguage());
    const voices =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis.getVoices()
        : [];
    const plan = resolveChromeTTSPlan(
      voices,
      langId,
      CentralizedTTS.getFemaleVariant(),
      engine === 'chromeos'
    );

    return {
      lang: plan.bcp47,
      rate: plan.rate,
      pitch: plan.pitch,
      preferredVoices: plan.voice ? [plan.voice.name] : [],
    };
  }

  public static selectBestChromeVoice(
    utterance: SpeechSynthesisUtterance,
    language: string = 'EN_En-RP'
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const engine = detectTTSBrowserEngine();
    const langId = normalizeTTSLanguage(language, CentralizedTTS.getLanguage());
    const plan = resolveChromeTTSPlan(
      window.speechSynthesis.getVoices(),
      langId,
      CentralizedTTS.getFemaleVariant(),
      engine === 'chromeos'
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
