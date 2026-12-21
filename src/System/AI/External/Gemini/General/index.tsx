/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
import { AISafetyFilter } from '@/src/System/AI/External/Gemini/Safety';
import { GEMINI_MODELS } from '@/src/System/AI/External/Gemini/Models';
import { GEMINI_CLIENT_DEFAULTS } from '@/src/System/AI/External/Gemini/Defaults';
export * from './GeneralPolyglotBridge';

export function getPlayerGeminiKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    const winKey = (window as unknown as { GEMINI_API_KEY?: string }).GEMINI_API_KEY;
    const lsKey =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('GEMINI_API_KEY') || localStorage.getItem('GEMINI_API_KEY_OVERRIDE') || ''
        : '';
    return (lsKey || winKey || '').trim();
  } catch {
    return '';
  }
}

export function hasPlayerGeminiKey(): boolean {
  return getPlayerGeminiKey().length > 0;
}

export const isPlayerGeminiAvailable = (): boolean => hasPlayerGeminiKey();
export const isGeminiAvailable = hasPlayerGeminiKey();

function getOptionalUserKeyHeader(): Record<string, string> {
  const key = getPlayerGeminiKey();
  return key ? { 'x-gemini-user-key': key } : {};
}

export const generateGameDialogue = async (prompt: string): Promise<string | null> => {
  if (!hasPlayerGeminiKey()) {
    return null;
  }

  const safetyCheck = AISafetyFilter.evaluate(prompt);
  if (!safetyCheck.safe) {
    console.warn(`[AI SAFETY INTRUSION BLOCKED] Category: ${safetyCheck.category}. Reason: ${safetyCheck.reason}`);
    return `[Zion Safeguard Alert] Conversation blocked due to safety guidelines (${safetyCheck.category}).`;
  }

  try {
    const res = await fetch(GEMINI_CLIENT_DEFAULTS.generateEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getOptionalUserKeyHeader(),
      },
      body: JSON.stringify({
        model: GEMINI_MODELS.BASIC_TEXT,
        prompt,
        thinkingLevel: 'LOW',
      }),
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('Gemini dialogue error:', payload?.error || res.status);
      return null;
    }

    let resultText = typeof payload?.text === 'string' ? payload.text : '';
    const postCheck = AISafetyFilter.validateOutput(resultText, 'GAME_DIALOGUE');
    if (postCheck.violationDetected) {
      return `[Zion Safeguard Alert] Response filtered under safety guidelines.`;
    }

    if (safetyCheck.disclaimer && resultText) {
      resultText = `${safetyCheck.disclaimer}\n\n[Dialogue]: ${resultText}`;
    }
    return resultText;
  } catch (error) {
    console.error('Error generating dialogue:', error);
    return null;
  }
};
