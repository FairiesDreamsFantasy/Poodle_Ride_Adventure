/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Sound/GeminiSpeechNarration.ts
 *
 * Server-proxied Gemini 3.8 TTS narration client respecting Zion safety filters.
 */

import { GEMINI_MODELS } from '../../Models';
import { GEMINI_CLIENT_DEFAULTS } from '../../Defaults';
import { AISafetyFilter } from '../../Safety';

export interface GeminiTTSRequestOptions {
  text: string;
  language?: string;
  voiceName?: string;
  accentStyle?: string;
  model?: string;
}

export interface GeminiTTSResponsePayload {
  audioBase64: string;
  mimeType: string;
  model: string;
}

export class GeminiSpeechNarration {
  public static async synthesizeSpeech(options: GeminiTTSRequestOptions): Promise<GeminiTTSResponsePayload> {
    const safety = AISafetyFilter.evaluate(options.text);
    const safeText = safety.safe
      ? options.text
      : `This request has been filtered under Zion category regulations. Category: ${safety.category}.`;

    const userKey =
      (typeof localStorage !== 'undefined' &&
        (localStorage.getItem('GEMINI_API_KEY') || localStorage.getItem('GEMINI_API_KEY_OVERRIDE'))) ||
      '';

    const res = await fetch(GEMINI_CLIENT_DEFAULTS.ttsEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userKey ? { 'x-gemini-user-key': userKey } : {}),
      },
      body: JSON.stringify({
        text: safeText,
        language: options.language || 'EN_En-RP',
        voiceName: options.voiceName || 'Kore',
        accentStyle: options.accentStyle || 'Clear, warm, descriptive storyteller',
        model: options.model || GEMINI_MODELS.TTS_LITE,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Gemini TTS endpoint failed (${res.status})`);
    }

    if (!data?.audioBase64) {
      throw new Error('No audio data returned by Gemini TTS.');
    }

    return {
      audioBase64: data.audioBase64,
      mimeType: data.mimeType || 'audio/wav',
      model: data.model || GEMINI_MODELS.TTS_LITE,
    };
  }
}
