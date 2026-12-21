/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Sound/GeminiSoundDispatch.ts
 *
 * Clean dispatch coordinator combining acoustic mapping and Gemini speech narration.
 */

import { GeminiAcousticMapper } from './GeminiAcousticMapper';
import { GeminiSpeechNarration } from './GeminiSpeechNarration';

export class GeminiSoundDispatch {
  public static async narrateAreaAcoustics(areaId: string, x: number = 0, y: number = 0) {
    const context = GeminiAcousticMapper.mapLocationToAcousticContext(areaId, x, y);
    return GeminiSpeechNarration.synthesizeSpeech({
      text: `${areaId}: ${context.surfaceLabel}. ${context.isLayered ? 'Layered underfoot texture active.' : ''}`,
      language: 'EN_En-RP',
    });
  }
}
