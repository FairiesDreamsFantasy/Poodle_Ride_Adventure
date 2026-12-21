/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * src/System/Sound/SFX/Category/UI_System/TTS_Controls/index.tsx
 *
 * Canonical TTS Control router: speak, setTTSEngine, stopSpeech.
 */

export async function speak(
  contextState: any,
  text: string,
  language: any = 'EN_En-RP'
) {
  try {
    contextState.init();
    await contextState.ttsManager.speak(text, language || 'EN_En-RP');
  } catch (e) {
    console.error('SoundManager speak failed:', e);
  }
}

export function setTTSEngine(contextState: any, type: 'native' | 'gemini') {
  contextState.ttsManager.setEngine(type);
}

export function stopSpeech(contextState: any) {
  if (contextState.ttsManager) {
    contextState.ttsManager.stop();
  }
}
