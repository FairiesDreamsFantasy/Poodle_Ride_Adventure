/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import {
  TTSBrowserEngineId,
  TTSFemaleVariantId,
  TTSLanguageId,
  TTSResolvedPlan,
  TTSSpeakOptions,
  TTSVerifiedFemaleVoiceSlot,
} from '../types';
import { DEFAULT_FEMALE_VARIANT_ID, getFemaleVariantProfile } from '../Variants';
import { getChromeVerifiedFemaleSlots, resolveChromeTTSPlan } from '../Chrome';
import { getFirefoxVerifiedFemaleSlots, resolveFirefoxTTSPlan } from '../Firefox';

const VALID_LANGUAGE_IDS: ReadonlySet<string> = new Set<TTSLanguageId>([
  'EN_En-RP',
  'EN_UK',
  'EN_US',
  'En_Rastafari',
  'En_JP_UK',
  'En_JP_US',
  'Japanese',
]);

const LEGACY_LANGUAGE_ALIAS: Readonly<Record<string, TTSLanguageId>> = {
  'EN_GB': 'EN_UK',
  'en-GB': 'EN_UK',
  'en-US': 'EN_US',
  'JA_JP': 'Japanese',
  'ja-JP': 'Japanese',
};

export function detectTTSBrowserEngine(): TTSBrowserEngineId {
  if (typeof navigator === 'undefined') return 'standard';
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1);
  if (isIOS) return 'webkit';
  if (/\bCrOS\b/i.test(ua)) return 'chromeos';
  if (/firefox/i.test(ua)) return 'firefox';
  if (/chrome|chromium/i.test(ua) && !/edge|edg/i.test(ua)) return 'chrome';
  return 'standard';
}

export function normalizeTTSLanguage(
  raw?: string | null,
  fallback: TTSLanguageId = 'EN_En-RP'
): TTSLanguageId {
  if (!raw) return fallback;
  if (VALID_LANGUAGE_IDS.has(raw)) return raw as TTSLanguageId;
  if (raw in LEGACY_LANGUAGE_ALIAS) return LEGACY_LANGUAGE_ALIAS[raw];
  return fallback;
}

type ScreenReaderListener = (message: string, priority: 'polite' | 'assertive') => void;

/**
 * Centralized AI-Directed TTS Controller (`System/AI/In-Game/Category/Sound/TTS`).
 *
 * Scientific & Computer Science Guarantees:
 * - Single source of truth for language (`EN_En-RP` default) and female voice (`Female_1` default).
 * - Anti-language-shift lock: legacy callers passing default `'EN_US'` do NOT hijack the active
 *   session language unless `explicitLanguageOverride: true` is intentionally requested.
 * - Chrome OS Anti-Overlap & Natural Voice Invariant: monotonic epoch cancellation + short teardown
 *   debounce prevents concurrent utterance overlap; pitch and rate are never arbitrarily shifted.
 * - Onboard Screen Reader Bridge: dispatches clean ARIA live messages without overlapping Web Speech.
 */
class CentralizedAITTSEngine {
  private activeLanguage: TTSLanguageId = 'EN_En-RP';
  private activeFemaleVariant: TTSFemaleVariantId = DEFAULT_FEMALE_VARIANT_ID;
  private activeUtterances: Set<SpeechSynthesisUtterance> = new Set();
  private pendingTimer: ReturnType<typeof setTimeout> | null = null;
  private speakEpoch: number = 0;
  private lastDispatchAt: number = 0;
  private lastSpokenText: string = '';
  private lastSrText: string = '';
  private lastSrAt: number = 0;
  private srListeners: Set<ScreenReaderListener> = new Set();
  private voiceListeners: Set<() => void> = new Set();
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private voicesListenerAttached: boolean = false;

