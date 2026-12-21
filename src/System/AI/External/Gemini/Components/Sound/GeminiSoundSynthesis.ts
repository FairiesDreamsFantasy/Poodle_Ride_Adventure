/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Components/Sound/GeminiSoundSynthesis.ts
 *
 * Server-proxied ambient acoustic cue planning via Gemini 4 Hydrogen.
 */

import { GEMINI_MODELS } from '../../Models';
import { GEMINI_CLIENT_DEFAULTS } from '../../Defaults';
import { AISafetyFilter } from '../../Safety';
import { GeminiAcousticMapper } from './GeminiAcousticMapper';

export interface AmbientCuePlan {
  areaId: string;
  model: string;
  recommendedDelayMs: number;
  filterCutoffHz: number;
  narrativeCue: string;
}

export class GeminiSoundSynthesis {
  public static async synthesizeAmbientCuePlan(areaId: string, x: number = 0, y: number = 0): Promise<AmbientCuePlan> {
    const context = GeminiAcousticMapper.mapLocationToAcousticContext(areaId, x, y);
    const prompt = `Design a peaceful, kid-safe ambient acoustic atmosphere note for Poodle Ride Adventure at "${areaId}" (${context.summaryLine}). Return JSON with keys: recommendedDelayMs (number 50..450), filterCutoffHz (number 400..4200), narrativeCue (short 1-sentence wholesome description).`;

    const safety = AISafetyFilter.evaluate(prompt);
    if (!safety.safe) {
      throw new Error(safety.reason || 'Acoustic prompt blocked by Zion Safeguard.');
    }

    const userKey =
      (typeof localStorage !== 'undefined' &&
        (localStorage.getItem('GEMINI_API_KEY') || localStorage.getItem('GEMINI_API_KEY_OVERRIDE'))) ||
      '';

    const res = await fetch(GEMINI_CLIENT_DEFAULTS.generateEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userKey ? { 'x-gemini-user-key': userKey } : {}),
      },
      body: JSON.stringify({
        model: GEMINI_MODELS.BASIC_TEXT,
        prompt,
        responseMimeType: 'application/json',
        thinkingLevel: 'LOW',
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Gemini acoustic synthesis failed (${res.status})`);
    }

    const parsed = JSON.parse(data.text || '{}');
    const postSafety = AISafetyFilter.validateOutput(parsed.narrativeCue || '', 'GEMINI_SOUND_SYNTHESIS');
    if (postSafety.violationDetected) {
      throw new Error(postSafety.reasons.join(' '));
    }

    return {
      areaId,
      model: GEMINI_MODELS.BASIC_TEXT,
      recommendedDelayMs: Number.isFinite(parsed.recommendedDelayMs) ? Number(parsed.recommendedDelayMs) : Math.round(context.rt60Seconds * 160),
      filterCutoffHz: Number.isFinite(parsed.filterCutoffHz) ? Number(parsed.filterCutoffHz) : 2200,
      narrativeCue: typeof parsed.narrativeCue === 'string' && parsed.narrativeCue.trim() ? parsed.narrativeCue.trim() : context.summaryLine,
    };
  }
}
