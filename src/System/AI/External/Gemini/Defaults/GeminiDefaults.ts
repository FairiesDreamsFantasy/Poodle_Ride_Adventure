/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Defaults/GeminiDefaults.ts
 *
 * Default configuration constants for Poodle Ride Adventure's Gemini integration.
 */

import { DEFAULT_GEMINI_MODEL, GEMINI_MODEL_TTS, GeminiModelId } from '../Models';

export interface GeminiClientDefaults {
  defaultTextModel: GeminiModelId;
  defaultTtsModel: GeminiModelId;
  defaultThinkingLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  generateEndpoint: string;
  ttsEndpoint: string;
  requestTimeoutMs: number;
  maxArenaSectors: number;
  kidSafeFictionEnforced: boolean;
}

export const GEMINI_CLIENT_DEFAULTS: GeminiClientDefaults = {
  defaultTextModel: DEFAULT_GEMINI_MODEL,
  defaultTtsModel: GEMINI_MODEL_TTS,
  defaultThinkingLevel: 'LOW',
  generateEndpoint: '/api/gemini/generate',
  ttsEndpoint: '/api/gemini/tts',
  requestTimeoutMs: 25000,
  maxArenaSectors: 3,
  kidSafeFictionEnforced: true,
};