  private getSynth(): SpeechSynthesis | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    return window.speechSynthesis;
  }

  private notifyVoiceListeners(): void {
    for (const listener of this.voiceListeners) {
      try {
        listener();
      } catch {
        // Keep voice subscription resilient
      }
    }
  }

  private ensureVoiceCache(): SpeechSynthesisVoice[] {
    const synth = this.getSynth();
    if (!synth) return [];

    try {
      const current = synth.getVoices();
      if (current.length > 0) {
        this.cachedVoices = current;
      }
      if (!this.voicesListenerAttached && typeof synth.addEventListener === 'function') {
        this.voicesListenerAttached = true;
        synth.addEventListener('voiceschanged', () => {
          try {
            const refreshed = synth.getVoices();
            if (refreshed.length > 0) {
              this.cachedVoices = refreshed;
              this.notifyVoiceListeners();
            }
          } catch {
            // Ignore transient voice refresh errors
          }
        });
      }
    } catch {
      // Ignore WebKit/sandbox getVoices failures
    }
    return this.cachedVoices;
  }

  public async waitForVoices(timeoutMs: number = 500): Promise<SpeechSynthesisVoice[]> {
    const existing = this.ensureVoiceCache();
    if (existing.length > 0) return existing;

    const synth = this.getSynth();
    if (!synth) return [];

    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve(this.ensureVoiceCache());
      };

      const onVoices = () => {
        if (this.ensureVoiceCache().length > 0) {
          if (typeof synth.removeEventListener === 'function') {
            synth.removeEventListener('voiceschanged', onVoices);
          }
          finish();
        }
      };

      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', onVoices);
      }
      setTimeout(() => {
        if (typeof synth.removeEventListener === 'function') {
          synth.removeEventListener('voiceschanged', onVoices);
        }
        finish();
      }, timeoutMs);
    });
  }

  public getLanguage(): TTSLanguageId {
    return this.activeLanguage;
  }

  public setLanguage(language: TTSLanguageId | string): void {
    this.activeLanguage = normalizeTTSLanguage(language, this.activeLanguage);
  }

  public getFemaleVariant(): TTSFemaleVariantId {
    return this.activeFemaleVariant;
  }

  public setFemaleVariant(variant: TTSFemaleVariantId): void {
    this.activeFemaleVariant = getFemaleVariantProfile(variant).id;
  }

  public subscribeVoices(listener: () => void): () => void {
    this.ensureVoiceCache();
    this.voiceListeners.add(listener);
    return () => {
      this.voiceListeners.delete(listener);
    };
  }

  public getVerifiedFemaleVoiceSlots(
    language?: TTSLanguageId | string
  ): TTSVerifiedFemaleVoiceSlot[] {
    const engine = detectTTSBrowserEngine();
    const voices = this.ensureVoiceCache();
    const targetLanguage = normalizeTTSLanguage(language, this.activeLanguage);

    if (engine === 'firefox') {
      return getFirefoxVerifiedFemaleSlots(voices, targetLanguage);
    }
    if (engine === 'chromeos') {
      return getChromeVerifiedFemaleSlots(voices, targetLanguage, true);
    }
    return getChromeVerifiedFemaleSlots(voices, targetLanguage, false);
  }

  public subscribeScreenReader(listener: ScreenReaderListener): () => void {
    this.srListeners.add(listener);
    return () => {
      this.srListeners.delete(listener);
    };
  }

  public clearOnboardScreenReader(): void {
    if (!this.lastSrText) return;
    this.lastSrText = '';
    this.lastSrAt = 0;
    for (const listener of this.srListeners) {
      try {
        listener('', 'polite');
      } catch {
        // Keep announcement bus resilient
      }
    }
  }

  public announceToOnboardScreenReader(
    text: string,
    priority: 'polite' | 'assertive' = 'polite'
  ): void {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    const now = Date.now();
    if (trimmed === this.lastSrText && now - this.lastSrAt < 300) {
      return;
    }
    this.lastSrText = trimmed;
    this.lastSrAt = now;
    for (const listener of this.srListeners) {
      try {
        listener(trimmed, priority);
      } catch {
        // Keep announcement bus resilient
      }
    }
  }

  public resolvePlan(options?: TTSSpeakOptions): TTSResolvedPlan {
    const engine = detectTTSBrowserEngine();
    const voices = this.ensureVoiceCache();

    // Prevent unintended language shift: only change language when explicitly requested
    const targetLanguage: TTSLanguageId =
      options?.explicitLanguageOverride && options.language
        ? normalizeTTSLanguage(options.language, this.activeLanguage)
        : this.activeLanguage;

    const targetVariant: TTSFemaleVariantId = options?.variant ?? this.activeFemaleVariant;

    let plan: TTSResolvedPlan;
    if (engine === 'firefox') {
      plan = resolveFirefoxTTSPlan(voices, targetLanguage, targetVariant);
    } else if (engine === 'chromeos') {
      plan = resolveChromeTTSPlan(voices, targetLanguage, targetVariant, true);
    } else {
      // Chrome, WebKit, Standard all share the strict regional BCP-47 natural resolver
      plan = resolveChromeTTSPlan(voices, targetLanguage, targetVariant, false);
    }

    // Chrome OS Invariant: keep natural voice pitch & rate completely intact (no arbitrary shifts)
    if (engine === 'chromeos') {
      return {
        ...plan,
        engine,
        rate: 1.0,
        pitch: 1.0,
        volume: options?.volume ?? 1.0,
      };
    }

    return {
      ...plan,
      engine,
      rate: options?.rate ?? plan.rate,
      pitch: options?.pitch ?? plan.pitch,
      volume: options?.volume ?? plan.volume,
    };
  }

  public stop(): void {
    this.speakEpoch += 1;
    if (this.pendingTimer !== null) {
      clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
    const synth = this.getSynth();
    if (synth) {
      try {
        if (synth.speaking || synth.pending || this.activeUtterances.size > 0) {
          synth.cancel();
        }
      } catch {
        // Ignore transient browser cancel errors
      }
    }
    this.activeUtterances.clear();
    this.lastSpokenText = '';
    this.lastDispatchAt = 0;
  }

  public speak(text: string, options?: TTSSpeakOptions): Promise<void> {
    const trimmed = (text || '').trim();
    if (!trimmed) return Promise.resolve();

    // Local onboard screen reader mode (e.g. Orca on Linux Mint MATE/LMDE or ChromeVox)
    // Silences Web Speech so the onboard screen reader speaks without overlap.
    if (options?.localScreenReaderOnly) {
      this.stop();
      this.announceToOnboardScreenReader(trimmed, 'polite');
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const synth = this.getSynth();
      if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
        this.announceToOnboardScreenReader(trimmed, 'polite');
        resolve();
        return;
      }

      const now = Date.now();
      const engine = detectTTSBrowserEngine();

      // Suppress identical rapid double-fires while the exact same phrase is already queued/speaking
      if (
        trimmed === this.lastSpokenText &&
        now - this.lastDispatchAt < 100 &&
        (this.pendingTimer !== null || this.activeUtterances.size > 0)
      ) {
        resolve();
        return;
      }

      // Single-channel guarantee: clear any onboard ARIA live region whenever Web Speech speaks
      this.clearOnboardScreenReader();

      const myEpoch = ++this.speakEpoch;

      if (this.pendingTimer !== null) {
        clearTimeout(this.pendingTimer);
        this.pendingTimer = null;
      }

      let wasBusy = false;
      try {
        wasBusy = Boolean(synth.speaking || synth.pending);
      } catch {
        wasBusy = false;
      }

      const recentlyDispatched = now - this.lastDispatchAt < 180;
      const needsCancel = wasBusy || this.activeUtterances.size > 0 || recentlyDispatched;

      if (needsCancel) {
        try {
          synth.cancel();
        } catch {
          // Ignore transient cancel failure
        }
        this.activeUtterances.clear();
      }

      let utterance: SpeechSynthesisUtterance;
      try {
        utterance = new SpeechSynthesisUtterance(trimmed);
      } catch {
        resolve();
        return;
      }

      const plan = this.resolvePlan(options);
      utterance.lang = plan.bcp47;
      utterance.rate = plan.rate;
      utterance.pitch = plan.pitch;
      utterance.volume = plan.volume;
      if (plan.voice) {
        utterance.voice = plan.voice;
      }

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        this.activeUtterances.delete(utterance);
        resolve();
      };

      utterance.onend = finish;
      utterance.onerror = finish;
      this.activeUtterances.add(utterance);
      this.lastSpokenText = trimmed;
      this.lastDispatchAt = now;

      const dispatch = () => {
        this.pendingTimer = null;
        if (myEpoch !== this.speakEpoch) {
          finish();
          return;
        }
        try {
          this.lastDispatchAt = Date.now();
          synth.speak(utterance);
        } catch {
          finish();
        }
      };

      // Universal deterministic cancel-teardown tick across ALL engines (Chrome, Linux speech-dispatcher,
      // Firefox, Chrome OS, Edge, WebKit) so synth.cancel() finishes cleanly before the next utterance begins.
      if (needsCancel) {
        const delayMs = engine === 'webkit' ? 45 : 35;
        this.pendingTimer = setTimeout(dispatch, delayMs);
      } else {
        dispatch();
      }
    });
  }
}

export const CentralizedTTS = new CentralizedAITTSEngine();
export default CentralizedTTS;
