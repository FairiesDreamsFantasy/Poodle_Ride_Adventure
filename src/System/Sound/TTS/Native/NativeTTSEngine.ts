/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ITTSEngine } from "../types";
import { CentralizedTTS } from "../../../AI/In-Game/Category/Sound/TTS";

/**
 * NativeTTSEngine routes through the centralized AI TTS architecture
 * (`System/AI/In-Game/Category/Sound/TTS`).
 * Preserves Female 1 default, prevents Chrome OS voice overlap and pitch shifting,
 * and prevents accidental language shifts across callers.
 */
export class NativeTTSEngine implements ITTSEngine {
  isAvailable(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    );
  }

  async speak(text: string, language?: string): Promise<void> {
    if (!this.isAvailable()) {
      CentralizedTTS.announceToOnboardScreenReader(text, 'polite');
      return;
    }
    await CentralizedTTS.speak(text, {
      language,
      // Only allow non-English-US explicit language selections (e.g. Japanese / En_Rastafari)
      // to override the active session language; stops legacy 'EN_US' call sites from causing drift.
      explicitLanguageOverride:
        Boolean(language) && language !== 'EN_US' && language !== CentralizedTTS.getLanguage(),
    });
  }

  stop(): void {
    CentralizedTTS.stop();
  }
}
