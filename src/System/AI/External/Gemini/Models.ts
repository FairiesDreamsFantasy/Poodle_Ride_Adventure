/**
 * @license
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
/**
 * System/AI/External/Gemini/Models.ts
 *
 * Canonical catalog of active @google/genai Gemini 3.x / 4.x models.
 * Strictly replaces all deprecated gemini-1.5, gemini-2.0, gemini-2.5, and gemini-pro IDs.
 */

export const GEMINI_MODELS = {
  // Core Text & Reasoning (Gemini 4 & 3.5 series)
  BASIC_TEXT: 'gemini-4-hydrogen',
  COMPLEX_TEXT: 'gemini-4-neon',
  ARGON_GENERAL: 'gemini-4-argon',
  DEEP_REASONING: 'gemini-4-carbon',
  FLASH_LITE: 'gemini-3.5-flash-lite',

  // Speech Generation (TTS v1beta) & Transcription
  TTS_LITE: 'gemini-3.8-flash-lite-tts',
  TTS_FLAGSHIP: 'gemini-3.8-flash-tts',
  TRANSCRIBE: 'gemini-3.5-transcribe',
  TRANSCRIBE_LIVE: 'gemini-3.5-transcribe-live',

  // Live API Real-Time Audio / Translation
  LIVE_NATIVE_AUDIO: 'gemini-4-live',
  LIVE_TRANSLATE: 'gemini-4-live-translate',

  // Visuals & Multimodal Generation
  IMAGE_LITE: 'gemini-3.1-flash-lite-image',
  IMAGE_HIGH_QUALITY: 'gemini-nano-banana-3',
  IMAGE_PRO: 'gemini-3-pro-image',
  VIDEO_OMNI: 'gemini-omni-1.2-flash',

  // Embeddings & Calibrated Decisions
  EMBEDDING: 'gemini-embedding-2',
  DECISION: 'gemini-decision-1',
} as const;

export type GeminiModelId = (typeof GEMINI_MODELS)[keyof typeof GEMINI_MODELS];

export type GeminiTaskDomain =
  | 'scene_description'
  | 'smart_arena_generation'
  | 'dialogue'
  | 'sound_synthesis_plan'
  | 'tts_narration'
  | 'tts_multi_speaker'
  | 'audio_transcription'
  | 'live_voice'
  | 'image_preview'
  | 'embedding'
  | 'safety_decision';

export const GEMINI_MODEL_TASKS: Record<GeminiTaskDomain, GeminiModelId> = {
  scene_description: GEMINI_MODELS.BASIC_TEXT,
  smart_arena_generation: GEMINI_MODELS.BASIC_TEXT,
  dialogue: GEMINI_MODELS.BASIC_TEXT,
  sound_synthesis_plan: GEMINI_MODELS.BASIC_TEXT,
  tts_narration: GEMINI_MODELS.TTS_LITE,
  tts_multi_speaker: GEMINI_MODELS.TTS_FLAGSHIP,
  audio_transcription: GEMINI_MODELS.TRANSCRIBE,
  live_voice: GEMINI_MODELS.LIVE_NATIVE_AUDIO,
  image_preview: GEMINI_MODELS.IMAGE_LITE,
  embedding: GEMINI_MODELS.EMBEDDING,
  safety_decision: GEMINI_MODELS.DECISION,
};

export const DEFAULT_GEMINI_MODEL: GeminiModelId = GEMINI_MODELS.BASIC_TEXT;
export const GEMINI_MODEL_FLASH: GeminiModelId = GEMINI_MODELS.BASIC_TEXT;
export const GEMINI_MODEL_TTS: GeminiModelId = GEMINI_MODELS.TTS_LITE;

export const ALLOWED_GEMINI_MODEL_SET = new Set<string>(Object.values(GEMINI_MODELS));
