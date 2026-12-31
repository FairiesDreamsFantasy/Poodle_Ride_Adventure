/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { useCallback } from 'react';
import { CentralizedTTS } from '../../System/AI/In-Game/Category/Sound/TTS';

export type VoiceLanguage = 'EN_En-RP' | 'EN_UK' | 'EN_US' | 'EN_GB' | 'JA_JP';

export const useSpeechSynthesis = (isTTSEnabled: boolean) => {
  const speak = useCallback((text: string, lang?: VoiceLanguage) => {
    if (!isTTSEnabled) {
      CentralizedTTS.announceToOnboardScreenReader(text, 'polite');
      return;
    }

    void CentralizedTTS.speak(text, {
      language: lang,
      explicitLanguageOverride: Boolean(lang) && lang !== 'EN_US',
    });
  }, [isTTSEnabled]);

  return { speak };
};
