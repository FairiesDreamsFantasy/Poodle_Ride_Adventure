/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ITTSEngine } from '../types';
import { GEMINI_MODEL_TTS } from '../../../AI/External/Gemini/Models';
import { hasPlayerGeminiKey } from '../../../AI/External/Gemini/General';
import { GeminiSpeechNarration } from '../../../AI/External/Gemini/Components/Sound/GeminiSpeechNarration';
import { resolveGeminiTTSVoiceConfig } from './General';

/**
 * GeminiTTSEngine routes speech requests through the server-side Gemini 3.8 TTS proxy
 * (/api/gemini/tts) using only the player's own Insert AI key and decodes WAV/PCM audio via WebAudio.
 */
export class GeminiTTSEngine implements ITTSEngine {
  private ctx: AudioContext;
  private ttsGain: GainNode;
  private currentSource: AudioBufferSourceNode | null = null;

  constructor(ctx: AudioContext, ttsGain: GainNode) {
    this.ctx = ctx;
    this.ttsGain = ttsGain;
  }

  isAvailable(): boolean {
    return hasPlayerGeminiKey();
  }

  async speak(text: string, language: string): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error('Please provide your own Gemini API key in the Insert AI modal.');
    }
    this.stop();

    const voiceProfile = resolveGeminiTTSVoiceConfig(language);
    console.log(`GeminiTTSEngine (${GEMINI_MODEL_TTS}): Speaking "${text.substring(0, 24)}..." in ${language}`);

    const payload = await GeminiSpeechNarration.synthesizeSpeech({
      text,
      language,
      voiceName: voiceProfile.voiceName,
      accentStyle: `Friendly descriptive female voice ${voiceProfile.accentInstruction}`,
      model: GEMINI_MODEL_TTS,
    });

    const audioData = Uint8Array.from(atob(payload.audioBase64), (c) => c.charCodeAt(0)).buffer;
    let buffer: AudioBuffer;
    try {
      buffer = await this.ctx.decodeAudioData(audioData.slice(0));
    } catch {
      const int16Data = new Int16Array(audioData);
      const float32Data = new Float32Array(int16Data.length);
      for (let i = 0; i < int16Data.length; i += 1) {
        float32Data[i] = int16Data[i] / 32768.0;
      }
      buffer = this.ctx.createBuffer(1, float32Data.length, 24000);
      buffer.copyToChannel(float32Data, 0);
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.ttsGain);
    this.currentSource = source;

    source.start();
    return new Promise((resolve) => {
      source.onended = () => {
        if (this.currentSource === source) this.currentSource = null;
        resolve();
      };
    });
  }

  stop(): void {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch {
        // Already stopped
      }
      this.currentSource = null;
    }
  }
}
