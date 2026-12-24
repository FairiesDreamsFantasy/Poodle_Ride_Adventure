/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { ITTSEngine } from "../types";
import { getLanguageConfig, DEFAULT_ANNOUNCER_CONFIG } from "../Languages";
import { ChromeVoiceEngine } from "../Chrome/ChromeVoiceEngine";
import { FirefoxVoiceEngine } from "../Firefox/FirefoxVoiceEngine";

function isIOSWebKitBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1);
}

/**
 * NativeTTSEngine uses the browser's built-in SpeechSynthesis API.
 * Defaults the female announcer voice to English Received Pronunciation (EN_En-RP).
 * Hardened for iPadOS/iOS WebKit (Safari, Chrome CriOS, Firefox FxiOS) AVSpeechSynthesizer lifecycle.
 */
export class NativeTTSEngine implements ITTSEngine {
  private synth: SpeechSynthesis;
  private activeUtterances: Set<SpeechSynthesisUtterance> = new Set();
  private pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null as any;
  }

  isAvailable(): boolean {
    return !!this.synth && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  async speak(text: string, language: string = 'EN_En-RP'): Promise<void> {
    return new Promise((resolve) => {
      if (!this.isAvailable()) {
        resolve();
        return;
      }

      if (this.pendingSpeakTimer !== null) {
        clearTimeout(this.pendingSpeakTimer);
        this.pendingSpeakTimer = null;
      }

      const isIOS = isIOSWebKitBrowser();
      let wasBusy = false;
      try {
        wasBusy = Boolean(this.synth.speaking || this.synth.pending);
      } catch {
        wasBusy = false;
      }

      // Stop current speech to prevent overlapping (avoid redundant cancel on idle iPadOS AVSpeechSynthesizer)
      if (wasBusy || !isIOS) {
        this.stop();
      }

      let utterance: SpeechSynthesisUtterance;
      try {
        utterance = new SpeechSynthesisUtterance(text);
      } catch {
        resolve();
        return;
      }

      const config = getLanguageConfig(language || 'EN_En-RP');
      utterance.lang = config.lang;
      utterance.pitch = config.pitch;
      utterance.rate = config.rate;

      try {
        // On iPadOS/iOS, Chrome (CriOS) and Firefox (FxiOS) run on Apple WebKit, not desktop Blink/Gecko.
        const isDesktopFirefox = !isIOS && typeof navigator !== 'undefined' && /firefox/i.test(navigator.userAgent);
        const isDesktopChrome =
          !isIOS &&
          typeof navigator !== 'undefined' &&
          /chrome|chromium/i.test(navigator.userAgent) &&
          !/edge|edg/i.test(navigator.userAgent);

        if (isDesktopFirefox) {
          FirefoxVoiceEngine.selectBestFirefoxVoice(utterance, language);
        } else if (isDesktopChrome) {
          ChromeVoiceEngine.selectBestChromeVoice(utterance, language);
        } else {
          // Universal / iPadOS WebKit voice selection
          const voices = typeof this.synth.getVoices === 'function' ? this.synth.getVoices() : [];
          let voice: SpeechSynthesisVoice | undefined;

          if (config.preferredVoices && config.preferredVoices.length > 0) {
            for (const prefName of config.preferredVoices) {
              voice = voices.find(v => v.name.includes(prefName));
              if (voice) break;
            }
          }

          if (!voice && config.voiceName) {
            voice = voices.find(v => v.name.includes(config.voiceName!));
          }

          if (!voice) {
            voice = voices.find(v => v.lang === config.lang || v.lang.startsWith(config.lang.substring(0, 2)));
          }

          if (voice) {
            utterance.voice = voice;
          }
        }
      } catch {
        // Fall back to system default voice safely
      }

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        this.activeUtterances.delete(utterance);
        resolve();
      };

      utterance.onstart = () => {};
      utterance.onend = finish;
      utterance.onerror = finish;

      // Retain strong reference until completion so WebKit does not prematurely GC utterance
      this.activeUtterances.add(utterance);

      const dispatchSpeak = () => {
        this.pendingSpeakTimer = null;
        try {
          this.synth.speak(utterance);
        } catch {
          finish();
        }
      };

      if (isIOS && wasBusy) {
        // Give iPadOS AVSpeechSynthesizer a brief tick to finish cancel teardown before speaking
        this.pendingSpeakTimer = setTimeout(dispatchSpeak, 45);
      } else {
        dispatchSpeak();
      }
    });
  }

  stop(): void {
    if (this.pendingSpeakTimer !== null) {
      clearTimeout(this.pendingSpeakTimer);
      this.pendingSpeakTimer = null;
    }
    if (this.isAvailable()) {
      try {
        if (this.synth.speaking || this.synth.pending) {
          this.synth.cancel();
        }
      } catch {
        // Ignore transient WebKit SpeechSynthesis cancel failures
      }
    }
    this.activeUtterances.clear();
  }
}
