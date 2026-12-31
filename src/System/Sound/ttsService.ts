/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { CentralizedTTS, TTSLanguageId } from '../AI/In-Game/Category/Sound/TTS';

export type TTSLanguage = TTSLanguageId;

export interface TTSConfig {
  pitch: number;
  rate: number;
  volume: number;
  voiceName?: string;
  lang?: string;
}

export const speak = (text: string, language?: TTSLanguage) => {
  void CentralizedTTS.speak(text, {
    language,
    explicitLanguageOverride: Boolean(language) && language !== 'EN_US',
  });
};
