/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { AISafetyFilter } from '@/src/System/AI/External/Gemini/Safety';
import { GEMINI_MODELS } from '@/src/System/AI/External/Gemini/Models';
import { GEMINI_CLIENT_DEFAULTS } from '@/src/System/AI/External/Gemini/Defaults';

export * from '@/src/System/AI/External/Gemini/Models';
export * from '@/src/System/AI/External/Gemini/Defaults';
export * from '@/src/System/AI/External/Gemini/General';
export * from '@/src/System/AI/External/Gemini/Safety';
export * from '@/src/System/AI/External/Gemini/Components';
export * from '@/src/System/AI/External/Gemini/Arena';
export * from '@/src/System/AI/External/Gemini/Smart_Arenas';
export * from '@/src/System/AI/External/Gemini/World';
export * from '@/src/System/AI/External/Gemini/Paradigms';
export * from '@/src/System/AI/External/Gemini/Computer_Science';

/**
 * GeminiService handles server-proxied AI interactions for Poodle Ride Adventure.
 */
export class GeminiService {
  static initialize() {
    // Server-side @google/genai client manages credentials cleanly.
  }

  /**
   * Generates a descriptive expansion for a scene based on game state.
   */
  static async generateDescription(context: string): Promise<string> {
    const safetyCheck = AISafetyFilter.evaluate(context);
    if (!safetyCheck.safe) {
      console.warn(`[AI SAFETY INTRUSION BLOCKED] Category: ${safetyCheck.category}. Reason: ${safetyCheck.reason}`);
      return `[Zion Safeguard] Request filtered due to category safety regulations (${safetyCheck.category}).`;
    }

    const userKey =
      (typeof localStorage !== 'undefined' &&
        (localStorage.getItem('GEMINI_API_KEY') || localStorage.getItem('GEMINI_API_KEY_OVERRIDE'))) ||
      '';

    const prompt = `You are a storyteller for the family-friendly "Poodle Ride Adventure". Describe the following scene with high artistic craftsmanship and zero adult/erotic themes: ${context}`;

    try {
      const res = await fetch(GEMINI_CLIENT_DEFAULTS.generateEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userKey ? { 'x-gemini-user-key': userKey } : {}),
        },
        body: JSON.stringify({
          model: GEMINI_MODELS.BASIC_TEXT,
          prompt,
          thinkingLevel: 'LOW',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Gemini API returned HTTP ${res.status}`);
      }

      let finalResponse = (typeof data?.text === 'string' && data.text.trim()) || 'A gentle mist drifts across the courtyard...';
      const postCheck = AISafetyFilter.validateOutput(finalResponse, 'SCENE_DESCRIPTION');
      if (postCheck.violationDetected) {
        return `[Zion Safeguard] Response filtered due to category safety regulations.`;
      }

      if (safetyCheck.disclaimer) {
        finalResponse = `${safetyCheck.disclaimer}\n\n[Description]: ${finalResponse}`;
      }
      return finalResponse;
    } catch (error: any) {
      console.error('AI Generation failed:', error);
      throw new Error(error?.message || 'Gemini scene generation failed.');
    }
  }
}
